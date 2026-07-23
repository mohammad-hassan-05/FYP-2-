const getClientBaseUrl = () =>
  (
    process.env.CLIENT_URL ||
    process.env.FRONTEND_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");

const getPaymentReturnUrl = (orderId) => {
  const url = `${getClientBaseUrl()}/order/confirm`;
  if (!orderId) {
    return url;
  }
  return `${url}?orderId=${encodeURIComponent(orderId)}`;
};

const getPaymentCancelUrl = (orderId) => {
  const url = `${getClientBaseUrl()}/order/cancel`;
  if (!orderId) {
    return url;
  }
  return `${url}?orderId=${encodeURIComponent(orderId)}`;
};

module.exports = {
  getPaymentReturnUrl,
  getPaymentCancelUrl,
};
