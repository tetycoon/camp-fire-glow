/**
 * Reconciler adapter — Advance AI for Professionals.
 * Sheet1: A Date | B Name | C Email | D Phone | E Profession | F Amount | G Status | H Order ID | I Payment ID
 */
var RECON_ADAPTER = {
  productKey: "professionals",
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

  // isWebhook=true skips the browser signature check only; the function still verifies the
  // payment server-to-server with Razorpay (status, order and amount) before marking PAID.
  process: function (payment, order, ctx) {
    const extra = RECON_extraData_(payment, ctx);
    return processVerifiedProfessionalsPayment(ctx.sheet, {
      razorpay_order_id: payment.order_id,
      razorpay_payment_id: payment.id,
      isInternational: Boolean(ctx.isIntl),
      email: extra.email,
      phone: extra.phone,
      name: extra.name,
      notes: extra.notes
    }, true);
  }
};
