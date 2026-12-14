/**
 * ============================================================================
 * RAZORPAY → GOOGLE SHEETS PAYMENT RECONCILER  (shared, identical in every project)
 * ============================================================================
 *
 * WHY THIS EXISTS
 *   A paid registration used to reach the sheet only through the browser callback
 *   (Razorpay Checkout `handler` → Apps Script `payment_success`) or a webhook
 *   relayed by the Node proxy. If the buyer closed the tab, the request timed out,
 *   the invoice provider failed, or the proxy dropped the webhook, the row stayed
 *   "INITIATED" (or was never written) even though Razorpay had captured the money.
 *
 *   This reconciler removes that single point of failure. On a timer it asks
 *   Razorpay's API — the source of truth — for every payment in a time window and:
 *     • captured + belongs to this product + row not PAID  → run the product's own
 *       verified flow (email / invoice / WhatsApp); if that still leaves the row
 *       unpaid, write the PAID status and payment ID directly.
 *     • captured + belongs to this product + no row at all → create the row from the
 *       Razorpay payment/order data, then do the above.
 *     • failed / authorized / created → NEVER marked paid. Authorized payments older
 *       than 30 minutes are noted once for review.
 *
 *   Duplicate protection: rows are matched by Razorpay order ID and payment ID
 *   across all of the product's registration tabs before anything is written; runs
 *   cannot overlap (document lock); payments younger than 3 minutes are left to the
 *   live checkout flow so the two never race.
 *
 *   Every action and every error goes to the "Payment_Reconciliation" tab. A payment
 *   that keeps failing is retried on every run and the script owner (or the
 *   RECON_ALERT_EMAIL script property) is emailed after 3 failed attempts.
 *
 * SETUP (per Apps Script project)
 *   1. Add this file as RazorpayReconciler.gs.
 *   2. Add the product's ReconcilerAdapter.gs (defines RECON_ADAPTER).
 *   3. Script Properties must already hold RAZORPAY_KEY_SECRET (and *_INTL if used).
 *      RAZORPAY_KEY_ID(_INTL) is read from Script Properties, falling back to the
 *      product's getRazorpayKeyId(isIntl) if it has one.
 *   4. Run installRazorpayReconcilerTrigger() once (Run ▶ in the editor).
 *   5. Optional: run backfillRazorpayPayments() once to recover the last 30 days.
 *
 * ADAPTER CONTRACT (RECON_ADAPTER, defined in ReconcilerAdapter.gs)
 *   productKey      string   value carried in Razorpay notes for this product
 *   productKeys     string[] optional extra accepted keys
 *   noteKeys        string[] optional notes fields holding the key (default product_key, product)
 *   getSheets(ss)   → Sheet[]   registration tabs to search / write
 *   getColumns(sh)  → { orderId, paymentId, status, amount, name, email, phone } (0-based)
 *   createRow(ss, info)        append an INITIATED row for info.orderId (info: see RECON_customerInfo_)
 *   process(payment, order, ctx)  optional: run the product's verified-payment flow
 *   paidStatusValue(info)      optional: value written to the status cell (default ✅ PAID)
 *   isPaidStatus(status)       optional: override the default paid check
 * ============================================================================
 */

var RECON_LOG_SHEET = "Payment_Reconciliation";
var RECON_LOG_HEADERS = ["Timestamp", "Result", "Payment ID", "Order ID", "Amount (₹)", "Email", "Phone", "Account", "Details"];
var RECON_DEFAULT_LOOKBACK_HOURS = 72;
var RECON_BACKFILL_DAYS = 30;
var RECON_GRACE_SECONDS = 180;
var RECON_AUTHORIZED_STALE_SECONDS = 1800;
var RECON_MAX_PROCESS_PER_RUN = 20;
var RECON_TIME_BUDGET_MS = 4.5 * 60 * 1000;
var RECON_ALERT_AFTER_ATTEMPTS = 3;

/** Timer entry point (installed by installRazorpayReconcilerTrigger). */
function reconcileRazorpayPayments() {
  return RECON_run_({ lookbackSeconds: RECON_DEFAULT_LOOKBACK_HOURS * 3600 });
}

