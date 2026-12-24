import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";

/*
 * AI Vision Board free coupon (AIANTONY), end to end against the real ai_masterclass Apps Script:
 * the server validates the coupon, a valid one registers at ₹0 with no Razorpay order and no
 * invoice, an invalid one is refused, and normal registrations are untouched.
 */

const SCRIPT_PATH = path.resolve(__dirname, "../../backend/apps_script/ai_masterclass/apps_script.gs");
const PAGE_URL = "https://course.techtycoon.in/ai_vision_board/";

type Row = unknown[];

function createSandbox() {
  const code = fs.readFileSync(SCRIPT_PATH, "utf8");
  const props: Record<string, string> = {
    ENVIRONMENT: "development",
    SUPPRESS_NOTIFICATIONS: "false",
    RAZORPAY_KEY_ID: "rzp_test_coupon",
    RAZORPAY_KEY_SECRET: "mock_secret",
    INVOICE_TOKEN_SECRET: "mock_invoice_secret",
    AIFUNNELS_API_TOKEN: "mock_aifunnels",
  };
  const fetches: { url: string; payload: unknown }[] = [];
  const mails: Record<string, unknown>[] = [];
  const sheets = new Map<string, Row[]>();
  const calendarInvites: unknown[][] = [];

  const makeSheet = (name: string) => {
    if (!sheets.has(name)) sheets.set(name, []);
    const rows = sheets.get(name)!;
    const sheet: Record<string, unknown> = {
      getName: () => name,
      getLastRow: () => rows.length,
      getLastColumn: () => Math.max(0, ...rows.map((r) => r.length)),
      getMaxColumns: () => 26,
      appendRow: (r: Row) => { rows.push([...r]); return sheet; },
      getDataRange: () => ({ getValues: () => rows.map((r) => [...r]) }),
      getRange: (row: number, col: number, nr = 1, nc = 1) => ({
        getValue: () => (rows[row - 1] ? rows[row - 1][col - 1] : ""),
        getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => (rows[row - 1 + i] || [])[col - 1 + j] ?? "")),
        setValue: (v: unknown) => { (rows[row - 1] = rows[row - 1] || [])[col - 1] = v; },
        setValues: (vals: unknown[][]) => vals.forEach((vr, i) => vr.forEach((v, j) => { (rows[row - 1 + i] = rows[row - 1 + i] || [])[col - 1 + j] = v; })),
        setFontWeight: () => ({}), setBackground: () => ({}), setNumberFormat: () => ({}),
      }),
    };
    // any other Sheet method used by the script is a harmless no-op
    return new Proxy(sheet, { get: (t, k: string) => (k in t ? t[k] : () => undefined) });
  };
  const ss = new Proxy(
    {
      getId: () => "test_spreadsheet",
      getSheetByName: (n: string) => (sheets.has(n) ? makeSheet(n) : null),
      insertSheet: (n: string) => makeSheet(n),
      getSheets: () => [...sheets.keys()].map(makeSheet),
    } as Record<string, unknown>,
    { get: (t, k: string) => (k in t ? t[k] : () => undefined) },
  );
  // the default registration tab exists, with the standard header row
  makeSheet("Sheet1").appendRow(["Timestamp", "Name", "Email", "Phone", "Profession", "Language", "Amount", "Status", "batch", "sessionDate", "Order ID", "Invoice Number", "FunnelsDone Status", "Whatsapp Clicked", "WhatsApp Sent (Welcome)", "1-Day Reminder Sent", "60-Min Reminder Sent", "30-Min Reminder Sent", "sessionTime", "preferredSlot"]);

  const sandbox: Record<string, unknown> = {
    console,
    process: { env: { NODE_ENV: "test" } },
    SpreadsheetApp: { getActiveSpreadsheet: () => ss, openById: () => ss, flush: () => {} },
    LockService: { getScriptLock: () => ({ waitLock: () => {}, tryLock: () => true, releaseLock: () => {} }) },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k: string) => (k in props ? props[k] : null),
        setProperty: (k: string, v: string) => { props[k] = v; },
        getProperties: () => ({ ...props }),
        deleteProperty: (k: string) => { delete props[k]; },
      }),
    },
    UrlFetchApp: {
      fetch: (url: string, opts: { payload?: string } = {}) => {
        let payload: unknown = opts.payload;
        try { payload = JSON.parse(String(opts.payload)); } catch { /* keep raw */ }
        fetches.push({ url, payload });
        const body = url.includes("api.razorpay.com/v1/orders") ? { id: "order_TEST123" } : {};
        return { getResponseCode: () => 200, getContentText: () => JSON.stringify(body) };
      },
    },
    MailApp: { sendEmail: (o: Record<string, unknown>) => { mails.push(o); } },
    GmailApp: { sendEmail: () => {} },
    CalendarApp: { getDefaultCalendar: () => ({ getEvents: () => [], createEvent: (...a: unknown[]) => { calendarInvites.push(a); return {}; } }) },
    ContentService: {
      MimeType: { JSON: "json", TEXT: "text" },
      createTextOutput: (s: string) => { const out = { getContent: () => s, setMimeType: () => out }; return out; },
    },
    HtmlService: { createHtmlOutput: (h: string) => ({ setTitle: () => ({ h }) }) },
    Logger: { log: () => {} },
    Session: { getScriptTimeZone: () => "Asia/Kolkata" },
    Utilities: {
      getUuid: () => crypto.randomUUID(),
      base64Encode: (s: string) => Buffer.from(String(s)).toString("base64"),
      formatDate: (d: Date) => new Date(d).toISOString(),
      sleep: () => {},
      newBlob: () => ({ getAs: () => ({ setName: () => ({}) }), setName: () => ({}) }),
      computeHmacSha256Signature: (v: string, k: string) => [...crypto.createHmac("sha256", k).update(v).digest()].map((b) => (b > 127 ? b - 256 : b)),
      computeDigest: (_a: unknown, v: string) => [...crypto.createHash("sha256").update(v).digest()].map((b) => (b > 127 ? b - 256 : b)),
      DigestAlgorithm: { SHA_256: "SHA_256", MD5: "MD5" },
      MacAlgorithm: { HMAC_SHA_256: "HMAC_SHA_256" },
      Charset: { UTF_8: "UTF_8" },
    },
  };
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { filename: "apps_script.gs" });

  const post = (body: Record<string, unknown>) => {
    const out = (sandbox.doPost as (e: unknown) => { getContent: () => string })({ postData: { contents: JSON.stringify(body) } });
    return JSON.parse(out.getContent());
  };
  const registrationRows = () => (sheets.get("Sheet1") || []).slice(1);
  const razorpayOrderCalls = () => fetches.filter((f) => f.url.includes("api.razorpay.com/v1/orders"));
  const invoiceCalls = () => fetches.filter((f) => /funnelsdone|leadconnector|invoice/i.test(f.url));
  const whatsappCampaignCalls = () => fetches.filter((f) => f.url.includes("aifunnels.app"));
  return { post, registrationRows, razorpayOrderCalls, invoiceCalls, whatsappCampaignCalls, mails, fetches, calendarInvites, sandbox };
}

