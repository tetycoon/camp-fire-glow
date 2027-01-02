/**
 * TechTycoon Community Membership: registration, coupon and payment backend
 * Page: https://course.techtycoon.in/community_membership/
 *
 * Plans:
 *   - Silver (1 year):   actual ₹1,00,000 · offer ₹40,000 · with coupon AIANTONY ₹20,000 (fixed price)
 *   - Gold   (lifetime): actual ₹1,50,000 · offer ₹80,000 · with coupon AIANTONY ₹40,000 (fixed price)
 * EMI (EMI total ÷ months, rounded up to the rupee; to the paisa without a coupon): Silver 12 months; Gold 12 or 24 months.
 *   The EMI total is the payable price, unless the plan or coupon sets its own EMI total (emiTotals):
 *   Silver, no coupon: full payment ₹40,000, EMI ₹44,000 = ₹3,666.67 × 12.
 *   Gold, no coupon:   full payment ₹80,000, EMI ₹84,000 = ₹7,000 × 12, or ₹88,000 = ₹3,666.67 × 24.
 *   Silver + AIANTONY: full payment ₹20,000, EMI ₹24,000 = ₹2,000 × 12.
 *   Gold + AIANTONY:   full payment ₹40,000, EMI ₹44,400 = ₹3,700 × 12, or ₹48,000 = ₹2,000 × 24.
 *   Checkout charges the first monthly instalment, and that instalment is the amount verifyPayment expects.
 *   The remaining instalments are NOT collected automatically by this script: set up Razorpay Subscriptions
 *   (recurring mandate) or send monthly payment links for them.
 *
 * The browser is never trusted for prices. Every amount is recomputed here from the plan and coupon:
 *   1. validateCoupon  -> tells the page whether a code is valid and what each plan then costs
 *   2. createOrder     -> validates the form, re-checks the coupon, decides the amount, saves the row
 *                         (INITIATED) and returns a reference id + the amount Razorpay Checkout must charge
 *   3. verifyPayment   -> fetches the payment from Razorpay's API and marks the row PAID only if the
 *                         payment is captured, in INR, carries this row's reference id and the amount
 *                         equals the amount decided in step 2. Anything else is recorded as a mismatch.
 *
 * Like the other TechTycoon pages, Checkout is opened without a Razorpay order_id, so the account's
 * existing webhooks for other courses ignore these payments.
 *
 * Script Properties (Project Settings > Script Properties), required:
 *   RAZORPAY_KEY_ID      rzp_live_... (or rzp_test_... while testing)
 *   RAZORPAY_KEY_SECRET  the matching secret. Never put it in this file.
 * Optional:
 *   SPREADSHEET_ID       only if the script is not bound to the registrations Google Sheet
 *   ADMIN_EMAIL          gets a short email for every confirmed payment
 *
 * Deploy: Deploy > New deployment > Web app · Execute as: Me · Who has access: Anyone.
 * Put the /exec URL in CONFIG.endpoint in public/community_membership/index.html.
 */

const PRODUCT_KEY = "community_membership";
const PAGE_URL = "https://course.techtycoon.in/community_membership/";
const SHEET_REG = "Registrations";
const SHEET_LOGS = "Logs";
const REF_PREFIX = "ref_cm_";

const PLANS = {
  silver: { name: "Silver Membership", term: "1 year membership", regular: 100000, offer: 40000, emiMonths: [12],
    emiTotals: { 12: 44000 }, emiPaise: true },   // no coupon: EMI ₹3,666.67 × 12 = ₹44,000
  gold: { name: "Gold Membership", term: "Lifetime access (minimum 7 years)", regular: 150000, offer: 80000, emiMonths: [12, 24],
    emiTotals: { 12: 84000, 24: 88000 }, emiPaise: true }   // no coupon: EMI ₹7,000 × 12 = ₹84,000 or ₹3,666.67 × 24 = ₹88,000
};
/* coupon code (upper case) -> rule. Two kinds:
 *   { percentOff: 50, plans: ["silver", "gold"] }  percentage off the offer price, only for the listed plans
 *   { silver: 15000, gold: 35000 }                 fixed price per plan (older style, still supported)
 * Optional emiTotals: { plan: { months: total } } sets a separate EMI total for that plan and duration;
 * without it, EMI is the payable price split into months.
 * A plan a coupon doesn't list keeps its offer price, and createOrder refuses the coupon for that plan. */
