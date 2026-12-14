/**
 * Payment → Google Sheets reconciliation tests.
 *
 * Loads the REAL Apps Script sources (ai_filmmaking/apps_script.gs + its ReconcilerAdapter.gs +
 * _shared/RazorpayReconciler.gs) into a vm sandbox with an in-memory spreadsheet and a fake
 * Razorpay API, then exercises successful, failed, authorized (pending), duplicate, missing-row
 * and forged transactions.
 */
import { describe, it, expect, beforeEach } from "vitest";
import fs from "fs";
import path from "path";
import vm from "vm";
import crypto from "crypto";
import { assertAppsScriptAccepted, forwardWebhookToAppsScript } from "../../backend/webhook_proxy/razorpay_webhook_proxy.js";

const ROOT = path.resolve(__dirname, "../..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");

const KEY_SECRET = "test_secret_inr_123";
const KEY_ID = "rzp_live_FakeKey123";
const NOW = Math.floor(Date.now() / 1000);

type Row = unknown[];
type Payment = {
  id: string;
  order_id: string | null;
  status: "captured" | "failed" | "authorized" | "created" | "refunded";
  amount: number;
  currency: string;
  email: string;
  contact: string;
  notes: Record<string, string>;
  created_at: number;
};

// --------------------------------------------------------------------------
// Minimal Apps Script runtime
// --------------------------------------------------------------------------
function createRuntime(initialSheets: Record<string, Row[]>, payments: Payment[], orders: Record<string, any> = {}) {
  const sheets: Record<string, Row[]> = JSON.parse(JSON.stringify(initialSheets));
  const props: Record<string, string> = {
    APP_ENVIRONMENT: "production",
    RAZORPAY_KEY_ID: KEY_ID,
    RAZORPAY_KEY_SECRET: KEY_SECRET,
  };
  const mails: any[] = [];
  const fetchLog: string[] = [];

  const makeSheet = (name: string): any => ({
    getName: () => name,
    getParent: () => spreadsheet,
    getLastRow: () => sheets[name].length,
    getLastColumn: () => sheets[name].reduce((m, r) => Math.max(m, r.length), 0),
    setFrozenRows: () => {},
    appendRow: (row: Row) => { sheets[name].push([...row]); },
    getDataRange: () => ({
      getValues: () => {
        const w = sheets[name].reduce((m, r) => Math.max(m, r.length), 0);
        return sheets[name].map((r) => Array.from({ length: w }, (_, i) => (r[i] === undefined ? "" : r[i])));
      },
    }),
    getRange: (row: number, col: number, numRows = 1, numCols = 1) => ({
      setValue: (v: unknown) => {
        while (sheets[name].length < row) sheets[name].push([]);
        sheets[name][row - 1][col - 1] = v;
      },
      getValue: () => (sheets[name][row - 1] || [])[col - 1] ?? "",
      getValues: () => Array.from({ length: numRows }, (_, r) =>
        Array.from({ length: numCols }, (_, c) => (sheets[name][row - 1 + r] || [])[col - 1 + c] ?? "")),
      setValues: (vals: unknown[][]) => vals.forEach((rv, r) => rv.forEach((v, c) => {
        sheets[name][row - 1 + r][col - 1 + c] = v;
      })),
    }),
  });

  const spreadsheet: any = {
    getId: () => "sheet_under_test",
    getSheetByName: (n: string) => (sheets[n] ? makeSheet(n) : null),
    getSheets: () => Object.keys(sheets).map(makeSheet),
    insertSheet: (n: string) => { sheets[n] = sheets[n] || []; return makeSheet(n); },
  };

  const respond = (code: number, body: unknown) => ({
    getResponseCode: () => code,
    getContentText: () => JSON.stringify(body),
  });

  const lock = { tryLock: () => true, waitLock: () => {}, releaseLock: () => {} };

  const sandbox: Record<string, any> = {
    console,
    Logger: { log: () => {} },
    SpreadsheetApp: { getActiveSpreadsheet: () => spreadsheet, flush: () => {}, openById: () => spreadsheet },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k: string) => (k in props ? props[k] : null),
        setProperty: (k: string, v: string) => { props[k] = String(v); },
        deleteProperty: (k: string) => { delete props[k]; },
      }),
    },
    LockService: { getScriptLock: () => lock, getDocumentLock: () => lock },
    Utilities: {
      base64Encode: (s: string) => Buffer.from(s).toString("base64"),
      sleep: () => {},
      getUuid: () => crypto.randomUUID(),
      formatDate: () => "08 Dec 2026",
      computeHmacSha256Signature: (msg: string, key: string) =>
        Array.from(crypto.createHmac("sha256", key).update(msg).digest()).map((b) => (b > 127 ? b - 256 : b)),
    },
    UrlFetchApp: {
      fetch: (url: string, opts: any) => {
        fetchLog.push(url);
        const auth = String(opts?.headers?.Authorization || "");
        if (auth !== "Basic " + Buffer.from(KEY_ID + ":" + KEY_SECRET).toString("base64")) {
          return respond(401, { error: { description: "bad credentials" } });
        }
        const u = new URL(url);
        const p = u.pathname.replace(/^\/v1\//, "");
        if (p === "payments") {
          const from = Number(u.searchParams.get("from"));
          const to = Number(u.searchParams.get("to"));
          const skip = Number(u.searchParams.get("skip") || 0);
          const items = payments.filter((x) => x.created_at >= from && x.created_at <= to).slice(skip, skip + 100);
          return respond(200, { entity: "collection", count: items.length, items });
        }
        if (p.startsWith("payments/")) {
          const pay = payments.find((x) => x.id === decodeURIComponent(p.slice(9)));
          return pay ? respond(200, pay) : respond(400, { error: { description: "not found" } });
        }
        if (p.startsWith("orders/")) {
          const o = orders[decodeURIComponent(p.slice(7))];
          return o ? respond(200, o) : respond(400, { error: { description: "not found" } });
        }
        return respond(404, {});
      },
    },
    MailApp: { sendEmail: (m: any) => mails.push(m) },
    Session: { getEffectiveUser: () => ({ getEmail: () => "owner@example.test" }) },
    ContentService: {
      MimeType: { JSON: "json" },
      createTextOutput: (s: string) => ({ setMimeType() { return this; }, getContent: () => s }),
    },
    ScriptApp: { getProjectTriggers: () => [], newTrigger: () => ({ timeBased: () => ({ everyMinutes: () => ({ create: () => {} }) }) }) },
  };

  const ctx = vm.createContext(sandbox);
  vm.runInContext(read("backend/apps_script/ai_filmmaking/apps_script.gs"), ctx);
  vm.runInContext(read("backend/apps_script/ai_filmmaking/ReconcilerAdapter.gs"), ctx);
  vm.runInContext(read("backend/apps_script/_shared/RazorpayReconciler.gs"), ctx);

  // Notifications are external services; count them instead of calling them.
  const notified: string[] = [];
  vm.runInContext(`
    sendMasterclassEmail = function (email, name, d, t, amt, payId) { __notified.push(payId); return { invoiceNumber: "INV-" + payId }; };
    triggerWhatsAppCampaign = function () {};
  `, Object.assign(ctx, { __notified: notified }));

  return { ctx, sheets, props, mails, notified, fetchLog };
}

