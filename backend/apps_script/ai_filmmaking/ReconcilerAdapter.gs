/**
 * Reconciler adapter — AI Filmmaking Live Webinar.
 * Sheet1 layout comes from getRegSheetLayout(): H Status | K Order ID | L Payment ID | M Email Status.
 */
var RECON_ADAPTER = {
  productKey: "ai_filmmaking",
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
    const hasPdf = String(n.has_pdf_material || "").toUpperCase() === "YES";
    sheet.appendRow(buildRegSheetRow(layout, {
      timestamp: info.createdAt,
      name: sanitizeCell(info.name),
      email: sanitizeCell(info.email),
      phone: "'" + String(info.phone || "").replace(/[^\d+\-\s]/g, ""),
      profession: "Content Creator / Filmmaker",
      language: sanitizeCell(n.course || (hasPdf ? "Live Webinar + Session PDF & Material" : "Live Webinar")),
      amount: info.amountInr,
      status: "INITIATED",
      batch: "Sunday Morning 10:00 AM - 1:00 PM IST",
      sessionDate: sanitizeCell(n.session_date || getUpcomingWebinarTime().toDateString()),
      orderId: info.orderId,
      paymentId: "",
      emailStatus: "WAITING",
      whatsappClicked: "NO",
      reminder24h: "NO",
      reminder2h: "NO",
      reminder15m: "NO",
      pageUrl: "https://course.techtycoon.in/ai_filmmaking",
      sessionTime: sanitizeCell(n.session_time || "10:00 AM – 1:00 PM IST"),
      preferredSlot: "Sunday 10:00 AM - 1:00 PM IST"
    }));
  },

  process: function (payment, order, ctx) {
    return processVerifiedFilmmakingPayment(payment.order_id, payment.id, ctx.isIntl, undefined, RECON_extraData_(payment, ctx));
  }
};
