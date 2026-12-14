/**
 * Reconciler adapter — TECH TYCOON Academy Pre-Register.
 * Used by RazorpayReconciler.gs. Sheet1: A Date | B Name | C Email | D Phone | E Course |
 * F Payment detail (status) | G Amount | H Balance | I Order ID | J Payment ID | K Email Sent
 */
var RECON_ADAPTER = {
  productKey: "academy",
  noteKeys: ["product_key"],

  getSheets: function (ss) {
    return [ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0]];
  },

  getColumns: function () {
    return { name: 1, email: 2, phone: 3, status: 5, amount: 6, orderId: 8, paymentId: 9 };
  },

  paidStatusValue: function (info) {
    return (typeof isAuthorizedLiveTest === "function" && isAuthorizedLiveTest(info.email, info.amountInr))
      ? "✅ TEST_VERIFIED (₹1)" : "SUCCESS";
  },

  createRow: function (ss, info) {
    const sheet = this.getSheets(ss)[0];
    RECON_appendRow_(sheet, this.getColumns(sheet), info, {
      4: String(info.notes.course || "TECH TYCOON Academy Pre-Register"),
      7: 0,
      10: "No"
    });
  },

  process: function (payment, order, ctx) {
    return processVerifiedAcademyPayment(ctx.sheet, payment.order_id, payment.id, ctx.isIntl, undefined, RECON_extraData_(payment, ctx));
  }
};