// Registrations tab ("AI-Filmmaking", SHEET_NAME_REG) layout used by the ai_filmmaking script (getRegSheetLayout): H status, K order, L payment.
const REG = "AI-Filmmaking";
const HEADER = ["Timestamp", "Name", "Email", "Phone", "Profession", "Language", "Amount", "Status", "batch",
  "sessionDate", "Order ID", "Payment ID", "Email Status", "WA", "R24", "R2", "R15", "Page URL", "sessionTime", "slot"];
const initiatedRow = (name: string, email: string, phone: string, orderId: string, amount = 99): Row => {
  const r: Row = new Array(20).fill("");
  r[0] = "2026-12-08"; r[1] = name; r[2] = email; r[3] = "'" + phone; r[6] = amount;
  r[7] = "INITIATED"; r[10] = orderId; r[12] = "WAITING";
  return r;
};
const pay = (id: string, orderId: string | null, status: Payment["status"], amountInr: number, extra: Partial<Payment> = {}): Payment => ({
  id, order_id: orderId, status, amount: amountInr * 100, currency: "INR",
  email: `${id}@example.test`, contact: "+919800000000",
  notes: { product_key: "ai_filmmaking" }, created_at: NOW - 3600, ...extra,
});
const sign = (orderId: string, payId: string) => crypto.createHmac("sha256", KEY_SECRET).update(`${orderId}|${payId}`).digest("hex");
const rowsFor = (sheets: Record<string, Row[]>, key: string) =>
  sheets[REG].filter((r) => r.includes(key));