/** One-off recovery of older payments. Safe to run repeatedly. */
function backfillRazorpayPayments(days) {
  const d = Number(days) > 0 ? Number(days) : RECON_BACKFILL_DAYS;
  return RECON_run_({ lookbackSeconds: d * 86400 });
}

function installRazorpayReconcilerTrigger() {
  const triggers = ScriptApp.getProjectTriggers();
  for (let i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === "reconcileRazorpayPayments") {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
  ScriptApp.newTrigger("reconcileRazorpayPayments").timeBased().everyMinutes(10).create();
  return "Razorpay reconciler trigger installed (every 10 minutes).";
}

// ----------------------------------------------------------------------------
// Core run
// ----------------------------------------------------------------------------
function RECON_run_(opts) {
  if (typeof RECON_ADAPTER === "undefined" || !RECON_ADAPTER) {
    throw new Error("RECON_ADAPTER is not defined. Add ReconcilerAdapter.gs to this project.");
  }
  const startedAt = Date.now();
  const lock = RECON_getLock_();
  if (lock && !lock.tryLock(5000)) {
    return { skipped: true, reason: "Another reconciliation run is in progress." };
  }

  const summary = { scanned: 0, captured: 0, alreadyPaid: 0, markedPaid: 0, rowsCreated: 0, errors: 0, deferred: 0, notes: 0 };
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const nowSec = Math.floor(Date.now() / 1000);
    const fromSec = nowSec - Number(opts.lookbackSeconds || RECON_DEFAULT_LOOKBACK_HOURS * 3600);
    const toSec = nowSec - RECON_GRACE_SECONDS;
    const accounts = RECON_getAccounts_();
    if (!accounts.length) throw new Error("No Razorpay credentials found in Script Properties (RAZORPAY_KEY_SECRET).");

    let index = RECON_buildIndex_(ss);
    let processed = 0;

    for (let a = 0; a < accounts.length; a++) {
      const account = accounts[a];
      const orderCache = {};
      const payments = RECON_listPayments_(account, fromSec, toSec);
      summary.scanned += payments.length;

      for (let p = 0; p < payments.length; p++) {
        const payment = payments[p];
        if (!payment || !payment.id) continue;

        // Product attribution: notes first (cheap), order notes second, own sheet third.
        let order = null;
        let productKey = RECON_productKeyFromNotes_(payment.notes);
        const existing = RECON_lookup_(index, payment.order_id, payment.id);
        if (!productKey && payment.order_id && !existing) {
          order = RECON_getOrder_(account, payment.order_id, orderCache);
          productKey = RECON_productKeyFromNotes_(order && order.notes);
        }
        const belongs = productKey ? RECON_isOwnProductKey_(productKey) : Boolean(existing);
        if (!belongs) continue;

        if (payment.status !== "captured") {
          if (payment.status === "authorized" && (nowSec - Number(payment.created_at || nowSec)) > RECON_AUTHORIZED_STALE_SECONDS) {
            if (RECON_noteOnce_(ss, "AUTHORIZED_NOT_CAPTURED", payment, account,
              "Payment is authorized but not captured in Razorpay. Not marked paid. Capture it in the Razorpay dashboard or let it auto-refund.")) {
              summary.notes++;
            }
          }
          continue; // failed / created / refunded / authorized → never paid
        }
        summary.captured++;

        if (existing && RECON_isPaid_(existing) && RECON_cell_(existing, "paymentId") === payment.id) {
          summary.alreadyPaid++;
          RECON_clearAttempts_(payment.id);
          continue;
        }

        if (processed >= RECON_MAX_PROCESS_PER_RUN || (Date.now() - startedAt) > RECON_TIME_BUDGET_MS) {
          summary.deferred++;
          continue; // next run picks it up
        }
        processed++;

        try {
          if (!order && payment.order_id) order = RECON_getOrder_(account, payment.order_id, orderCache);
          const outcome = RECON_reconcileOne_(ss, index, payment, order, account);
          index = outcome.index;
          if (outcome.rowCreated) summary.rowsCreated++;
          if (outcome.markedPaid) summary.markedPaid++;
          if (outcome.alreadyPaid) summary.alreadyPaid++;
          if (outcome.review) summary.notes++;
          if (!outcome.review) RECON_clearAttempts_(payment.id);
        } catch (err) {
          summary.errors++;
          RECON_handleFailure_(ss, payment, account, err);
          index = RECON_buildIndex_(ss);
        }
      }
    }
  } finally {
    if (lock) lock.releaseLock();
  }

  if (summary.markedPaid || summary.rowsCreated || summary.errors) {
    RECON_log_(SpreadsheetApp.getActiveSpreadsheet(), "RUN_SUMMARY", null, null,
      JSON.stringify(summary) + " in " + Math.round((Date.now() - startedAt) / 1000) + "s");
  }
  return summary;
}

