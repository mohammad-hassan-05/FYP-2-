export const getDiscountedBasePrice = (productInfo) => {
  if (!productInfo) return 0;
  const price = Number(productInfo.price) || 0;
  const discount = Number(productInfo.discount) || 0;
  if (discount > 0) {
    return price - Math.floor((price * discount) / 100);
  }
  return price;
};

export const getChoiceExtraCost = (choice) =>
  Number(choice?.extraCost ?? choice?.price ?? 0) || 0;

export const getLineUnitPrice = (lineItem) => {
  const info = lineItem.productInfo || lineItem;
  const customCost =
    Number(lineItem.customizationCost ?? info.customizationCost) || 0;
  return getDiscountedBasePrice(info) + customCost;
};

export const getLineTotal = (lineItem) =>
  getLineUnitPrice(lineItem) * (lineItem.quantity || 1);

export const estimateSelectedRefund = ({
  selectedSubtotal,
  fullProductSubtotal,
  orderTotal,
  shippingFee,
  stripeFee,
}) => {
  if (selectedSubtotal <= 0) return 0;
  const orderProductPaid = Math.max(0, orderTotal - shippingFee);
  const weight =
    fullProductSubtotal > 0 ? selectedSubtotal / fullProductSubtotal : 0;
  const paidForSelection = orderProductPaid * weight;
  const stripeShare =
    orderTotal > 0 ? stripeFee * (paidForSelection / orderTotal) : 0;
  return Math.max(0, Math.round((paidForSelection - stripeShare) * 100) / 100);
};