const COUPONS = {
  AIANTONY: { silver: 20000, gold: 40000, emiTotals: { silver: { 12: 24000 }, gold: { 12: 44400, 24: 48000 } } }
};

const REG_HEADERS = [
  "Timestamp", "Ref ID", "Name", "Email", "Phone", "Plan", "Regular Price", "Offer Price",
  "Coupon", "Coupon Discount", "Amount Payable", "Status", "Payment ID", "Paid At", "Notes", "Page URL",
  "Payment Mode", "EMI Months", "EMI Monthly", "Total Commitment"
];
/* "Amount Payable" = what Checkout charges now (full price, or the first EMI instalment).
   "Total Commitment" = full price, or the EMI total (e.g. ₹24,000 for Silver EMI with AIANTONY). */
const COL = { REF: 2, PLAN: 6, AMOUNT: 11, STATUS: 12, PAYMENT_ID: 13, PAID_AT: 14, NOTES: 15 };
const DUPLICATE_MESSAGE = "You are already registered for this membership. Check your WhatsApp for details.";

// ---------------------------------------------------------------------------
// Pricing
// ---------------------------------------------------------------------------
function normalizeCoupon(code) {
  return String(code || "").trim().toUpperCase();
}

function has(obj, key) { return Object.prototype.hasOwnProperty.call(obj, key); }

/** Price of one plan under a coupon rule, or null when the coupon does not apply to that plan. */
function couponPriceFor(rule, planKey) {
  const plan = PLANS[planKey];
  if (has(rule, "percentOff")) {
    const pct = Number(rule.percentOff);
    if (!(pct > 0 && pct < 100) || (rule.plans || []).indexOf(planKey) < 0) return null;
    return Math.round(plan.offer * (100 - pct) / 100);   // always from the offer price, so it can't stack
  }
  return has(rule, planKey) ? Number(rule[planKey]) : null;
}

/** Prices per plan if the code is valid, otherwise null. Case-insensitive.
 *  Plans the coupon doesn't cover are left out. */
function couponPrices(code) {
  const c = normalizeCoupon(code);
  if (!has(COUPONS, c)) return null;
  const prices = {};
  Object.keys(PLANS).forEach(function (k) { const p = couponPriceFor(COUPONS[c], k); if (p !== null) prices[k] = p; });
  return Object.keys(prices).length ? prices : null;
}

/** Authoritative price for a plan + optional coupon. Throws on an unknown plan or an invalid coupon. */
function resolvePricing(planKey, couponCode) {
  const key = String(planKey || "").trim().toLowerCase();
  const plan = Object.prototype.hasOwnProperty.call(PLANS, key) ? PLANS[key] : null;
  if (!plan) throw new UserError("Please choose Silver or Gold membership.");
  const code = normalizeCoupon(couponCode);
  let payable = plan.offer, emiTotals = plan.emiTotals || {};
  if (code) {
    const prices = couponPrices(code);
    if (!prices) throw new UserError("That coupon code isn't valid. Please check it and try again.");
    if (!has(prices, key)) throw new UserError("Coupon " + code + " isn't valid for " + plan.name + ".");
    payable = prices[key];
    emiTotals = (COUPONS[code].emiTotals && COUPONS[code].emiTotals[key]) || {};
  }
  return {
    plan: key, planName: plan.name, term: plan.term,
    regular: plan.regular, offer: plan.offer,
    couponCode: code, couponDiscount: plan.offer - payable,
    payable: payable, emiTotals: emiTotals
  };
}