const visionBoardRegistration = (extra: Record<string, unknown> = {}) => ({
  action: "register",
  name: "Coupon Tester",
  email: "coupon.tester@example.com",
  phone: "+919876543210",
  countryCode: "+91",
  amount: 99,
  hasPdfMaterial: "NO",
  toolkit: false,
  whatsappConsent: true,
  trackId: "ai_vision_board",
  course: "AI Vision Board 2027",
  userType: "AI Vision Board 2027",
  batch: "AI Vision Board 2027 (Live Online)",
  pageUrl: PAGE_URL,
  ...extra,
});

describe("AI Vision Board coupon — validateCoupon (Apply button)", () => {
  it("1. accepts AIANTONY and quotes ₹0", () => {
    const res = createSandbox().post({ action: "validateCoupon", trackId: "ai_vision_board", coupon: "AIANTONY" });
    expect(res).toMatchObject({ success: true, valid: true, code: "AIANTONY", amount: 0, message: "Coupon Applied Successfully! You are eligible to attend this webinar for FREE." });
  });

  it("2. is case-insensitive (aiantony, with spaces)", () => {
    const res = createSandbox().post({ action: "validateCoupon", trackId: "ai_vision_board", coupon: "  aiantony " });
    expect(res).toMatchObject({ success: true, valid: true, code: "AIANTONY", amount: 0 });
  });

  it("3. rejects an invalid code", () => {
    const res = createSandbox().post({ action: "validateCoupon", trackId: "ai_vision_board", coupon: "AIANTONY1" });
    expect(res).toMatchObject({ success: true, valid: false, message: "Invalid Coupon Code. Please try again." });
    expect(res.amount).toBeUndefined();
  });

  it("4. reports an empty code without validating it", () => {
    const res = createSandbox().post({ action: "validateCoupon", trackId: "ai_vision_board", coupon: "   " });
    expect(res).toMatchObject({ success: true, valid: false, message: "Please enter a coupon code." });
  });

  it("does not make other courses on this shared endpoint free", () => {
    const sb = createSandbox();
    expect(sb.post({ action: "validateCoupon", trackId: "ai_masterclass", coupon: "AIANTONY" }).valid).toBe(false);
    expect(sb.post({ action: "validateCoupon", coupon: "AIANTONY" }).valid).toBe(false);
  });
});

