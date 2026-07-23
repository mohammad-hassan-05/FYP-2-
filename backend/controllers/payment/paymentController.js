const sellerModel = require("../../models/sellerModel");
const stripeModel = require("../../models/stripeModel");
const withdrowRequest = require("../../models/withdrowRequest");

const { v4: uuidv4 } = require("uuid");
const { responseReturn } = require("../../utiles/response");

const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const {
  CONNECT_CAPABILITIES,
  isConnectAccountReadyForTransfers,
  ensureConnectCapabilitiesRequested,
  createConnectOnboardingLink,
} = require("../../utiles/stripeConnectAccountHelper");
const {
  getSellerPaymentSummary,
} = require("../../utiles/sellerWalletHelper");

class paymentController {
  create_stripe_connect_account = async (req, res) => {
    const { id } = req;
    const uid = uuidv4();

    try {
      const existingStripeInfo = await stripeModel.findOne({ sellerId: id });
      let stripeAccountId;

      if (existingStripeInfo?.stripeId) {
        stripeAccountId = existingStripeInfo.stripeId;
        await ensureConnectCapabilitiesRequested(stripeAccountId);
        await stripeModel.findOneAndUpdate({ sellerId: id }, { code: uid });
      } else {
        const account = await stripe.accounts.create({
          type: "express",
          capabilities: CONNECT_CAPABILITIES,
        });
        stripeAccountId = account.id;
        await stripeModel.create({
          sellerId: id,
          stripeId: stripeAccountId,
          code: uid,
        });
      }

      const accountLink = await createConnectOnboardingLink(stripeAccountId, uid);

      responseReturn(res, 201, { url: accountLink.url });
    } catch (error) {
      console.log("Stripe connect account error: " + error.message);
      responseReturn(res, 500, { error: error.message });
    }
  };

  active_stripe_connect_account = async (req, res) => {
    const { activeCode } = req.params;
    const { id } = req;

    try {
      const userStripeInfo = await stripeModel.findOne({
        code: activeCode,
        sellerId: id,
      });

      if (!userStripeInfo?.stripeId) {
        return responseReturn(res, 404, { message: "payment Active Fails" });
      }

      await ensureConnectCapabilitiesRequested(userStripeInfo.stripeId);
      const ready = await isConnectAccountReadyForTransfers(
        userStripeInfo.stripeId,
      );

      if (ready) {
        await sellerModel.findByIdAndUpdate(id, {
          payment: "active",
        });
        return responseReturn(res, 200, {
          message: "payment Active",
          paymentReady: true,
        });
      }

      await sellerModel.findByIdAndUpdate(id, {
        payment: "inactive",
      });

      const accountLink = await createConnectOnboardingLink(
        userStripeInfo.stripeId,
        activeCode,
      );

      return responseReturn(res, 200, {
        message:
          "Stripe setup is not complete yet. Finish onboarding to receive payouts.",
        paymentReady: false,
        onboardingUrl: accountLink.url,
      });
    } catch (error) {
      console.log("Stripe connect activation error:", error.message);
      responseReturn(res, 500, { message: "Internal Server Error" });
    }
  };