/**
 * Brings one captured payment's row to PAID. Returns { index, rowCreated, markedPaid, alreadyPaid, review }.
 */
function RECON_reconcileOne_(ss, index, payment, order, account) {
  const info = RECON_customerInfo_(ss, index, payment, order);
  const out = { index: index, rowCreated: false, markedPaid: false, alreadyPaid: false, review: false };

  let ref = RECON_lookup_(index, payment.order_id, payment.id);
  if (!ref) {
    RECON_ADAPTER.createRow(ss, info);
    SpreadsheetApp.flush();
    out.index = index = RECON_buildIndex_(ss);
    ref = RECON_lookup_(index, payment.order_id, payment.id);
    if (!ref) throw new Error("ROW_CREATE_FAILED: adapter.createRow did not produce a row for order " + info.orderId);
    out.rowCreated = true;
    RECON_log_(ss, "ROW_CREATED", payment, account, "Paid customer was missing from the sheet; row recreated from Razorpay data.");
  }

  // 1. Let the product's own verified flow run (sends confirmation email / invoice).
  let processNote = "";
  if (typeof RECON_ADAPTER.process === "function") {
    try {
      const res = RECON_normalizeResult_(RECON_ADAPTER.process(payment, order, {
        isIntl: account.isIntl, account: account, sheet: ref.sheet, rowNumber: ref.rowNumber, info: info
      }));
      if (res && res.success === false) processNote = String(res.error || res.status || "product flow returned success:false");
    } catch (err) {
      processNote = String(err && err.message || err);
    }
    SpreadsheetApp.flush();
    out.index = index = RECON_buildIndex_(ss);
    ref = RECON_lookup_(index, payment.order_id, payment.id) || ref;
  }

  if (RECON_isPaid_(ref) && RECON_cell_(ref, "paymentId") === payment.id) {
    out.markedPaid = true;
    RECON_log_(ss, "MARKED_PAID", payment, account, "Confirmed through the product's verified payment flow.");
    return out;
  }

  // 2. Product flow did not finish. Razorpay says captured, so record it — but only if the
  //    row's amount agrees with what Razorpay captured (protects against wrong-row matches).
  const rowAmount = Number(String(RECON_cell_(ref, "amount")).replace(/[^\d.]/g, ""));
  const paidAmount = Number(payment.amount) / 100;
  if (payment.currency === "INR" && rowAmount > 0 && Math.round(rowAmount * 100) !== Math.round(paidAmount * 100)) {
    out.review = true;
    if (RECON_noteOnce_(ss, "AMOUNT_MISMATCH_REVIEW", payment, account,
      "Razorpay captured ₹" + paidAmount + " but the sheet row (" + ref.sheet.getName() + " row " + ref.rowNumber +
      ") expects ₹" + rowAmount + ". Not marked paid automatically. " + (processNote ? "Product flow: " + processNote : ""))) {
      RECON_alert_("Payment needs review: " + payment.id,
        "Razorpay captured ₹" + paidAmount + " for order " + payment.order_id + " but the sheet row expects ₹" + rowAmount + ".");
    }
    return out;
  }

  const existingPayId = RECON_cell_(ref, "paymentId");
  if (existingPayId && existingPayId.indexOf("pay_") === 0 && existingPayId !== payment.id && RECON_isPaid_(ref)) {
    // Same order paid twice (double payment). Keep the first row intact and record the second one.
    out.review = true;
    RECON_noteOnce_(ss, "DUPLICATE_PAYMENT_FOR_ORDER", payment, account,
      "Order already marked paid with " + existingPayId + ". This second captured payment may need a refund.");
    return out;
  }

  RECON_writePaid_(ref, payment, info);
  SpreadsheetApp.flush();
  out.index = RECON_buildIndex_(ss);
  out.markedPaid = true;
  RECON_log_(ss, "MARKED_PAID_DIRECT", payment, account,
    "Status set from Razorpay (captured). " + (processNote ? "Confirmation email/invoice still pending — product flow said: " + processNote : ""));
  return out;
}

