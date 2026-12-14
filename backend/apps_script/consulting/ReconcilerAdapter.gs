/**
 * Reconciler adapter — 1-on-1 AI Strategy Session (consulting).
 * Sheet1: A Date | B Name | C Email | D Phone | E Profession | F Amount | G Status | H Order ID | I Payment ID
 *
 * Consulting's success flow lives inside doPost (SCENARIO 1), not in a separate function.
 * The reconciler has already confirmed with Razorpay's API that this payment is captured,
 * so it replays the same request the checkout page sends, signed with the real
 * Razorpay checkout signature HMAC_SHA256(order_id|payment_id, key_secret). doPost then
 * re-verifies that signature and re-checks the payment with Razorpay before marking PAID.
 */
var RECON_ADAPTER = {
  productKey: "consulting",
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
    RECON_appendRow_(sheet, this.getColumns(sheet), info, { 4: "1-on-1 AI Consultation" });
  },

  process: function (payment, order, ctx) {
    const secret = getScriptSecret(ctx.isIntl ? "RAZORPAY_KEY_SECRET_INTL" : "RAZORPAY_KEY_SECRET");
    const signature = computeHmacSha256Hex(payment.order_id + "|" + payment.id, secret);
    const body = {
      paymentSuccess: true,
      razorpay_order_id: payment.order_id,
      razorpay_payment_id: payment.id,
      razorpay_signature: signature,
      isInternational: Boolean(ctx.isIntl),
      email: (ctx.info && ctx.info.email) || payment.email || "",
      notes: payment.notes || {}
    };
    return doPost({ postData: { contents: JSON.stringify(body) } });
  }
};