const post = (ctx: any, body: unknown) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(body) } }).getContent());

// --------------------------------------------------------------------------
describe("RazorpayReconciler on the real ai_filmmaking script", () => {
  let rt: ReturnType<typeof createRuntime>;

  beforeEach(() => {
    rt = createRuntime(
      {
        [REG]: [
          HEADER,
          initiatedRow("Asha Paid", "asha@example.test", "9811111111", "order_PAID1"),
          initiatedRow("Bala Failed", "bala@example.test", "9822222222", "order_FAIL1"),
          initiatedRow("Chitra Pending", "chitra@example.test", "9833333333", "order_AUTH1"),
        ],
        Logs: [["Timestamp", "Event", "Details"]],
      },
      [
        pay("pay_PAID1", "order_PAID1", "captured", 99, { email: "asha@example.test" }),
        pay("pay_FAIL1", "order_FAIL1", "failed", 99),
        pay("pay_AUTH1", "order_AUTH1", "authorized", 99),
        pay("pay_MISSING1", "order_MISSING1", "captured", 499, { email: "dev@example.test", contact: "+919844444444" }),
        pay("pay_OTHER1", "order_OTHER1", "captured", 117, { notes: { product_key: "ai_masterclass" } }),
        pay("pay_FRESH1", "order_FRESH1", "captured", 99, { created_at: NOW - 30 }),
      ],
    );
  });

  it("successful payment: INITIATED row becomes ✅ PAID with the Razorpay payment ID", () => {
    const summary = rt.ctx.reconcileRazorpayPayments();
    const row = rowsFor(rt.sheets, "order_PAID1");
    expect(row).toHaveLength(1);
    expect(row[0][7]).toBe("✅ PAID");
    expect(row[0][11]).toBe("pay_PAID1");
    expect(summary.markedPaid).toBeGreaterThanOrEqual(1);
  });

  it("failed payment: row stays INITIATED and is never marked paid", () => {
    rt.ctx.reconcileRazorpayPayments();
    const row = rowsFor(rt.sheets, "order_FAIL1")[0];
    expect(row[7]).toBe("INITIATED");
    expect(row).not.toContain("pay_FAIL1");
  });

  it("pending (authorized, not captured) payment: stays INITIATED, flagged once for review", () => {
    rt.ctx.reconcileRazorpayPayments();
    rt.ctx.reconcileRazorpayPayments();
    expect(rowsFor(rt.sheets, "order_AUTH1")[0][7]).toBe("INITIATED");
    const notes = rt.sheets.Payment_Reconciliation.filter((r) => r[1] === "AUTHORIZED_NOT_CAPTURED");
    expect(notes).toHaveLength(1);
  });

  it("paid customer missing from the sheet is recreated and marked paid", () => {
    rt.ctx.reconcileRazorpayPayments();
    const row = rowsFor(rt.sheets, "order_MISSING1");
    expect(row).toHaveLength(1);
    expect(row[0][7]).toBe("✅ PAID");
    expect(row[0][11]).toBe("pay_MISSING1");
    expect(row[0][2]).toBe("dev@example.test");
    expect(row[0][6]).toBe(499);
    expect(rt.sheets.Payment_Reconciliation.some((r) => r[1] === "ROW_CREATED" && r[2] === "pay_MISSING1")).toBe(true);
  });

  it("payments for other products are ignored (strict sheet isolation)", () => {
    rt.ctx.reconcileRazorpayPayments();
    expect(rowsFor(rt.sheets, "order_OTHER1")).toHaveLength(0);
  });

  it("very recent payments are left to the live checkout flow (no race)", () => {
    rt.ctx.reconcileRazorpayPayments();
    expect(rowsFor(rt.sheets, "order_FRESH1")).toHaveLength(0);
  });

  it("running repeatedly creates no duplicate rows and sends each confirmation once", () => {
    rt.ctx.reconcileRazorpayPayments();
    const rowCount = rt.sheets[REG].length;
    const logCount = rt.sheets.Payment_Reconciliation.length;
    rt.ctx.reconcileRazorpayPayments();
    rt.ctx.reconcileRazorpayPayments();
    expect(rt.sheets[REG].length).toBe(rowCount);
    expect(rt.sheets.Payment_Reconciliation.length).toBe(logCount);
    expect(rt.notified.filter((p) => p === "pay_PAID1")).toHaveLength(1);
    expect(rt.notified.filter((p) => p === "pay_MISSING1")).toHaveLength(1);
  });

  it("browser callback with a valid signature marks paid; a repeat call is de-duplicated", () => {
    const body = {
      paymentSuccess: true, razorpay_order_id: "order_PAID1", razorpay_payment_id: "pay_PAID1",
      razorpay_signature: sign("order_PAID1", "pay_PAID1"), email: "asha@example.test",
    };
    expect(post(rt.ctx, body).success).toBe(true);
    const again = post(rt.ctx, body);
    expect(again.alreadyProcessed).toBe(true);
    expect(rowsFor(rt.sheets, "pay_PAID1")).toHaveLength(1);
    expect(rt.notified.filter((p) => p === "pay_PAID1")).toHaveLength(1);
    // the scheduled run afterwards does nothing more for it
    rt.ctx.reconcileRazorpayPayments();
    expect(rt.notified.filter((p) => p === "pay_PAID1")).toHaveLength(1);
  });

  it("forged payment_success without a signature is rejected (used to be marked ✅ PAID)", () => {
    const res = post(rt.ctx, { paymentSuccess: true, razorpay_order_id: "order_FAIL1", razorpay_payment_id: "pay_FAKE999", email: "bala@example.test" });
    expect(res.success).toBe(false);
    expect(rowsFor(rt.sheets, "order_FAIL1")[0][7]).toBe("INITIATED");
  });

  it("validly signed callback for a payment Razorpay reports as failed is rejected", () => {
    const res = post(rt.ctx, {
      paymentSuccess: true, razorpay_order_id: "order_FAIL1", razorpay_payment_id: "pay_FAIL1",
      razorpay_signature: sign("order_FAIL1", "pay_FAIL1"),
    });
    expect(res.success).toBe(false);
    expect(String(res.error)).toContain("PAYMENT_NOT_CAPTURED");
    expect(rowsFor(rt.sheets, "order_FAIL1")[0][7]).toBe("INITIATED");
  });

  it("unsigned webhook-shaped POST cannot mark a failed payment paid", () => {
    const res = post(rt.ctx, {
      event: "payment.captured",
      payload: { payment: { entity: { id: "pay_FAIL1", order_id: "order_FAIL1", notes: { product_key: "ai_filmmaking" } } } },
    });
    expect(res.success).toBe(false);
    expect(rowsFor(rt.sheets, "order_FAIL1")[0][7]).toBe("INITIATED");
  });

  it("Logs-tab recovery no longer turns a logged 'payment_success' into a ✅ PAID row", () => {
    rt.sheets.Logs.push([new Date(), "RAW_WEBHOOK", JSON.stringify({
      paymentSuccess: true, razorpay_payment_id: "pay_FORGED1", razorpay_order_id: "order_FORGED1",
      name: "Mallory", email: "mallory@example.test", phone: "+919855555555", amount: 99,
    })]);
    rt.ctx.recoverAllFromLogsAndLeads();
    const paidRows = rt.sheets[REG].filter((r) => String(r[7]).includes("PAID"));
    expect(paidRows).toHaveLength(0);
  });

  it("the existing 5-minute trigger (reconcileAiFilmmakingRows) only promotes captured payments", () => {
    // a row that already holds a FAILED payment's ID must not be promoted
    rt.sheets[REG][2][11] = "pay_FAIL1";
    rt.ctx.reconcileAiFilmmakingRows();
    expect(rowsFor(rt.sheets, "order_FAIL1")[0][7]).toBe("INITIATED");
    expect(rowsFor(rt.sheets, "order_PAID1")[0][7]).toBe("✅ PAID");
  });
});

