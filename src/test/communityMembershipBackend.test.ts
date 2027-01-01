import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

/*
 * Community Membership backend (Silver / Gold + coupon AIANTONY), run against the real Apps Script
 * with a fake Sheet and a fake Razorpay API: coupon validation, server-side pricing, and payment
 * verification that only accepts the exact amount the server decided.
 */

const SCRIPT_PATH = path.resolve(__dirname, "../../backend/apps_script/community_membership/apps_script.gs");

type Row = unknown[];
type Payment = { id: string; amount: number; currency: string; status: string; notes: Record<string, string> };

function createSandbox(props: Record<string, string> = { RAZORPAY_KEY_ID: "rzp_test_cm", RAZORPAY_KEY_SECRET: "secret_cm" }) {
  const sheets = new Map<string, Row[]>();
  const payments = new Map<string, Payment>();
  const captured: string[] = [];
  const makeSheet = (name: string) => {
    if (!sheets.has(name)) sheets.set(name, []);
    const rows = sheets.get(name)!;
    const sh: Record<string, unknown> = {
      getLastRow: () => rows.length,
      appendRow: (r: Row) => { rows.push([...r]); return sh; },
      getDataRange: () => ({ getValues: () => rows.map((r) => [...r]) }),
      getRange: (row: number, col: number) => ({
        setValue: (v: unknown) => { (rows[row - 1] = rows[row - 1] || [])[col - 1] = v; },
        setFontWeight: () => ({}),
      }),
      setFrozenRows: () => {},
    };
    return sh;
  };
  const ss = { getSheetByName: (n: string) => (sheets.has(n) ? makeSheet(n) : null), insertSheet: (n: string) => makeSheet(n) };
  const res = (code: number, body: unknown) => ({ getResponseCode: () => code, getContentText: () => JSON.stringify(body) });

  const sandbox: Record<string, unknown> = {
    console,
    SpreadsheetApp: { getActiveSpreadsheet: () => ss, openById: () => ss, flush: () => {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k: string) => props[k] ?? null }) },
    LockService: { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) },
    Utilities: { getUuid: () => Math.random().toString(16).slice(2) + Math.random().toString(16).slice(2), base64Encode: (s: string) => Buffer.from(s).toString("base64") },
    MailApp: { sendEmail: () => {} },
    ContentService: {
      MimeType: { JSON: "json" },
      createTextOutput: (t: string) => ({ text: t, setMimeType() { return this; } }),
    },
    UrlFetchApp: {
      fetch: (url: string, opts: { method: string; headers: Record<string, string> }) => {
        expect(opts.headers.Authorization).toBe("Basic " + Buffer.from("rzp_test_cm:secret_cm").toString("base64"));
        const m = url.match(/\/v1\/payments\/([^/]+)(\/capture)?$/);
        const p = m && payments.get(decodeURIComponent(m[1]));
        if (!p) return res(404, { error: "not found" });
        if (m![2]) { p.status = "captured"; captured.push(p.id); }
        return res(200, p);
      },
    },
  };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(SCRIPT_PATH, "utf8"), sandbox);

  const post = (body: unknown) => {
    const out = (sandbox.doPost as (e: unknown) => { text: string })({ postData: { contents: JSON.stringify(body) } });
    return JSON.parse(out.text);
  };
  const regRows = () => (sheets.get("Registrations") || []).slice(1);
  const pay = (id: string, ref: string, rupees: number, extra: Partial<Payment> = {}) =>
    payments.set(id, { id, amount: rupees * 100, currency: "INR", status: "captured", notes: { ref_id: ref }, ...extra });
  return { post, regRows, pay, captured };
}

const person = { name: "Test User", email: "test@example.com", phone: "+919876543210", page: "https://course.techtycoon.in/community_membership/" };