  get_seller_payment_details = async (req, res) => {
    const { sellerId } = req.params;

    if (
      req.role !== "admin" &&
      req.id.toString() !== sellerId.toString()
    ) {
      return responseReturn(res, 403, { error: "Access denied" });
    }

    try {
      const summary = await getSellerPaymentSummary(sellerId);
      responseReturn(res, 200, summary);
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { message: "Internal Server Error" });
    }
  };

  withdrowal_request = async (req, res) => {
    const { amount } = req.body;
    const sellerId = req.id;

    try {
      const requested = Number(amount);
      if (!requested || requested <= 0) {
        return responseReturn(res, 400, { error: "Invalid withdrawal amount" });
      }

      const summary = await getSellerPaymentSummary(sellerId);
      if (requested > summary.availableAmount) {
        return responseReturn(res, 400, {
          error: "Insufficient Stripe-backed withdrawable balance",
        });
      }

      const stripeInfo = await stripeModel.findOne({ sellerId });
      if (!stripeInfo?.stripeId) {
        return responseReturn(res, 400, {
          error:
            "Connect your Stripe account from Profile before requesting a withdrawal.",
        });
      }

      const connectReady = await isConnectAccountReadyForTransfers(
        stripeInfo.stripeId,
      );
      if (!connectReady) {
        return responseReturn(res, 400, {
          error:
            "Stripe payout setup is incomplete. Finish onboarding from Profile.",
        });
      }

      const withdrowal = await withdrowRequest.create({
        sellerId,
        amount: requested,
      });

      responseReturn(res, 200, {
        withdrowal,
        message: "Withdrowal Request Send",
      });
    } catch (error) {
      console.log(error.message);
      responseReturn(res, 500, { message: "Internal Server Error" });
    }
  };

  get_payment_request = async (req, res) => {
    try {
      const requests = await withdrowRequest.find({ status: "pending" });

      const withdrowalRequest = await Promise.all(
        requests.map(async (request) => {
          const seller = await sellerModel
            .findById(request.sellerId)
            .select("name email shopInfo");
          return {
            ...request.toObject(),
            seller: seller || null,
          };
        }),
      );

      responseReturn(res, 200, { withdrowalRequest });
    } catch (error) {
      responseReturn(res, 500, { message: "Internal Server Error" });
    }
  };

  payment_request_confirm = async (req, res) => {
    const { paymentId } = req.body;
    try {
      const payment = await withdrowRequest.findById(paymentId);
      if (!payment) {
        return responseReturn(res, 404, { message: "Withdrawal request not found" });
      }

      if (payment.stripeTransferId) {
        return responseReturn(res, 200, {
          payment,
          transferId: payment.stripeTransferId,
          message: "Withdrawal already processed",
          alreadyProcessed: true,
        });
      }

      if (payment.status !== "pending") {
        return responseReturn(res, 400, { message: "Withdrawal already processed" });
      }

      const stripeInfo = await stripeModel.findOne({ sellerId: payment.sellerId });
      if (!stripeInfo?.stripeId) {
        return responseReturn(res, 400, {
          message:
            "This seller has not connected a Stripe account. Ask them to activate payment from their profile.",
        });
      }

      const connectReady = await isConnectAccountReadyForTransfers(
        stripeInfo.stripeId,
      );
      if (!connectReady) {
        return responseReturn(res, 400, {
          message: "Seller Stripe account is not ready to receive transfers.",
        });
      }

      const amount = Number(payment.amount);
      if (!amount || amount <= 0) {
        return responseReturn(res, 400, { message: "Invalid withdrawal amount" });
      }

      const summary = await getSellerPaymentSummary(payment.sellerId);
      if (amount > summary.availableAmount + 0.01) {
        return responseReturn(res, 400, {
          message: `Withdrawal exceeds available balance ($${summary.availableAmount})`,
        });
      }

      const transfer = await stripe.transfers.create({
        amount: Math.round(amount * 100),
        currency: "usd",
        destination: stripeInfo.stripeId,
        metadata: {
          sellerId: payment.sellerId,
          withdrawalRequestId: payment._id.toString(),
        },
      });

      const updatedPayment = await withdrowRequest.findByIdAndUpdate(
        paymentId,
        {
          status: "success",
          stripeTransferId: transfer.id,
          stripeTransferStatus: transfer.status || "created",
          stripeTransferCreatedAt: new Date(),
        },
        { new: true },
      );

      responseReturn(res, 200, {
        payment: updatedPayment,
        transferId: transfer.id,
        message: "Payout confirmed successfully",
      });
    } catch (error) {
      console.log("Payout error:", error.message);
      responseReturn(res, 500, { message: error.message || "Payout failed" });
    }
  };
}

module.exports = new paymentController();