describe("AI Vision Board coupon — registration", () => {
  it("5. with AIANTONY: registers at ₹0, no Razorpay order, no invoice, confirmation sent", () => {
    const sb = createSandbox();
    const res = sb.post(visionBoardRegistration({ coupon: "aiantony" }));
    expect(res).toMatchObject({ success: true, free: true, amount: 0, coupon: "AIANTONY" });
    expect(res.orderId).toMatch(/^free_/);
    expect(res.keyId).toBeUndefined();

    expect(sb.razorpayOrderCalls()).toHaveLength(0);
    expect(sb.invoiceCalls()).toHaveLength(0);

    const rows = sb.registrationRows();
    expect(rows).toHaveLength(1);
    expect(rows[0][6]).toBe(0); // Amount
    expect(String(rows[0][7])).toBe("✅ FREE (COUPON AIANTONY)"); // Status
    expect(rows[0]).toContain(res.orderId);
    expect(rows[0]).toContain("SENT ✅");

    expect(sb.whatsappCampaignCalls()).toHaveLength(1);
    expect(sb.mails).toHaveLength(1);
    expect(sb.mails[0].to).toBe("coupon.tester@example.com");
    expect(String(sb.mails[0].htmlBody)).toContain("FREE");
    expect(String(sb.mails[0].htmlBody)).toContain("chat.whatsapp.com/C2D275o4Bkm0oyaccyR73J");
    expect(sb.mails[0].attachments).toBeUndefined(); // no invoice PDF
  });

  it("ignores a tampered amount / toolkit from the page: the server decides ₹0, seat only", () => {
    const sb = createSandbox();
    const res = sb.post(visionBoardRegistration({ coupon: "AIANTONY", amount: 499, hasPdfMaterial: "YES", toolkit: true }));
    expect(res).toMatchObject({ success: true, free: true, amount: 0 });
    expect(sb.razorpayOrderCalls()).toHaveLength(0);
    expect(sb.registrationRows()[0][6]).toBe(0);
  });

  it("with an invalid coupon: refused, nothing saved, nothing charged", () => {
    const sb = createSandbox();
    const res = sb.post(visionBoardRegistration({ coupon: "FREE100" }));
    expect(res).toMatchObject({ success: false, couponInvalid: true, error: "Invalid Coupon Code. Please try again." });
    expect(sb.razorpayOrderCalls()).toHaveLength(0);
    expect(sb.registrationRows()).toHaveLength(0);
    expect(sb.mails).toHaveLength(0);
  });

  it("a page asking for amount 0 without a coupon still pays the minimum ₹99", () => {
    const sb = createSandbox();
    const res = sb.post(visionBoardRegistration({ amount: 0 }));
    expect(res).toMatchObject({ success: true, orderId: "order_TEST123" });
    expect((sb.razorpayOrderCalls()[0].payload as { amount: number }).amount).toBe(9900);
  });

  it("6. without a coupon: unchanged paid flow (Razorpay order, ₹99 row INITIATED)", () => {
    const sb = createSandbox();
    const res = sb.post(visionBoardRegistration());
    expect(res).toMatchObject({ success: true, orderId: "order_TEST123", keyId: "rzp_test_coupon" });
    expect(res.free).toBeUndefined();
    expect(sb.razorpayOrderCalls()).toHaveLength(1);
    expect((sb.razorpayOrderCalls()[0].payload as { amount: number }).amount).toBe(9900);
    const rows = sb.registrationRows();
    expect(rows[0][6]).toBe(99);
    expect(rows[0][7]).toBe("INITIATED");
    expect(sb.mails).toHaveLength(0);
  });

  it("without a coupon, with the toolkit: unchanged ₹499 order", () => {
    const sb = createSandbox();
    sb.post(visionBoardRegistration({ amount: 499, hasPdfMaterial: "YES", toolkit: true }));
    expect((sb.razorpayOrderCalls()[0].payload as { amount: number }).amount).toBe(49900);
  });

  it("a free registration ID can't be pushed through payment_success without a Razorpay signature", () => {
    const sb = createSandbox();
    const free = sb.post(visionBoardRegistration({ coupon: "AIANTONY" }));
    const res = sb.post({ ...visionBoardRegistration(), action: "payment_success", paymentSuccess: true, orderId: free.orderId, paymentId: "pay_fake" });
    expect(res.success).toBe(false);
  });
});

