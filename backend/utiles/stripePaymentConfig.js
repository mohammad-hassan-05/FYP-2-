const getAutomaticPaymentMethods = () => {
  const allowRedirects = (
    process.env.STRIPE_ALLOW_REDIRECTS || "always"
  ).toLowerCase();

  const config = {
    enabled: true,
  };

  if (allowRedirects === "never") {
    config.allow_redirects = "never";
  }

  return config;
};

module.exports = {
  getAutomaticPaymentMethods,
};
