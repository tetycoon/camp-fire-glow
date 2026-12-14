/**
 * Reconciler adapter — UPSCALE 1-Day AI Mastery Workshop.
 * Sheet1: ... G Amount | H Status | I Order ID | J Payment ID | K Email status | L–O flags
 */
var RECON_ADAPTER = {
  productKey: "upscale",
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
      4: "Professional",
      5: String(info.notes.course || "Chennai Offline"),
      10: "WAITING", 11: "NO", 12: "NO", 13: "NO", 14: "NO"
    });
  },

  process: function (payment, order, ctx) {
    return processVerifiedUpscalePayment(payment.order_id, payment.id, ctx.isIntl, undefined, RECON_extraData_(payment, ctx));
  }
};