// ----------------------------------------------------------------------------
// Sheet index
// ----------------------------------------------------------------------------
function RECON_buildIndex_(ss) {
  const index = { byOrder: {}, byPayment: {} };
  const sheets = RECON_ADAPTER.getSheets(ss) || [];
  for (let s = 0; s < sheets.length; s++) {
    const sheet = sheets[s];
    if (!sheet || sheet.getLastRow() < 2) continue;
    const cols = RECON_ADAPTER.getColumns(sheet);
    const values = sheet.getDataRange().getValues();
    for (let r = 1; r < values.length; r++) {
      const ref = { sheet: sheet, rowNumber: r + 1, values: values[r], cols: cols };
      const orderId = RECON_clean_(values[r][cols.orderId]);
      const paymentId = RECON_clean_(values[r][cols.paymentId]);
      // Prefer a paid row when an order ID appears more than once.
      if (orderId && (!index.byOrder[orderId] || (!RECON_isPaid_(index.byOrder[orderId]) && RECON_isPaid_(ref)))) {
        index.byOrder[orderId] = ref;
      }
      if (paymentId && paymentId.indexOf("pay_") === 0 && !index.byPayment[paymentId]) {
        index.byPayment[paymentId] = ref;
      }
    }
  }
  return index;
}

function RECON_lookup_(index, orderId, paymentId) {
  return (paymentId && index.byPayment[paymentId]) || (orderId && index.byOrder[orderId]) || null;
}

function RECON_cell_(ref, key) {
  const idx = ref.cols[key];
  if (idx === undefined || idx === null || idx < 0) return "";
  return RECON_clean_(ref.values[idx]);
}

