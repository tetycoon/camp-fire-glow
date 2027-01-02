/* =====================================================================================
 * Community Membership: pricing & EMI patch for the LIVE Apps Script
 * Merge section by section (see LIVE_BACKEND_UPDATE.md). Do NOT replace the whole live file.
 * Built from apps_script.gs, which passes the membership backend tests.
 * ===================================================================================== */

// ---- SECTION 1: replace the live PLANS, COUPONS and REG_HEADERS declarations with these ----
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

// ---- SECTION 2: pricing helpers. Replace live functions with the same names; add the ones it lacks ----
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

// UserError: keep the live one if it exists; otherwise add this line.
// function UserError(message) { this.message = message; this.userError = true; }

// ---- SECTION 3: new read-only price check + editor self-test (add both) ----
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

// ---- SECTION 4: validateCoupon. The page needs valid, prices and emiTotals; keep any extra live fields ----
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

// ---- SECTION 5: sheet(). Adds the 4 new column headers to the existing Registrations sheet ----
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

// ---- SECTION 6: duplicate registration check (add both; then see step 6e in LIVE_BACKEND_UPDATE.md) ----
const DUPLICATE_MESSAGE = "You are already registered for this membership. Check your WhatsApp for details.";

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
