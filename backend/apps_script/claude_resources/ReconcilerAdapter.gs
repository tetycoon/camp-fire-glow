/**
 * Reconciler adapter — 250+ Claude Skills resources (CLAUDE_RESOURCES_APPS_SCRIPT.js at the repo root).
 * Sheet1 layout comes from getRegSheetLayout(): H Status | K Order ID | L Payment ID | M Email status.
 */
var RECON_ADAPTER = {
  productKey: "claude_resources",
  noteKeys: ["product_key"],

  getSheets: function (ss) {
    return [ss.getSheetByName(SHEET_NAME_REG) || ss.getSheets()[0]];
  },

  getColumns: function (sheet) {
    const l = getRegSheetLayout(sheet);
    return { name: 1, email: 2, phone: 3, amount: 6, status: l.status, orderId: l.orderId, paymentId: l.paymentId };
  },

  createRow: function (ss, info) {
    const sheet = this.getSheets(ss)[0];
    const layout = getRegSheetLayout(sheet);
    const n = info.notes || {};
    sheet.appendRow(buildRegSheetRow(layout, {
      timestamp: info.createdAt,
      name: sanitizeCell(info.name),
      email: sanitizeCell(info.email),
      phone: "'" + String(info.phone || "").replace(/[^\d+\-\s]/g, ""),
      profession: "Professional",
      language: sanitizeCell(n.course || "250+ Ultimate Claude Skills"),
      amount: info.amountInr,
      status: "INITIATED",
      batch: "Claude Resources",
      sessionDate: "Instant Email Delivery",
      orderId: info.orderId,
      paymentId: "",
      emailStatus: "WAITING",
      whatsappClicked: "NO",
      reminder24h: "NO",
      reminder2h: "NO",
      reminder15m: "NO",
      pageUrl: "https://course.techtycoon.in/claude_resources/",
      sessionTime: "",
      preferredSlot: ""
    }));
  },

  process: function (payment, order, ctx) {
    return processVerifiedClaudePayment(payment.order_id, payment.id, ctx.isIntl, undefined, RECON_extraData_(payment, ctx));
  }
};