describe("community membership: coupon validation", () => {
  it("accepts AIANTONY in any letter case and returns both plan prices", () => {
    const { post } = createSandbox();
    for (const code of ["AIANTONY", "aiantony", "  AiAnTony "]) {
      const r = post({ action: "validateCoupon", coupon: code });
      expect(r).toMatchObject({ success: true, valid: true, code: "AIANTONY", prices: { silver: 15000, gold: 35000 } });
    }
  });

  it("rejects other codes and an empty code", () => {
    const { post } = createSandbox();
    for (const code of ["AIANTONY1", "AMIABLE", "FREE", "AI ANTONY"]) {
      expect(post({ action: "validateCoupon", coupon: code })).toMatchObject({ success: true, valid: false });
    }
    expect(post({ action: "validateCoupon", coupon: "" })).toMatchObject({ valid: false, message: "Enter a coupon code to apply." });
  });
});

describe("community membership: server-side pricing in createOrder", () => {
  const cases: [string, string, number][] = [
    ["silver", "", 30000], ["silver", "aiantony", 15000],
    ["gold", "", 70000], ["gold", "AIANTONY", 35000],
  ];
  it.each(cases)("%s with coupon '%s' charges ₹%i", (plan, coupon, amount) => {
    const { post, regRows } = createSandbox();
    const r = post({ action: "createOrder", ...person, plan, coupon });
    expect(r).toMatchObject({ success: true, amount, currency: "INR", keyId: "rzp_test_cm", regular: 100000 });
    expect(r.orderId).toMatch(/^ref_cm_/);
    const row = regRows()[0];
    expect(row[1]).toBe(r.orderId);
    expect(row[10]).toBe(amount);
    expect(row[11]).toBe("INITIATED");
    expect(row[8]).toBe(coupon.toUpperCase());
  });

  it("ignores any amount sent by the browser", () => {
    const { post } = createSandbox();
    const r = post({ action: "createOrder", ...person, plan: "gold", coupon: "", amount: 1, price: 1, final_price: 1 });
    expect(r.amount).toBe(70000);
  });

  it("refuses an invalid coupon instead of silently charging", () => {
    const { post, regRows } = createSandbox();
    expect(post({ action: "createOrder", ...person, plan: "silver", coupon: "BOGUS" })).toMatchObject({ success: false });
    expect(regRows()).toHaveLength(0);
  });

  it("refuses unknown plans and bad contact details", () => {
    const { post } = createSandbox();
    expect(post({ action: "createOrder", ...person, plan: "platinum" }).success).toBe(false);
    expect(post({ action: "createOrder", ...person, plan: "gold", phone: "12345" }).success).toBe(false);
    expect(post({ action: "createOrder", ...person, plan: "gold", email: "nope" }).success).toBe(false);
    expect(post({ action: "createOrder", ...person, plan: "gold", name: "" }).success).toBe(false);
  });

  it("stores Indian and international WhatsApp numbers in +<country code> form", () => {
    const { post, regRows } = createSandbox();
    const cases: [string, string | null][] = [
      ["+919876543210", "+919876543210"], ["9876543210", "+919876543210"], ["919876543210", "+919876543210"],
      ["+447700900123", "+447700900123"], ["+12125550123", "+12125550123"], ["+6581234567", "+6581234567"],
      ["+915123456789", null], ["+4412", null], ["+0123456789", null], ["5123456789", null]
    ];
    for (const [phone, stored] of cases) {
      const before = regRows().length;
      const r = post({ action: "createOrder", ...person, plan: "gold", phone, countryCode: "+44", country: "GB" });
      expect(r.success, phone).toBe(stored !== null);
      if (stored) expect(String(regRows()[before][4]).replace(/^'/, ""), phone).toBe(stored);
      else expect(regRows(), phone).toHaveLength(before);
    }
  });

  it("fails closed when the Razorpay key is not configured", () => {
    const { post } = createSandbox({});
    expect(post({ action: "createOrder", ...person, plan: "gold" })).toMatchObject({ success: false });
  });
});

describe("community membership: payment verification", () => {
  it("marks the row PAID when Razorpay shows the exact discounted amount", () => {
    const { post, regRows, pay } = createSandbox();
    const order = post({ action: "createOrder", ...person, plan: "silver", coupon: "AIANTONY" });
    pay("pay_ok1", order.orderId, 15000);
    expect(post({ action: "verifyPayment", orderId: order.orderId, razorpay_payment_id: "pay_ok1" })).toMatchObject({ success: true, amount: 15000 });
    expect(regRows()[0][11]).toBe("PAID");
    expect(regRows()[0][12]).toBe("'pay_ok1");
    // repeating the same confirmation is harmless
    expect(post({ action: "verifyPayment", orderId: order.orderId, razorpay_payment_id: "pay_ok1" })).toMatchObject({ success: true, alreadyConfirmed: true });
  });

  it("captures an authorized payment of the right amount", () => {
    const { post, pay, captured } = createSandbox();
    const order = post({ action: "createOrder", ...person, plan: "gold", coupon: "AIANTONY" });
    pay("pay_auth", order.orderId, 35000, { status: "authorized" });
    expect(post({ action: "verifyPayment", orderId: order.orderId, razorpay_payment_id: "pay_auth" }).success).toBe(true);
    expect(captured).toEqual(["pay_auth"]);
  });

  it("does not confirm an underpayment (e.g. coupon price paid for a full-price order)", () => {
    const { post, regRows, pay, captured } = createSandbox();
    const order = post({ action: "createOrder", ...person, plan: "gold", coupon: "" });
    pay("pay_low", order.orderId, 35000, { status: "authorized" });
    expect(post({ action: "verifyPayment", orderId: order.orderId, razorpay_payment_id: "pay_low" }).success).toBe(false);
    expect(regRows()[0][11]).toBe("MISMATCH");
    expect(captured).toEqual([]);
  });

  it("does not confirm a payment made for a different registration", () => {
    const { post, regRows, pay } = createSandbox();
    const a = post({ action: "createOrder", ...person, plan: "silver", coupon: "AIANTONY" });
    const b = post({ action: "createOrder", ...person, plan: "silver", coupon: "AIANTONY" });
    pay("pay_a", a.orderId, 15000);
    expect(post({ action: "verifyPayment", orderId: b.orderId, razorpay_payment_id: "pay_a" }).success).toBe(false);
    expect(regRows()[1][11]).toBe("MISMATCH");
  });

  it("does not let one payment confirm two registrations", () => {
    const { post, pay } = createSandbox();
    const a = post({ action: "createOrder", ...person, plan: "silver" });
    const b = post({ action: "createOrder", ...person, plan: "silver" });
    pay("pay_once", a.orderId, 30000);
    expect(post({ action: "verifyPayment", orderId: a.orderId, razorpay_payment_id: "pay_once" }).success).toBe(true);
    expect(post({ action: "verifyPayment", orderId: b.orderId, razorpay_payment_id: "pay_once" }).success).toBe(false);
  });

  it("rejects unknown payments, failed payments and malformed ids", () => {
    const { post, pay } = createSandbox();
    const order = post({ action: "createOrder", ...person, plan: "gold" });
    expect(post({ action: "verifyPayment", orderId: order.orderId, razorpay_payment_id: "pay_missing" }).success).toBe(false);
    pay("pay_fail", order.orderId, 70000, { status: "failed" });
    expect(post({ action: "verifyPayment", orderId: order.orderId, razorpay_payment_id: "pay_fail" }).success).toBe(false);
    expect(post({ action: "verifyPayment", orderId: "ref_cm_nope", razorpay_payment_id: "pay_x" }).success).toBe(false);
    expect(post({ action: "verifyPayment", orderId: order.orderId, razorpay_payment_id: "not-a-payment" }).success).toBe(false);
  });
});
