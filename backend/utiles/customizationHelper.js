const normalizeText = (value) => String(value ?? "").trim().toLowerCase();

const getChoiceExtraCost = (choice) =>
  Number(choice?.extraCost ?? choice?.price ?? 0) || 0;

const normalizeCustomizationOptions = (options = []) =>
  (options || []).map((opt) => ({
    label: String(opt?.label ?? "").trim(),
    choices: (opt?.choices || []).map((choice) => ({
      name: String(choice?.name ?? "").trim(),
      extraCost: getChoiceExtraCost(choice),
      image: choice?.image || "",
    })),
  }));

const computeCustomizationCost = (productDoc, customizations = []) => {
  if (!productDoc || !customizations?.length) return 0;
  let total = 0;
  for (const sel of customizations) {
    const optionLabel = sel.optionLabel ?? sel.label ?? "";
    const choiceName = sel.choiceName ?? sel.name ?? "";
    const opt = productDoc.customizationOptions?.find(
      (o) => normalizeText(o.label) === normalizeText(optionLabel),
    );
    const choice = opt?.choices?.find(
      (c) => normalizeText(c.name) === normalizeText(choiceName),
    );
    if (choice) {
      total += getChoiceExtraCost(choice);
    } else if (sel.extraCost != null) {
      total += Number(sel.extraCost) || 0;
    }
  }
  return total;
};

const resolveCustomizationCost = (productDoc, customizations = []) => {
  const fromProduct = computeCustomizationCost(productDoc, customizations);
  if (fromProduct > 0) return fromProduct;
  return (customizations || []).reduce(
    (sum, sel) => sum + (Number(sel.extraCost) || 0),
    0,
  );
};
const getDiscountedBasePrice = (productInfo) => {
  if (!productInfo) return 0;
  const price = Number(productInfo.price) || 0;
  const discount = Number(productInfo.discount) || 0;
  if (discount > 0) {
    return price - Math.floor((price * discount) / 100);
  }
  return price;
};

const getLineUnitPrice = (lineItem) => {
  const info = lineItem.productInfo || lineItem;
  const customCost =
    Number(lineItem.customizationCost ?? info.customizationCost) || 0;
  return getDiscountedBasePrice(info) + customCost;
};

const calculateProductsSubtotal = (sellerGroups) => {
  let total = 0;
  for (const group of sellerGroups || []) {
    for (const line of group.products || []) {
      total += getLineUnitPrice(line) * (line.quantity || 1);
    }
  }
  return total;
};

const productHasCustomization = (product) => {
  if (!product) return false;
  const customs = product.customizations || [];
  const request = (product.buyerCustomRequest || "").trim();
  const cost = Number(product.customizationCost) || 0;
  return customs.length > 0 || request.length > 0 || cost > 0;
};

const getLineKey = (lineItem) => {
  const info = lineItem.productInfo || lineItem;
  const id = (info._id || lineItem.productId || "").toString();
  const customs = JSON.stringify(lineItem.customizations || info.customizations || []);
  const request = (lineItem.buyerCustomRequest || info.buyerCustomRequest || "").trim();
  const cost = Number(lineItem.customizationCost ?? info.customizationCost) || 0;
  return `${id}|${customs}|${request}|${cost}`;
};

const resolveLineKey = (lineItem, index = 0) => {
  if (lineItem?.orderLineKey) return String(lineItem.orderLineKey);
  return `legacy-${index}-${getLineKey(lineItem)}`;
};

const assignOrderLineKeys = (lines) =>
  (lines || []).map((line, index) => ({
    ...line,
    orderLineKey: line.orderLineKey || String(index),
  }));

const findLinesByKeys = (lines, lineKeys) => {
  const keySet = new Set(lineKeys || []);
  const matched = [];
  (lines || []).forEach((line, index) => {
    if (keySet.has(resolveLineKey(line, index))) {
      matched.push(line);
    }
  });
  return matched;
};

const resolveLineSellerId = (line, authOrders = []) => {
  const info = line.productInfo || line;
  const direct = (line.sellerId || info.sellerId || "").toString();
  if (direct) return direct;

  const lineKey = getLineKey(line);
  for (const authOrder of authOrders) {
    const found = (authOrder.products || []).some(
      (p) => getLineKey(p) === lineKey,
    );
    if (found) return authOrder.sellerId.toString();
  }
  return "";
};

const groupLinesBySeller = (lines, authOrders = []) => {
  const groups = new Map();
  for (const line of lines || []) {
    const sellerId = resolveLineSellerId(line, authOrders);
    if (!sellerId) continue;
    if (!groups.has(sellerId)) groups.set(sellerId, []);
    groups.get(sellerId).push(line);
  }
  return groups;
};

const getLineQuantity = (lineItem) => Number(lineItem.quantity) || 1;

const getLineCustomerTotal = (lineItem) =>
  getLineUnitPrice(lineItem) * getLineQuantity(lineItem);

const calculateOrderLinesSubtotal = (lines) =>
  (lines || []).reduce((sum, line) => sum + getLineCustomerTotal(line), 0);

const buildOrderProductLine = (lineItem) => {
  const info = lineItem.productInfo || lineItem;
  const line = {
    ...info,
    quantity: lineItem.quantity,
    customizations:
      lineItem.customizations ||
      info.customizations ||
      [],
    customizationCost:
      lineItem.customizationCost ?? info.customizationCost ?? 0,
    buyerCustomRequest:
      lineItem.buyerCustomRequest || info.buyerCustomRequest || "",
  };
  return line;
};

module.exports = {
  productHasCustomization,
  buildOrderProductLine,
  assignOrderLineKeys,
  getDiscountedBasePrice,
  getLineUnitPrice,
  getLineKey,
  resolveLineKey,
  getLineQuantity,
  getLineCustomerTotal,
  calculateOrderLinesSubtotal,
  findLinesByKeys,
  resolveLineSellerId,
  groupLinesBySeller,
  calculateProductsSubtotal,
  computeCustomizationCost,
  resolveCustomizationCost,
  getChoiceExtraCost,
  normalizeCustomizationOptions,
};