// --------------------------------------------------------------------------
describe("RazorpayReconciler safety rules (generic adapter)", () => {
  function genericRuntime(adapterOverrides: string, rows: Row[], payments: Payment[]) {
    const rt = createRuntime({ [REG]: [HEADER, ...rows], Logs: [["Timestamp", "Event", "Details"]] }, payments);
    vm.runInContext(`
      RECON_ADAPTER = {
        productKey: "ai_filmmaking",
        noteKeys: ["product_key"],
        getSheets: function (ss) { return [ss.getSheetByName("${REG}")]; },
        getColumns: function () { return { name: 1, email: 2, phone: 3, amount: 6, status: 7, orderId: 10, paymentId: 11 }; },
        createRow: function (ss, info) { RECON_appendRow_(ss.getSheetByName("${REG}"), this.getColumns(), info, {}); },
        ${adapterOverrides}
      };
    `, rt.ctx);
    return rt;
  }

  it("if the product flow fails, a captured payment is still recorded (MARKED_PAID_DIRECT)", () => {
    const rt = genericRuntime(`process: function () { throw new Error("FunnelsDone invoice API timeout"); }`,
      [initiatedRow("Asha", "asha@example.test", "9811111111", "order_PAID1")],
      [pay("pay_PAID1", "order_PAID1", "captured", 99)]);
    rt.ctx.reconcileRazorpayPayments();
    const row = rowsFor(rt.sheets, "order_PAID1")[0];
    expect(row[7]).toBe("✅ PAID");
    expect(row[11]).toBe("pay_PAID1");
    const log = rt.sheets.Payment_Reconciliation.find((r) => r[1] === "MARKED_PAID_DIRECT");
    expect(String(log?.[8])).toContain("FunnelsDone invoice API timeout");
  });

  it("amount mismatch is NOT auto-marked; it is logged once and the owner alerted", () => {
    const rt = genericRuntime(`process: function () { return { success: false, error: "AMOUNT_MISMATCH" }; }`,
      [initiatedRow("Asha", "asha@example.test", "9811111111", "order_PAID1", 499)],
      [pay("pay_PAID1", "order_PAID1", "captured", 99)]);
    rt.ctx.reconcileRazorpayPayments();
    rt.ctx.reconcileRazorpayPayments();
    expect(rowsFor(rt.sheets, "order_PAID1")[0][7]).toBe("INITIATED");
    expect(rt.sheets.Payment_Reconciliation.filter((r) => r[1] === "AMOUNT_MISMATCH_REVIEW")).toHaveLength(1);
    expect(rt.mails).toHaveLength(1);
  });

  it("errors are logged, retried every run, and alert the owner after 3 failed attempts", () => {
    const rt = genericRuntime(`process: function () {}`, [], [pay("pay_NEW1", "order_NEW1", "captured", 99)]);
    vm.runInContext(`RECON_ADAPTER.createRow = function () { throw new Error("Sheet is protected"); };`, rt.ctx);
    for (let i = 0; i < 4; i++) rt.ctx.reconcileRazorpayPayments();
    const errors = rt.sheets.Payment_Reconciliation.filter((r) => r[1] === "ERROR_WILL_RETRY");
    expect(errors).toHaveLength(4);
    expect(rt.mails).toHaveLength(1);
    expect(String(rt.mails[0].body)).toContain("pay_NEW1");
    // once the problem is fixed the next run records the payment
    vm.runInContext(`RECON_ADAPTER.createRow = function (ss, info) { RECON_appendRow_(ss.getSheetByName("${REG}"), this.getColumns(), info, {}); };`, rt.ctx);
    rt.ctx.reconcileRazorpayPayments();
    expect(rowsFor(rt.sheets, "order_NEW1")[0][7]).toBe("✅ PAID");
    expect(rt.props["RECON_TRY_pay_NEW1"]).toBeUndefined();
  });

  it("a second captured payment for an already-paid order is flagged, not overwritten", () => {
    const paidRow = initiatedRow("Asha", "asha@example.test", "9811111111", "order_PAID1");
    paidRow[7] = "✅ PAID"; paidRow[11] = "pay_FIRST";
    const rt = genericRuntime(`process: function () {}`, [paidRow],
      [pay("pay_FIRST", "order_PAID1", "captured", 99), pay("pay_SECOND", "order_PAID1", "captured", 99, { created_at: NOW - 1800 })]);
    rt.ctx.reconcileRazorpayPayments();
    expect(rowsFor(rt.sheets, "order_PAID1")[0][11]).toBe("pay_FIRST");
    expect(rt.sheets.Payment_Reconciliation.some((r) => r[1] === "DUPLICATE_PAYMENT_FOR_ORDER" && r[2] === "pay_SECOND")).toBe(true);
  });
});