describe("AI Vision Board coupon — same access as a paid seat, no duplicates", () => {
  it("sends the calendar invite a paid seat gets", () => {
    const sb = createSandbox();
    sb.post(visionBoardRegistration({ coupon: "AIANTONY" }));
    expect(sb.calendarInvites).toHaveLength(1);
    expect((sb.calendarInvites[0][3] as { guests: string }).guests).toBe("coupon.tester@example.com");
  });

  it("free coupon seats get the session reminders, like paid seats", () => {
    const sb = createSandbox();
    sb.post(visionBoardRegistration({ coupon: "AIANTONY" }));
    const sent: unknown[][] = [];
    sb.sandbox.getUpcomingWebinarTime = () => new Date(Date.now() + 10 * 3600 * 1000); // 10 h left -> 24 h reminder
    sb.sandbox.sendWhatsAppTemplate = (...a: unknown[]) => { sent.push(a); };
    (sb.sandbox.checkAndSendReminders as () => void)();
    expect(sent).toHaveLength(1);
    expect(sent[0][0]).toBe("919876543210");
    expect(sent[0][1]).toBe("webinar_24h_reminder");
  });

  it("the same email registering again gets the existing seat back, no second row or email", () => {
    const sb = createSandbox();
    const first = sb.post(visionBoardRegistration({ coupon: "AIANTONY" }));
    const again = sb.post(visionBoardRegistration({ coupon: "aiantony", phone: "+919000000001" }));
    expect(again).toMatchObject({ success: true, free: true, amount: 0, alreadyRegistered: true, orderId: first.orderId });
    expect(sb.registrationRows()).toHaveLength(1);
    expect(sb.mails).toHaveLength(1);
    expect(sb.whatsappCampaignCalls()).toHaveLength(1);
  });

  it("the same phone with another email is also a duplicate", () => {
    const sb = createSandbox();
    sb.post(visionBoardRegistration({ coupon: "AIANTONY" }));
    const again = sb.post(visionBoardRegistration({ coupon: "AIANTONY", email: "other@example.com" }));
    expect(again.alreadyRegistered).toBe(true);
    expect(sb.registrationRows()).toHaveLength(1);
  });

  it("someone who already paid for this course is not registered a second time", () => {
    const sb = createSandbox();
    sb.post(visionBoardRegistration()); // INITIATED row
    const sheet1 = (sb.sandbox.SpreadsheetApp as { getActiveSpreadsheet: () => { getSheetByName: (n: string) => { getRange: (r: number, c: number) => { setValue: (v: unknown) => void } } } }).getActiveSpreadsheet().getSheetByName("Sheet1");
    sheet1.getRange(2, 8).setValue("✅ PAID");
    const res = sb.post(visionBoardRegistration({ coupon: "AIANTONY" }));
    expect(res.alreadyRegistered).toBe(true);
    expect(sb.registrationRows()).toHaveLength(1);
  });

  it("an unpaid (INITIATED) attempt does not block a free registration", () => {
    const sb = createSandbox();
    sb.post(visionBoardRegistration());
    const res = sb.post(visionBoardRegistration({ coupon: "AIANTONY" }));
    expect(res.alreadyRegistered).toBeUndefined();
    expect(res.orderId).toMatch(/^free_/);
    expect(sb.registrationRows()).toHaveLength(2);
  });

  it("a different person registers normally", () => {
    const sb = createSandbox();
    sb.post(visionBoardRegistration({ coupon: "AIANTONY" }));
    const res = sb.post(visionBoardRegistration({ coupon: "AIANTONY", email: "second@example.com", phone: "+919111111111" }));
    expect(res.alreadyRegistered).toBeUndefined();
    expect(sb.registrationRows()).toHaveLength(2);
  });
});