/** Full payment, or EMI: checks the months and the terms, and decides the amount Checkout charges now. */
function resolvePayment(pricing, body) {
  if (String(body.paymentMode || "full") !== "emi") {
    return { mode: "full", months: 0, monthly: 0, amount: pricing.payable, total: pricing.payable, note: "" };
  }
  const months = Number(body.emiMonths);
  if (PLANS[pricing.plan].emiMonths.indexOf(months) < 0) throw new UserError("Please choose a valid EMI duration for " + pricing.planName + ".");
  if (body.emiTermsAccepted !== true) throw new UserError("Please agree to the EMI terms and conditions.");
  // the EMI total is decided here from the coupon rules, never taken from the browser
  const total = Number(pricing.emiTotals[months]) || pricing.payable;
  // rounded up to the rupee, or to the paisa for a plan with emiPaise (₹88,000 ÷ 24 = ₹3,666.67)
  const monthly = PLANS[pricing.plan].emiPaise ? Math.round(total / months * 100) / 100 : Math.ceil(total / months);
  return { mode: "emi", months: months, monthly: monthly, amount: monthly, total: total,
    note: "EMI " + months + " x ₹" + monthly + " (EMI total ₹" + total + (total !== pricing.payable ? ", full-payment price ₹" + pricing.payable : "") +
      "), terms accepted. First instalment charged now." };
}

function UserError(message) { this.message = message; this.userError = true; }

// ---------------------------------------------------------------------------
// Entry points
// ---------------------------------------------------------------------------
function doGet() {
  return ContentService.createTextOutput("OK: TechTycoon Community Membership backend is running.");
}