// --------------------------------------------------------------------------
describe("Webhook proxy no longer treats an Apps Script rejection as delivered", () => {
  const res = (status: number, body: string) => ({ status, text: async () => body });

  it("accepts success / ignored / alreadyProcessed replies", async () => {
    await expect(assertAppsScriptAccepted(res(200, '{"success":true}'))).resolves.toBeTruthy();
    await expect(assertAppsScriptAccepted(res(200, '{"success":false,"ignored":true}'))).resolves.toBeTruthy();
    await expect(assertAppsScriptAccepted(res(200, '{"success":true,"alreadyProcessed":true}'))).resolves.toBeTruthy();
  });

  it("rejects HTTP 200 + success:false (e.g. ORDER_NOT_FOUND, lock timeout)", async () => {
    await expect(assertAppsScriptAccepted(res(200, '{"success":false,"error":"ORDER_NOT_FOUND"}')))
      .rejects.toThrow(/APPS_SCRIPT_REJECTED: ORDER_NOT_FOUND/);
  });

  it("rejects Google HTML error pages and non-2xx", async () => {
    await expect(assertAppsScriptAccepted(res(200, "<html>Sign in</html>"))).rejects.toThrow(/NON_JSON/);
    await expect(assertAppsScriptAccepted(res(500, "{}"))).rejects.toThrow(/HTTP_500/);
  });

  it("forwardWebhookToAppsScript throws on rejection so the server queues it and returns 503", async () => {
    const fetchImpl = async () => res(200, '{"success":false,"error":"Could not acquire lock"}');
    await expect(forwardWebhookToAppsScript({ forwardPayload: { a: 1 }, targetUrl: "https://script.example/exec", fetchImpl } as any))
      .rejects.toThrow(/Could not acquire lock/);
  });
});
