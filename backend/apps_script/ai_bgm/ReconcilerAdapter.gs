/**
 * Reconciler adapter — AI-BGM.
 * Sheet1: A Date | B Name | C Email | D Phone | E Profession | F Amount | G Status | H Order ID | I Payment ID
 */
var RECON_ADAPTER = {
  productKey: "ai_bgm",
  noteKeys: ["product_key"],

  getSheets: function (ss) {
    return [ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0]];
  },

  getColumns: function () {
    return { name: 1, email: 2, phone: 3, amount: 5, status: 6, orderId: 7, paymentId: 8 };
  },

  paidStatusValue: function (info) {
    return (typeof isAuthorizedLiveTest === "function" && isAuthorizedLiveTest(info.email, info.amountInr))
      ? "✅ TEST_VERIFIED (₹1)" : "PAID";
  },

  createRow: function (ss, info) {
    const sheet = this.getSheets(ss)[0];
    RECON_appendRow_(sheet, this.getColumns(sheet), info, { 4: String(info.notes.profession || "") });
  },

  process: function (payment, order, ctx) {
    return processVerifiedBgmPayment(ctx.sheet, payment.order_id, payment.id, ctx.isIntl, undefined, RECON_extraData_(payment, ctx));
  }
};