function doPost(e) {
  let body = {};
  try {
    body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
  } catch (err) {
    return json({ success: false, message: "Invalid request." });
  }
  try {
    switch (body.action) {
      case "validateCoupon": return json(validateCoupon(body));
      case "createOrder": return json(createOrder(body));
      case "verifyPayment": return json(verifyPayment(body));
      case "quote": return json(quote(body));
      default: return json({ success: false, message: "Unknown action." });
    }
  } catch (err) {
    if (err && err.userError) return json({ success: false, message: err.message });
    log("ERROR", String(body.action || "") + ": " + (err && err.message));
    return json({ success: false, message: "Something went wrong on our side. Please try again." });
  }
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------
function validateCoupon(body) {
  const code = normalizeCoupon(body.coupon);
  if (!code) return { success: true, valid: false, message: "Enter a coupon code to apply." };
  const prices = couponPrices(code);
  if (!prices) return { success: true, valid: false, message: "That coupon code isn't valid. Please check it and try again." };
  return {
    success: true, valid: true, code: code, prices: prices,
    percentOff: has(COUPONS[code], "percentOff") ? Number(COUPONS[code].percentOff) : null,
    emiTotals: COUPONS[code].emiTotals || {},
    offers: { silver: PLANS.silver.offer, gold: PLANS.gold.offer },
    message: "Coupon applied successfully!"
  };
}

/** Read-only price check: what createOrder would charge for a plan, coupon and payment option.
 *  Writes nothing and creates no Razorpay order, so the live prices can be tested safely. */
function quote(body) {
  const pricing = resolvePricing(body.plan, body.coupon);
  const pay = resolvePayment(pricing, body);
  return {
    success: true, plan: pricing.plan, couponCode: pricing.couponCode, regular: pricing.regular, offer: pricing.offer,
    fullPrice: pricing.payable, paymentMode: pay.mode, emiMonths: pay.months, emiMonthly: pay.monthly,
    amount: pay.amount, amountPaise: Math.round(pay.amount * 100), total: pay.total
  };
}

/** Run from the Apps Script editor (select cmSelfTest, click Run) after pasting the pricing changes.
 *  Checks every plan / coupon / payment option; writes nothing. Throws if any amount is wrong. */
function cmSelfTest() {
  const cases = [
    ["silver", "", "full", 0, 40000, 40000], ["silver", "", "emi", 12, 3666.67, 44000],
    ["silver", "AIANTONY", "full", 0, 20000, 20000], ["silver", "AIANTONY", "emi", 12, 2000, 24000],
    ["gold", "", "full", 0, 80000, 80000], ["gold", "", "emi", 12, 7000, 84000], ["gold", "", "emi", 24, 3666.67, 88000],
    ["gold", "AIANTONY", "full", 0, 40000, 40000], ["gold", "AIANTONY", "emi", 12, 3700, 44400], ["gold", "AIANTONY", "emi", 24, 2000, 48000]
  ];
  const bad = [];
  cases.forEach(function (c) {
    const q = quote({ plan: c[0], coupon: c[1], paymentMode: c[2], emiMonths: c[3], emiTermsAccepted: true });
    const line = c[0] + " " + (c[1] || "no coupon") + " " + c[2] + (c[3] ? " " + c[3] : "") + ": charge now ₹" + q.amount + " (" + q.amountPaise + " paise), total ₹" + q.total;
    Logger.log((q.amount === c[4] && q.total === c[5] ? "OK   " : "WRONG ") + line);
    if (q.amount !== c[4] || q.total !== c[5]) bad.push(line);
  });
  if (bad.length) throw new Error("Pricing is wrong for: " + bad.join(" | "));
  Logger.log("All 10 pricing checks passed.");
}

function createOrder(body) {
  const name = clean(body.name, 80);
  const email = clean(body.email, 120).toLowerCase();
  const phone = normalizePhone(body.phone);
  if (name.length < 2) throw new UserError("Please enter your full name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new UserError("Please enter a valid email address.");
  if (!phone) throw new UserError("Please enter a valid WhatsApp number.");

  const pricing = resolvePricing(body.plan, body.coupon);
  const pay = resolvePayment(pricing, body);
  const keyId = requiredProp("RAZORPAY_KEY_ID");   // fail before saving anything if payments aren't configured
  if (isAlreadyRegistered(phone, email, pricing.planName)) return { success: false, duplicate: true, message: DUPLICATE_MESSAGE };
  const ref = REF_PREFIX + Utilities.getUuid().replace(/-/g, "").substring(0, 16);

  sheet(SHEET_REG, REG_HEADERS).appendRow([
    new Date(), ref, cell(name), cell(email), "'" + phone, pricing.planName, pricing.regular, pricing.offer,
    pricing.couponCode, pricing.couponDiscount, pay.amount, "INITIATED", "", "", cell(pay.note), cell(clean(body.page, 300) || PAGE_URL),
    pay.mode, pay.months || "", pay.monthly || "", pay.total
  ]);
  SpreadsheetApp.flush();

  return {
    success: true,
    orderId: ref,
    keyId: keyId,
    amount: pay.amount,            // what Checkout charges now: the full price, or the first EMI instalment
    total: pay.total,              // full price, or the EMI total commitment
    fullPrice: pricing.payable,
    paymentMode: pay.mode,
    emiMonths: pay.months,
    emiMonthly: pay.monthly,
    currency: "INR",
    plan: pricing.plan,
    couponCode: pricing.couponCode,
    regular: pricing.regular,
    offer: pricing.offer,
    description: pricing.planName + (pricing.couponCode ? " (coupon " + pricing.couponCode + ")" : "") +
      (pay.mode === "emi" ? " · EMI 1 of " + pay.months : "")
  };
}

/** True when a PAID registration already exists for the same WhatsApp number + email + membership.
 *  Unpaid rows (cancelled or failed payments) don't count, so the person can try again. */
function isAlreadyRegistered(phone, email, planName) {
  const sh = spreadsheet().getSheetByName(SHEET_REG);
  if (!sh || sh.getLastRow() < 2) return false;
  const rows = sh.getDataRange().getValues();
  const p = String(phone).replace(/^'/, ""), e = String(email).trim().toLowerCase();
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (String(r[COL.STATUS - 1]) === "PAID" && String(r[COL.PLAN - 1]) === planName &&
        String(r[4]).replace(/^'/, "") === p && String(r[3]).trim().toLowerCase() === e) return true;
  }
  return false;
}

function verifyPayment(body) {
  const ref = String(body.orderId || "").trim();
  const paymentId = String(body.razorpay_payment_id || "").trim();
  if (ref.indexOf(REF_PREFIX) !== 0 || !/^[A-Za-z0-9_]+$/.test(ref)) throw new UserError("Unknown order reference.");
  if (!/^pay_[A-Za-z0-9]+$/.test(paymentId)) throw new UserError("Missing or invalid payment ID.");

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = sheet(SHEET_REG, REG_HEADERS);
    const rows = sh.getDataRange().getValues();
    let rowIndex = -1;
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][COL.REF - 1]) === ref) rowIndex = i;
      // the same payment can confirm only one registration
      if (rows[i][COL.STATUS - 1] === "PAID" && String(rows[i][COL.PAYMENT_ID - 1]).replace(/^'/, "") === paymentId && String(rows[i][COL.REF - 1]) !== ref) {
        log("REJECT_REUSED_PAYMENT", paymentId + " already used by " + rows[i][COL.REF - 1]);
        throw new UserError("This payment has already been used for another registration.");
      }
    }
    if (rowIndex < 0) throw new UserError("Unknown order reference.");
    const row = rows[rowIndex], sheetRow = rowIndex + 1;
    const expected = Number(row[COL.AMOUNT - 1]);

    if (row[COL.STATUS - 1] === "PAID") {
      if (String(row[COL.PAYMENT_ID - 1]).replace(/^'/, "") === paymentId) return { success: true, alreadyConfirmed: true, amount: expected };
      throw new UserError("This registration is already paid.");
    }

    const payment = fetchPayment(paymentId);
    const problems = [];
    if (!payment || payment.id !== paymentId) problems.push("payment not found");
    else {
      if (String(payment.currency || "").toUpperCase() !== "INR") problems.push("currency " + payment.currency);
      if (Number(payment.amount) !== Math.round(expected * 100)) problems.push("amount " + payment.amount + " paise, expected " + Math.round(expected * 100));
      const notes = payment.notes || {};
      if (String(notes.ref_id || "") !== ref) problems.push("ref_id note '" + (notes.ref_id || "") + "'");
      if (payment.status === "authorized" && !problems.length) {
        capturePayment(paymentId, payment.amount, payment.currency);
        payment.status = "captured";
      }
      if (payment.status !== "captured") problems.push("status " + payment.status);
    }

    if (problems.length) {
      sh.getRange(sheetRow, COL.STATUS).setValue("MISMATCH");
      sh.getRange(sheetRow, COL.PAYMENT_ID).setValue("'" + paymentId);
      const prior = String(row[COL.NOTES - 1] || "");
      sh.getRange(sheetRow, COL.NOTES).setValue(cell((prior ? prior + " | " : "") + problems.join("; ")));
      log("PAYMENT_MISMATCH", ref + " " + paymentId + ": " + problems.join("; "));
      return { success: false, message: "We couldn't confirm this payment automatically. Our team will check it and contact you on WhatsApp." };
    }

    sh.getRange(sheetRow, COL.STATUS).setValue("PAID");
    sh.getRange(sheetRow, COL.PAYMENT_ID).setValue("'" + paymentId);
    sh.getRange(sheetRow, COL.PAID_AT).setValue(new Date());
    SpreadsheetApp.flush();
    log("PAID", ref + " " + paymentId + " ₹" + expected);
    notifyAdmin(row, paymentId, expected);
    return { success: true, amount: expected, plan: row[COL.PLAN - 1] };
  } finally {
    lock.releaseLock();
  }
}

// ---------------------------------------------------------------------------
// Razorpay API
// ---------------------------------------------------------------------------
function razorpayAuth() {
  return "Basic " + Utilities.base64Encode(requiredProp("RAZORPAY_KEY_ID") + ":" + requiredProp("RAZORPAY_KEY_SECRET"));
}

function fetchPayment(paymentId) {
  const res = UrlFetchApp.fetch("https://api.razorpay.com/v1/payments/" + encodeURIComponent(paymentId), {
    method: "get", headers: { Authorization: razorpayAuth() }, muteHttpExceptions: true
  });
  if (res.getResponseCode() !== 200) {
    log("RAZORPAY_FETCH_FAILED", paymentId + " HTTP " + res.getResponseCode());
    return null;
  }
  return JSON.parse(res.getContentText() || "{}");
}

function capturePayment(paymentId, amountPaise, currency) {
  const res = UrlFetchApp.fetch("https://api.razorpay.com/v1/payments/" + encodeURIComponent(paymentId) + "/capture", {
    method: "post", contentType: "application/json", headers: { Authorization: razorpayAuth() },
    payload: JSON.stringify({ amount: amountPaise, currency: currency || "INR" }), muteHttpExceptions: true
  });
  if (res.getResponseCode() !== 200) throw new Error("Capture failed for " + paymentId + " (HTTP " + res.getResponseCode() + ")");
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function requiredProp(key) {
  const v = String(PropertiesService.getScriptProperties().getProperty(key) || "").trim();
  if (!v) throw new Error("Missing Script Property " + key);
  return v;
}

function optionalProp(key) {
  try { return String(PropertiesService.getScriptProperties().getProperty(key) || "").trim(); } catch (e) { return ""; }
}

function spreadsheet() {
  let ss = null;
  try { ss = SpreadsheetApp.getActiveSpreadsheet(); } catch (e) {}
  const id = optionalProp("SPREADSHEET_ID");
  if (!ss && id) ss = SpreadsheetApp.openById(id);
  if (!ss) throw new Error("Bind this script to a Google Sheet or set SPREADSHEET_ID.");
  return ss;
}

function sheet(name, headers) {
  const ss = spreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0 && headers) {
    sh.appendRow(headers);
    sh.getRange(1, 1, 1, headers.length).setFontWeight("bold");
    sh.setFrozenRows(1);
  } else if (headers && sh.getLastColumn() < headers.length) {   // an older sheet: add the new column headers
    const from = sh.getLastColumn() + 1;
    sh.getRange(1, from, 1, headers.length - from + 1).setValues([headers.slice(from - 1)]).setFontWeight("bold");
  }
  return sh;
}

function clean(v, max) {
  return String(v == null ? "" : v).replace(/[\u0000-\u001F\u007F]/g, " ").trim().substring(0, max || 200);
}

/** Blocks formula injection in sheet cells. */
function cell(v) {
  const s = String(v == null ? "" : v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

/** Returns the number in international form (+<country code><number>) or "".
 *  - 10 digits, or 91 + 10 digits without "+": an Indian mobile, as before -> +91XXXXXXXXXX
 *  - "+91...": must be a valid Indian mobile
 *  - "+<other country code>...": the page picks the country and checks its length; here 8-15 digits in all (E.164). */
function normalizePhone(v) {
  const raw = String(v || "").trim();
  let d = raw.replace(/\D/g, "");
  if (raw.charAt(0) === "+" || raw.indexOf("00") === 0) {
    if (raw.charAt(0) !== "+") d = d.substring(2);
    if (d.indexOf("91") === 0) return /^[6-9]\d{9}$/.test(d.substring(2)) ? "+" + d : "";
    return /^[1-9]\d{7,14}$/.test(d) ? "+" + d : "";
  }
  if (d.length === 12 && d.indexOf("91") === 0) d = d.substring(2);
  return /^[6-9]\d{9}$/.test(d) ? "+91" + d : "";
}

function log(event, detail) {
  try { sheet(SHEET_LOGS, ["Timestamp", "Event", "Detail"]).appendRow([new Date(), event, cell(String(detail || "").substring(0, 900))]); } catch (e) {}
}

function notifyAdmin(row, paymentId, amount) {
  const to = optionalProp("ADMIN_EMAIL");
  if (!to) return;
  try {
    MailApp.sendEmail(to, "Community Membership paid: " + row[COL.PLAN - 1] + " ₹" + amount,
      "Name: " + row[2] + "\nEmail: " + row[3] + "\nPhone: " + String(row[4]).replace(/^'/, "") +
      "\nPlan: " + row[COL.PLAN - 1] + "\nCoupon: " + (row[8] || "none") + "\nAmount: ₹" + amount + "\nPayment mode: " + (row[16] || "full") + (row[16] === "emi" ? " (" + row[17] + " x ₹" + row[18] + ", total ₹" + row[19] + ")" : "") +
      "\nPayment ID: " + paymentId);
  } catch (e) { log("ADMIN_EMAIL_FAILED", e.message); }
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
