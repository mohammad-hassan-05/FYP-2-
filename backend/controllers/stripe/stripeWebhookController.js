const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const StripeWebhookEvent = require("../../models/stripeWebhookEvent");
const { finalizeStripePaidOrder } = require("../../utiles/orderPaymentService");

const STALE_PROCESSING_MS = 5 * 60 * 1000;

const getEventAgeMs = (record) => {
  const timestamp = record?.updatedAt || record?.createdAt;
  if (!timestamp) {
    return STALE_PROCESSING_MS;
  }
  return Date.now() - new Date(timestamp).getTime();
};

const markEventProcessed = async (stripeEventId, fields = {}) => {
  await StripeWebhookEvent.findOneAndUpdate(
    { stripeEventId },
    {
      status: "processed",
      processedAt: new Date(),
      errorMessage: "",
      ...fields,
    },
  );
};

const markEventFailed = async (stripeEventId, errorMessage, fields = {}) => {
  await StripeWebhookEvent.findOneAndUpdate(
    { stripeEventId },
    {
      status: "failed",
      processedAt: new Date(),
      errorMessage: errorMessage || "Unknown error",
      ...fields,
    },
  );
};

const claimStripeEvent = async ({ stripeEventId, eventType, paymentIntentId, orderId }) => {
  try {
    const claim = await StripeWebhookEvent.create({
      stripeEventId,
      eventType,
      paymentIntentId: paymentIntentId || "",
      orderId: orderId || "",
      status: "processing",
    });
    return { claimed: true, record: claim };
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }

    const existing = await StripeWebhookEvent.findOne({ stripeEventId });
    if (!existing) {
      throw error;
    }

    if (existing.status === "processed") {
      return { claimed: false, alreadyProcessed: true, record: existing };
    }

    if (existing.status === "processing") {
      const ageMs = getEventAgeMs(existing);

      if (ageMs < STALE_PROCESSING_MS) {
        return { claimed: false, inProgress: true, record: existing };
      }

      const staleCutoff = new Date(Date.now() - STALE_PROCESSING_MS);
      const reclaimedStale = await StripeWebhookEvent.findOneAndUpdate(
        {
          stripeEventId,
          status: "processing",
          updatedAt: { $lte: staleCutoff },
        },
        {
          status: "processing",
          eventType,
          paymentIntentId: paymentIntentId || "",
          orderId: orderId || "",
          errorMessage: "",
          processedAt: null,
        },
        { new: true },
      );

      if (reclaimedStale) {
        return { claimed: true, record: reclaimedStale, staleRetry: true };
      }

      const latest = await StripeWebhookEvent.findOne({ stripeEventId });
      if (latest?.status === "processed") {
        return { claimed: false, alreadyProcessed: true, record: latest };
      }

      return { claimed: false, inProgress: true, record: latest || existing };
    }

    const reclaimed = await StripeWebhookEvent.findOneAndUpdate(
      { stripeEventId, status: "failed" },
      {
        status: "processing",
        eventType,
        paymentIntentId: paymentIntentId || "",
        orderId: orderId || "",
        errorMessage: "",
        processedAt: null,
      },
      { new: true },
    );

    if (reclaimed) {
      return { claimed: true, record: reclaimed, retried: true };
    }

    return { claimed: false, inProgress: true, record: existing };
  }
};

const handlePaymentIntentSucceeded = async (event) => {
  const paymentIntent = event.data.object;
  const paymentIntentId = paymentIntent.id;
  const orderId = paymentIntent.metadata?.orderId || "";

  const claim = await claimStripeEvent({
    stripeEventId: event.id,
    eventType: event.type,
    paymentIntentId,
    orderId,
  });

  if (claim.alreadyProcessed) {
    return { statusCode: 200, body: { received: true, duplicate: true } };
  }

  if (!claim.claimed) {
    return { statusCode: 200, body: { received: true, inProgress: true } };
  }

  try {
    const result = await finalizeStripePaidOrder({
      orderId: orderId || undefined,
      paymentIntentId,
      source: "stripe_webhook",
    });

    if (!result.ok) {
      const nonRetryable = new Set([
        "NOT_FOUND",
        "CANCELLED",
        "COD",
        "NO_PI",
        "PI_MISMATCH",
        "AMOUNT_MISMATCH",
        "METADATA_MISMATCH",
        "PI_NOT_SUCCEEDED",
      ]);

      await markEventFailed(event.id, result.error, {
        paymentIntentId,
        orderId: orderId || result.orderId || "",
      });

      if (nonRetryable.has(result.code)) {
        console.log("Stripe webhook finalize skipped:", result.error);
        return {
          statusCode: 200,
          body: { received: true, skipped: true, reason: result.error },
        };
      }

      return {
        statusCode: 500,
        body: { error: result.error },
      };
    }

    await markEventProcessed(event.id, {
      paymentIntentId,
      orderId: result.orderId || orderId,
    });

    return {
      statusCode: 200,
      body: {
        received: true,
        orderId: result.orderId,
        alreadyPaid: Boolean(result.alreadyPaid),
        processing: Boolean(result.processing),
      },
    };
  } catch (error) {
    await markEventFailed(event.id, error.message, {
      paymentIntentId,
      orderId,
    });
    console.log("Stripe webhook handler error:", error.message);
    return { statusCode: 500, body: { error: error.message } };
  }
};

const handleWebhook = async (req, res) => {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.log("STRIPE_WEBHOOK_SECRET is not configured");
    return res.status(500).send("Webhook secret not configured");
  }

  const signature = req.headers["stripe-signature"];
  if (!signature) {
    return res.status(400).send("Missing Stripe signature");
  }

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, signature, webhookSecret);
  } catch (error) {
    console.log("Stripe webhook signature verification failed:", error.message);
    return res.status(400).send(`Webhook Error: ${error.message}`);
  }

  if (event.type !== "payment_intent.succeeded") {
    return res.status(200).json({ received: true, ignored: true, type: event.type });
  }

  const outcome = await handlePaymentIntentSucceeded(event);
  return res.status(outcome.statusCode).json(outcome.body);
};

module.exports = {
  handleWebhook,
};