function RECON_clean_(v) {
  return String(v === null || v === undefined ? "" : v).replace(/^'/, "").trim();
}

function RECON_isPaid_(ref) {
  const status = RECON_cell_(ref, "status");
  if (typeof RECON_ADAPTER.isPaidStatus === "function") return Boolean(RECON_ADAPTER.isPaidStatus(status));
  return RECON_defaultIsPaid_(status);
}

function RECON_defaultIsPaid_(status) {
  const s = String(status || "").toUpperCase().trim();
  if (!s) return false;
  if (s.indexOf("TEST_VERIFIED") !== -1) return true;
  if (s.indexOf("UNPAID") !== -1 || s.indexOf("PENDING") !== -1 || s.indexOf("FAIL") !== -1) return false;
  return /(^|[^A-Z_])(PAID|SUCCESS)$/.test(s) || s === "PAID" || s === "SUCCESS";
}

function RECON_writePaid_(ref, payment, info) {
  const value = typeof RECON_ADAPTER.paidStatusValue === "function"
    ? RECON_ADAPTER.paidStatusValue(info)
    : RECON_defaultPaidValue_(info);
  ref.sheet.getRange(ref.rowNumber, ref.cols.status + 1).setValue(value);
  ref.sheet.getRange(ref.rowNumber, ref.cols.paymentId + 1).setValue(payment.id);
}

function RECON_defaultPaidValue_(info) {
  if (typeof isAuthorizedLiveTest === "function") {
    try {
      if (isAuthorizedLiveTest(info.email, info.amountInr)) return "✅ TEST_VERIFIED (₹1)";
    } catch (e) {}
  }
  return "✅ PAID";
}

// ----------------------------------------------------------------------------
// Customer info for recreated rows
// ----------------------------------------------------------------------------
function RECON_customerInfo_(ss, index, payment, order) {
  const notes = {};
  const orderNotes = (order && order.notes && typeof order.notes === "object" && !Array.isArray(order.notes)) ? order.notes : {};
  const payNotes = (payment.notes && typeof payment.notes === "object" && !Array.isArray(payment.notes)) ? payment.notes : {};
  Object.keys(orderNotes).forEach(function (k) { notes[k] = orderNotes[k]; });
  Object.keys(payNotes).forEach(function (k) { notes[k] = payNotes[k]; });

  const email = String(payment.email || notes.email || "").trim().toLowerCase();
  const phone = String(payment.contact || notes.phone || notes.mobile || notes.whatsapp || "").trim();
  let name = String(notes.name || notes.full_name || notes.fullName || notes.customer_name || "").trim();
  if (!name) name = RECON_findNameInSheets_(ss, email, phone);
  return {
    orderId: payment.order_id || ("order_" + String(payment.id).replace(/^pay_/, "")),
    paymentId: payment.id,
    name: name || "Razorpay Customer",
    email: email,
    phone: phone,
    amountInr: Number(payment.amount) / 100,
    currency: payment.currency || "INR",
    notes: notes,
    createdAt: new Date(Number(payment.created_at || 0) * 1000 || Date.now()),
    method: payment.method || ""
  };
}

/**
 * Appends an INITIATED row for a paid order that is missing from the sheet.
 * Writes the amount Razorpay actually captured, so the product's own amount check passes.
 * `extras` maps 0-based column index → value for product-specific columns.
 */
function RECON_appendRow_(sheet, cols, info, extras) {
  const sanitize = (typeof sanitizeCell === "function") ? sanitizeCell : function (v) { return String(v || ""); };
  let width = Math.max(sheet.getLastColumn(), 1);
  const all = [cols.orderId, cols.paymentId, cols.status, cols.amount, cols.name, cols.email, cols.phone];
  Object.keys(extras || {}).forEach(function (k) { all.push(Number(k)); });
  for (let i = 0; i < all.length; i++) if (all[i] !== undefined && all[i] + 1 > width) width = all[i] + 1;

  const row = new Array(width).fill("");
  row[0] = info.createdAt || new Date();
  if (cols.name !== undefined) row[cols.name] = sanitize(info.name);
  if (cols.email !== undefined) row[cols.email] = sanitize(info.email);
  if (cols.phone !== undefined) row[cols.phone] = "'" + String(info.phone || "").replace(/[^\d+\-\s]/g, "");
  if (cols.amount !== undefined) row[cols.amount] = info.amountInr;
  row[cols.status] = "INITIATED";
  row[cols.orderId] = info.orderId;
  Object.keys(extras || {}).forEach(function (k) { row[Number(k)] = extras[k]; });
  sheet.appendRow(row);
}

/** Finds the buyer's name in any tab that has Name + Email/Phone headers (e.g. Landing_Leads). */
function RECON_findNameInSheets_(ss, email, phone) {
  const phone10 = String(phone || "").replace(/\D/g, "").slice(-10);
  if (!email && phone10.length !== 10) return "";
  const sheets = ss.getSheets();
  for (let s = 0; s < sheets.length; s++) {
    const sh = sheets[s];
    const sheetName = sh.getName();
    if (sheetName === RECON_LOG_SHEET || /log/i.test(sheetName) || /gst/i.test(sheetName)) continue;
    if (sh.getLastRow() < 2) continue;
    const values = sh.getDataRange().getValues();
    const header = values[0].map(function (h) { return String(h || "").trim().toLowerCase(); });
    const nameIdx = header.findIndex(function (h) { return h === "name" || h === "full name" || h === "fullname"; });
    const emailIdx = header.findIndex(function (h) { return h === "email" || h === "email address"; });
    const phoneIdx = header.findIndex(function (h) { return h === "phone" || h === "mobile" || h === "phone number" || h === "whatsapp"; });
    if (nameIdx === -1 || (emailIdx === -1 && phoneIdx === -1)) continue;
    for (let r = values.length - 1; r >= 1; r--) {
      const rEmail = emailIdx !== -1 ? RECON_clean_(values[r][emailIdx]).toLowerCase() : "";
      const rPhone10 = phoneIdx !== -1 ? RECON_clean_(values[r][phoneIdx]).replace(/\D/g, "").slice(-10) : "";
      if ((email && rEmail === email) || (phone10.length === 10 && rPhone10 === phone10)) {
        const n = RECON_clean_(values[r][nameIdx]);
        if (n && n !== "Learner" && n !== "Razorpay Customer") return n;
      }
    }
  }
  return "";
}

// ----------------------------------------------------------------------------
// Razorpay API
// ----------------------------------------------------------------------------
function RECON_getAccounts_() {
  if (typeof RECON_ADAPTER.getAccounts === "function") return RECON_ADAPTER.getAccounts();
  const props = PropertiesService.getScriptProperties();
  const env = (typeof getAppEnvironment === "function") ? String(getAppEnvironment() || "") : "";
  const accounts = [];
  const seen = {};
  [false, true].forEach(function (isIntl) {
    const sfx = isIntl ? "_INTL" : "";
    const secret = props.getProperty("RAZORPAY_KEY_SECRET" + sfx);
    let keyId = props.getProperty("RAZORPAY_KEY_ID" + sfx);
    if (!keyId && typeof getRazorpayKeyId === "function") {
      try { keyId = getRazorpayKeyId(isIntl); } catch (e) { keyId = ""; }
    }
    if (!keyId || !secret || seen[keyId]) return;
    if (!/^rzp_(live|test)_[A-Za-z0-9]+$/.test(keyId)) return; // placeholder / dummy keys
    if (env === "production" && keyId.indexOf("rzp_test_") === 0) return;
    seen[keyId] = true;
    accounts.push({ label: isIntl ? "INTL" : "INR", isIntl: isIntl, keyId: keyId, keySecret: secret });
  });
  return accounts;
}

function RECON_api_(account, path) {
  const url = "https://api.razorpay.com/v1/" + path;
  const auth = Utilities.base64Encode(account.keyId + ":" + account.keySecret);
  let lastErr = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    let res;
    try {
      res = UrlFetchApp.fetch(url, { method: "get", headers: { Authorization: "Basic " + auth }, muteHttpExceptions: true });
    } catch (netErr) {
      lastErr = new Error("RAZORPAY_NETWORK_ERROR: " + path + " " + (netErr && netErr.message));
      Utilities.sleep(1000 * (attempt + 1));
      continue;
    }
    const code = res.getResponseCode();
    if (code === 200) return JSON.parse(res.getContentText() || "{}");
    lastErr = new Error("RAZORPAY_API_" + code + ": " + path + " " + String(res.getContentText() || "").substring(0, 200));
    if (code === 429 || code >= 500) {
      Utilities.sleep(1000 * (attempt + 1));
      continue;
    }
    throw lastErr;
  }
  throw lastErr;
}

