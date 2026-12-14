/**
 * Reconciler adapter — AI Secrets Revealed Masterclass, including the AI Teacher (/ai_teacher)
 * and Working Professionals (/working-professionals) tracks, which share this script and
 * product_key "ai_masterclass" but live in their own tabs (ai_teacher, ai_working_professional).
 */
var RECON_ADAPTER = {
  productKey: "ai_masterclass",
  noteKeys: ["product_key"],

  getSheets: function (ss) {
    return getAllRegistrationSheets(ss, false);
  },

  getColumns: function (sheet) {
    const l = getRegSheetLayout(sheet);
    return { name: 1, email: 2, phone: 3, amount: 6, status: l.status, orderId: l.orderId, paymentId: l.paymentId };
  },

  createRow: function (ss, info) {
    const n = info.notes || {};
    const trackId = String(n.track_id || "").toLowerCase();
    const trackName = String(n.track || "");
    let sheet;
    if (trackId === "teachers" || /teacher/i.test(trackName)) {
      sheet = getOrCreateAiTeacherSheet(ss);
    } else if (trackId === "professionals" || /working\s*professional/i.test(trackName)) {
      sheet = getOrCreateAiWorkingProfSheet(ss);
    } else {
      sheet = ss.getSheetByName(SHEET_NAME_REG) || ss.getSheets()[0];
    }
    const layout = getRegSheetLayout(sheet);
    sheet.appendRow(buildRegSheetRow(layout, {
      timestamp: info.createdAt,
      name: sanitizeCell(info.name),
      email: sanitizeCell(info.email),
      phone: "'" + String(info.phone || "").replace(/[^\d+\-\s]/g, ""),
      profession: sanitizeCell(trackName || "Professional"),
      language: "Online Session (Live)",
      amount: info.amountInr,
      status: "INITIATED",
      batch: sanitizeCell(n.batch || (trackName ? trackName + " (Live Online)" : "")),
      sessionDate: sanitizeCell(n.sessionDate || n.session_date || "To Be Announced"),
      orderId: info.orderId,
      paymentId: "",
      emailStatus: "WAITING",
      whatsappClicked: "NO",
      reminder24h: "NO",
      reminder2h: "NO",
      reminder15m: "NO",
      pageUrl: sanitizeCell(n.page_url || ""),
      sessionTime: sanitizeCell(n.sessionTime || n.session_time || "To Be Announced"),
      preferredSlot: sanitizeCell(n.preferredSlot || "")
    }));
  },

  process: function (payment, order, ctx) {
    const extra = RECON_extraData_(payment, ctx);
    const n = payment.notes || {};
    extra.trackId = n.track_id || "";
    extra.userType = n.track || "";
    extra.course = n.course || "";
    return processVerifiedMasterclassPayment(payment.order_id, payment.id, ctx.isIntl, undefined, extra);
  }
};
