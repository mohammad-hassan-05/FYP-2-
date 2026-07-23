const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

const CONNECT_CAPABILITIES = {
  card_payments: { requested: true },
  transfers: { requested: true },
};

const isConnectAccountReadyForTransfers = async (stripeAccountId) => {
  if (!stripeAccountId) return false;

  try {
    const account = await stripe.accounts.retrieve(stripeAccountId);
    return account.capabilities?.transfers === "active";
  } catch (error) {
    console.log("Stripe Connect account lookup failed:", error.message);
    return false;
  }
};

const ensureConnectCapabilitiesRequested = async (stripeAccountId) => {
  await stripe.accounts.update(stripeAccountId, {
    capabilities: CONNECT_CAPABILITIES,
  });
};

const getDashboardBaseUrl = () =>
  (process.env.DASHBOARD_URL || "http://localhost:5173").replace(/\/$/, "");

const createConnectOnboardingLink = async (stripeAccountId, activeCode) => {
  const dashboardUrl = getDashboardBaseUrl();

  return stripe.accountLinks.create({
    account: stripeAccountId,
    refresh_url: `${dashboardUrl}/refresh`,
    return_url: `${dashboardUrl}/success?activeCode=${activeCode}`,
    type: "account_onboarding",
  });
};

module.exports = {
  CONNECT_CAPABILITIES,
  isConnectAccountReadyForTransfers,
  ensureConnectCapabilitiesRequested,
  createConnectOnboardingLink,
};
