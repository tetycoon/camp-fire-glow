/**
 * Reconciler adapter — 10+ Advanced AI Courses Bundle.
 * Sheet1: ... G Amount | H Status | I Order ID | J Payment ID | K Email Status | L WhatsApp | M Invoice No | ...
 */
var RECON_ADAPTER = {
  productKey: "ai_bundle",
  noteKeys: ["product_key"],

  getSheets: function (ss) {
    return [ss.getSheetByName(SHEET_NAME_REG) || ss.getSheets()[0]];
  },

  getColumns: function () {
    return { name: 1, email: 2, phone: 3, amount: 6, status: 7, orderId: 8, paymentId: 9 };
  },

  createRow: function (ss, info) {
    const sheet = this.getSheets(ss)[0];
    RECON_appendRow_(sheet, this.getColumns(sheet), info, {
      4: "10+ Advanced AI Courses Bundle",
      5: String(info.notes.package || info.notes.coupon || "Recovered from Razorpay"),
      10: "PENDING",
      11: "NO"
    });
  },

  process: function (payment, order, ctx) {
    return processVerifiedBundlePayment(payment.order_id, payment.id, ctx.isIntl, undefined, RECON_extraData_(payment, ctx));
  }
};