function RECON_listPayments_(account, fromSec, toSec) {
  const all = [];
  for (let skip = 0; skip < 10000; skip += 100) {
    const page = RECON_api_(account, "payments?from=" + fromSec + "&to=" + toSec + "&count=100&skip=" + skip);
    const items = (page && page.items) || [];
    for (let i = 0; i < items.length; i++) all.push(items[i]);
    if (items.length < 100) break;
  }
  return all;
}

function RECON_getOrder_(account, orderId, cache) {
  if (!orderId) return null;
  if (cache[orderId] !== undefined) return cache[orderId];
  try {
    cache[orderId] = RECON_api_(account, "orders/" + encodeURIComponent(orderId));
  } catch (e) {
    cache[orderId] = null;
  }
  return cache[orderId];
}

function RECON_productKeyFromNotes_(notes) {
  if (!notes || typeof notes !== "object" || Array.isArray(notes)) return "";
  const keys = RECON_ADAPTER.noteKeys || ["product_key", "product"];
  for (let i = 0; i < keys.length; i++) {
    const v = notes[keys[i]];
    if (v) return String(v).trim().toLowerCase();
  }
  return "";
}

function RECON_isOwnProductKey_(key) {
  const k = String(key || "").trim().toLowerCase();
  if (k === String(RECON_ADAPTER.productKey).toLowerCase()) return true;
  const extra = RECON_ADAPTER.productKeys || [];
  for (let i = 0; i < extra.length; i++) {
    if (k === String(extra[i]).toLowerCase()) return true;
  }
  return false;
}

