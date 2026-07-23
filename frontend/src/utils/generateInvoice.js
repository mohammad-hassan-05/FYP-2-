import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  getDiscountedBasePrice,
  getLineUnitPrice,
} from "./orderPricing";

const GREEN = [26, 107, 60];
const DEFAULT_SHIPPING_FEE = 10;
const DARK = [30, 30, 30];
const GREY = [120, 120, 120];
const LIGHT_GREEN_BG = [240, 250, 244];

export const generateInvoice = (order, userEmail = "") => {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  // ── Header bar ──────────────────────────────────────────────────────────
  doc.setFillColor(...GREEN);
  doc.rect(0, 0, pageW, 28, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("GB MARKET", 14, 12);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text("Gilgit Baltistan, Pakistan", 14, 19);
  doc.text("gbmarket@example.com", 14, 24);

  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("INVOICE", pageW - 14, 18, { align: "right" });

  // ── Invoice meta ────────────────────────────────────────────────────────
  const shortId = order._id?.toString().slice(-8).toUpperCase() || "N/A";
  doc.setTextColor(...DARK);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");

  const metaX = pageW - 14;
  let metaY = 36;
  const metaLine = 5.5;

  doc.setFont("helvetica", "bold");
  doc.text("Invoice No:", metaX - 40, metaY);
  doc.setFont("helvetica", "normal");
  doc.text(`#${shortId}`, metaX, metaY, { align: "right" });

  metaY += metaLine;
  doc.setFont("helvetica", "bold");
  doc.text("Date:", metaX - 40, metaY);
  doc.setFont("helvetica", "normal");
  doc.text(order.date || new Date().toLocaleDateString(), metaX, metaY, { align: "right" });

  metaY += metaLine;
  doc.setFont("helvetica", "bold");
  doc.text("Payment:", metaX - 40, metaY);
  doc.setFont("helvetica", "normal");
  const payStatus = order.payment_status || "unpaid";
  doc.setTextColor(
    payStatus === "paid" ? 22 : 180,
    payStatus === "paid" ? 163 : 120,
    payStatus === "paid" ? 74 : 0,
  );
  doc.text(payStatus.toUpperCase(), metaX, metaY, { align: "right" });
  doc.setTextColor(...DARK);

  metaY += metaLine;
  doc.setFont("helvetica", "bold");
  doc.text("Status:", metaX - 40, metaY);
  doc.setFont("helvetica", "normal");
  doc.text((order.delivery_status || "pending").toUpperCase(), metaX, metaY, { align: "right" });

  // ── Bill To ─────────────────────────────────────────────────────────────
  let leftY = 36;
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...GREEN);
  doc.text("BILL TO", 14, leftY);

  leftY += 6;
  doc.setTextColor(...DARK);
  doc.setFont("helvetica", "bold");
  doc.text(order.shippingInfo?.name || "Customer", 14, leftY);

  leftY += 5;
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...GREY);
  if (order.shippingInfo?.phone) {
    doc.text(order.shippingInfo.phone, 14, leftY);
    leftY += 5;
  }
  if (order.shippingInfo?.address) {
    doc.text(order.shippingInfo.address, 14, leftY);
    leftY += 5;
  }
  const cityLine = [
    order.shippingInfo?.area,
    order.shippingInfo?.city,
    order.shippingInfo?.province,
    order.shippingInfo?.post,
  ]
    .filter(Boolean)
    .join(", ");
  if (cityLine) {
    doc.text(cityLine, 14, leftY);
    leftY += 5;
  }
  if (userEmail) {
    doc.text(userEmail, 14, leftY);
  }

  // ── Divider ─────────────────────────────────────────────────────────────
  const tableStartY = Math.max(leftY + 10, metaY + 10);
  doc.setDrawColor(...GREEN);
  doc.setLineWidth(0.5);
  doc.line(14, tableStartY - 4, pageW - 14, tableStartY - 4);

  const formatProductDetails = (product) => {
    const lines = [product.name || "Product"];
    const customizations = product.customizations || [];

    customizations.forEach((c) => {
      let line = `  ${c.optionLabel}: ${c.choiceName}`;
      if (Number(c.extraCost) > 0) line += ` (+$${c.extraCost})`;
      lines.push(line);
    });

    const request = (product.buyerCustomRequest || "").trim();
    if (request) lines.push(`  Buyer request: ${request}`);

    const customCost = Number(product.customizationCost) || 0;
    if (customCost > 0 && !customizations.some((c) => Number(c.extraCost) > 0)) {
      lines.push(`  Customization fee: +$${customCost}`);
    }

    return lines.join("\n");
  };

  // ── Items table ──────────────────────────────────────────────────────────
  const products = order.products || [];
  const rows = products.map((p, i) => {
    const basePrice = getDiscountedBasePrice(p);
    const customCost = Number(p.customizationCost) || 0;
    const unitPrice = getLineUnitPrice(p);
    const qty = p.quantity || 1;
    return [
      i + 1,
      formatProductDetails(p),
      p.brand || "-",
      p.discount > 0 ? `${p.discount}%` : "-",
      `$${p.price}`,
      customCost > 0 ? `$${basePrice} + $${customCost}` : `$${unitPrice}`,
      qty,
      `$${unitPrice * qty}`,
    ];
  });

  autoTable(doc, {
    startY: tableStartY,
    head: [["#", "Product", "Brand", "Discount", "MRP", "Unit Price", "Qty", "Total"]],
    body: rows,
    styles: {
      fontSize: 8,
      cellPadding: 3,
      textColor: DARK,
    },
    headStyles: {
      fillColor: GREEN,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      halign: "center",
    },
    columnStyles: {
      0: { halign: "center", cellWidth: 8 },
      1: { cellWidth: 62 },
      2: { cellWidth: 18 },
      3: { halign: "center", cellWidth: 16 },
      4: { halign: "right", cellWidth: 18 },
      5: { halign: "right", cellWidth: 24 },
      6: { halign: "center", cellWidth: 10 },
      7: { halign: "right", cellWidth: 20 },
    },
    alternateRowStyles: { fillColor: [248, 252, 250] },
    margin: { left: 14, right: 14 },
  });

  // ── Totals ───────────────────────────────────────────────────────────────
  const finalY = doc.lastAutoTable.finalY + 6;

  const subtotal = products.reduce(
    (sum, p) => sum + getLineUnitPrice(p) * (p.quantity || 1),
    0,
  );
  const storedShipping = Number(order.shipping_fee);
  const orderTotal = Number(order.price) || 0;
  const shippingFee =
    storedShipping > 0
      ? storedShipping
      : orderTotal > subtotal
        ? DEFAULT_SHIPPING_FEE
        : 0;
  const resolvedTotal = orderTotal || subtotal + shippingFee;
  const discount = Math.max(0, subtotal + shippingFee - resolvedTotal);

  const totalsX = pageW - 14;
  let totY = finalY;
  const totLine = 5.5;

  doc.setFontSize(9);
  const addTotalRow = (label, value, bold = false, color = DARK) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setTextColor(...GREY);
    doc.text(label, totalsX - 50, totY);
    doc.setTextColor(...color);
    doc.text(value, totalsX, totY, { align: "right" });
    totY += totLine;
  };

  addTotalRow("Subtotal:", `$${subtotal}`);
  if (discount > 0) {
    addTotalRow("Discount:", `-$${discount}`);
  }
  addTotalRow("Shipping Fee:", shippingFee > 0 ? `$${shippingFee}` : "Free");

  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.3);
  doc.line(totalsX - 55, totY - 1, totalsX, totY - 1);
  totY += 1;

  doc.setFillColor(...LIGHT_GREEN_BG);
  doc.roundedRect(totalsX - 58, totY - 3, 60, 9, 2, 2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...DARK);
  doc.text("Total:", totalsX - 50, totY + 3);
  doc.setTextColor(...GREEN);
  doc.text(`$${resolvedTotal}`, totalsX, totY + 3, { align: "right" });

  // ── Footer ───────────────────────────────────────────────────────────────
  doc.setFillColor(...GREEN);
  doc.rect(0, pageH - 16, pageW, 16, "F");
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(255, 255, 255);
  doc.text("Thank you for shopping with GB Market!", pageW / 2, pageH - 9, {
    align: "center",
  });
  doc.text(
    "For support: gbmarket@example.com  |  Gilgit Baltistan, Pakistan",
    pageW / 2,
    pageH - 4,
    { align: "center" },
  );

  doc.save(`Invoice_${shortId}.pdf`);
};
