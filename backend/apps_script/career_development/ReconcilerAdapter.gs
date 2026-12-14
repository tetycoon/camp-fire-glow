/**
 * Reconciler adapter — AI-Powered Career Development.
 * This script tags orders with notes.product (not product_key) and keeps a header-based layout.
 */
var RECON_ADAPTER = {
  productKey: "career_development",
  noteKeys: ["product"],

  getSheets: function () {
    return [sheet()];
  },

  getColumns: function () {
    return {
      status: COL["Status"] - 1,
      orderId: COL["Order ID"] - 1,
      paymentId: COL["Payment ID"] - 1,
      amount: COL["Amount (₹)"] - 1,
      name: COL["Full Name"] - 1,
      email: COL["Email"] - 1,
      phone: COL["Mobile"] - 1
    };
  },

  paidStatusValue: function () {
    return "PAID";
  },

  // confirmPaid() recreates a missing row from the order notes (name, mobile, education, city…),
  // which is richer than a generic row, so let it build the row.
  createRow: function (ss, info) {
    confirmPaid(fetchRazorpay("orders/" + encodeURIComponent(info.orderId)), info.paymentId);
  },

  process: function (payment, order) {
    return confirmPaid(order || fetchRazorpay("orders/" + encodeURIComponent(payment.order_id)), payment.id);
  }
};