/** The extraData object the product flows accept (same fields the checkout page sends). */
function RECON_extraData_(payment, ctx) {
  const info = (ctx && ctx.info) || {};
  return {
    email: info.email || payment.email || "",
    phone: info.phone || payment.contact || "",
    name: info.name || "",
    notes: payment.notes || {},
    source: "razorpay_reconciler"
  };
}

/** Product flows return objects, ContentService outputs, or JSON strings. */
function RECON_normalizeResult_(res) {
  if (!res) return null;
  if (typeof res.getContent === "function") {
    try { return JSON.parse(res.getContent()); } catch (e) { return null; }
  }
  if (typeof res === "string") {
    try { return JSON.parse(res); } catch (e) { return null; }
  }
  return res;
}

// ----------------------------------------------------------------------------
// Locking, logging, retries, alerts
// ----------------------------------------------------------------------------
function RECON_getLock_() {
  try {
    const docLock = LockService.getDocumentLock();
    if (docLock) return docLock;
  } catch (e) {}
  return null;
}

function RECON_getLogSheet_(ss) {
  let sheet = ss.getSheetByName(RECON_LOG_SHEET);
  if (!sheet) {
    sheet = ss.insertSheet(RECON_LOG_SHEET);
    sheet.appendRow(RECON_LOG_HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function RECON_log_(ss, result, payment, account, details) {
  try {
    RECON_getLogSheet_(ss).appendRow([
      new Date(),
      result,
      payment ? payment.id : "",
      payment ? (payment.order_id || "") : "",
      payment ? Number(payment.amount) / 100 : "",
      payment ? (payment.email || "") : "",
      payment ? ("'" + String(payment.contact || "")) : "",
      account ? account.label : "",
      String(details || "").substring(0, 1000)
    ]);
  } catch (e) {
    Logger.log("RECON_LOG_FAILED " + result + ": " + (e && e.message));
  }
}

/** Logs a condition only the first time it is seen for a payment (avoids a log row every 10 minutes). */
function RECON_noteOnce_(ss, result, payment, account, details) {
  const props = PropertiesService.getScriptProperties();
  const key = "RECON_NOTE_" + result + "_" + payment.id;
  if (props.getProperty(key)) return false;
  props.setProperty(key, new Date().toISOString());
  RECON_log_(ss, result, payment, account, details);
  return true;
}

function RECON_handleFailure_(ss, payment, account, err) {
  const props = PropertiesService.getScriptProperties();
  const key = "RECON_TRY_" + payment.id;
  const attempts = (Number(props.getProperty(key)) || 0) + 1;
  props.setProperty(key, String(attempts));
  const message = String(err && err.message || err);
  RECON_log_(ss, "ERROR_WILL_RETRY", payment, account, "Attempt " + attempts + ": " + message);
  if (attempts === RECON_ALERT_AFTER_ATTEMPTS) {
    RECON_alert_("Paid registration could not be saved: " + payment.id,
      "Razorpay captured payment " + payment.id + " (order " + (payment.order_id || "-") + ", ₹" + (Number(payment.amount) / 100) +
      ", " + (payment.email || "no email") + ") but it could not be written to the sheet after " + attempts +
      " attempts.\n\nLast error: " + message + "\n\nThe reconciler keeps retrying every 10 minutes. See the " + RECON_LOG_SHEET + " tab.");
  }
}

function RECON_clearAttempts_(paymentId) {
  try { PropertiesService.getScriptProperties().deleteProperty("RECON_TRY_" + paymentId); } catch (e) {}
}

function RECON_alert_(subject, body) {
  try {
    const props = PropertiesService.getScriptProperties();
    let to = props.getProperty("RECON_ALERT_EMAIL");
    if (!to) {
      try { to = Session.getEffectiveUser().getEmail(); } catch (e) { to = ""; }
    }
    if (!to) return;
    const product = (typeof RECON_ADAPTER !== "undefined" && RECON_ADAPTER) ? RECON_ADAPTER.productKey : "unknown";
    MailApp.sendEmail({ to: to, subject: "[" + product + "] " + subject, body: body });
  } catch (e) {
    Logger.log("RECON_ALERT_FAILED: " + (e && e.message));
  }
}
