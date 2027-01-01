/**
 * AI SECRETS REVEALED MASTERCLASS — CENTRAL AUTOMATION SYSTEM
 * Technical logs go to "Logs"
 * Unique Registration Tabs:
 *   1. "ai-business"             <- /ai-business & AI for Business
 *   2. "ai_working_professional" <- /working-professionals & AI for Working Professionals
 *   3. "ai_student"              <- /ai-student & AI for Students
 *   4. "ai_teacher"              <- /ai_teacher & AI for Teachers
 *   5. "ai_agent"                <- /ai-agent & Build Your First AI Agent
 *   6. "AI-CYBERSECURITY"        <- /ai-cybersecurity & AI Cyber Security
 *   7. "Register-Form"           <- /register_form & Unified Registration Form
 *   8. "Vision Board 2027"       <- /ai_vision_board & AI Vision Board 2027
 */

const SHEET_NAME_REG = "ai-business";
const SHEET_NAME_AI_STUDENT = "ai_student";
const SHEET_NAME_AI_WORKING_PROF = "ai_working_professional";
const SHEET_NAME_AI_TEACHER = "ai_teacher";
const SHEET_NAME_AI_AGENT = "ai_agent";
const SHEET_NAME_AI_CYBERSECURITY = "AI-CYBERSECURITY";
const SHEET_NAME_VISION_BOARD = "Vision Board 2027";
const SHEET_NAME_REGISTER_FORM = "Register-Form";
const SHEET_NAME_LOGS = "Logs";
const LOG_TABS_BY_SHEET = {
  "ai-business": "Logs_ai_business",
  "ai_working_professional": "Logs_ai_working_professional",
  "ai_student": "Logs_ai_student",
  "ai_teacher": "Logs_ai_teacher",
  "ai_agent": "Logs_ai_agent",
  "AI-CYBERSECURITY": "Logs_ai_cybersecurity",
  "Register-Form": "Logs_register_form",
  "Vision Board 2027": "Logs_vision_board_2027"
};
const SHEET_NAME_LANDING_LEADS = "Landing_Leads";
const REG_SHEET_DEFAULT_HEADERS = [
  "Column1", "Name", "Email", "Phone", "Profession", "Preferred Language",
  "Amount", "Status", "batch", "sessionDate", "Order ID", "Invoice Number",
  "FunnelsDone Status", "Whatsapp Clicked", "WhatsApp Sent (Welcome)",
  "1-Day Reminder Sent", "60-Min Reminder Sent", "30-Min Reminder Sent",
  "sessionTime", "preferredSlot"
];
const LANDING_LEAD_HEADERS = ["Timestamp", "Lead ID", "Full Name", "Phone", "Email", "Page URL", "UTM Source", "UTM Medium", "UTM Campaign", "GCLID", "FBCLID", "User Agent"];
const EXPECTED_PRODUCT_KEY = "ai_masterclass";
const CHATGPT_HACKS_DOWNLOAD_URL = "https://drive.google.com/uc?export=download&id=1Zu6GYAaZ-x5gb8xjyb3LwCW8q2oiBfCj";

function getScriptSecret(key) {
  const props = PropertiesService.getScriptProperties();
  const val = props ? props.getProperty(key) : "";
  if (!val || !String(val).trim()) {
    throw new Error("Missing required Script Property: " + key);
  }
  return String(val).trim();
}

function getOptionalScriptSecret(key) {
  try {
    const props = PropertiesService.getScriptProperties();
    return props ? String(props.getProperty(key) || "").trim() : "";
  } catch (e) {
    return "";
  }
}

function getAppEnvironment() {
  const isNodeTestEnv = (typeof process !== "undefined" && Boolean(process.env) && process.env.NODE_ENV === "test");
  const envVal = String(getOptionalScriptSecret("APP_ENVIRONMENT") || getOptionalScriptSecret("ENVIRONMENT") || getOptionalScriptSecret("APP_ENV") || "").trim().toLowerCase();
  if (envVal) {
    if (["production", "staging", "local_test", "development"].includes(envVal)) {
      return envVal;
    }
    throw new Error("INVALID_ENVIRONMENT: Unknown environment '" + envVal + "'. Allowed: production, staging, local_test, development.");
  }
  if (isNodeTestEnv) {
    return "local_test";
  }
  // Deployed production fallback (prevents MISSING_ENVIRONMENT runtime failure)
  return "production";
}

function isAuthorizedLiveTest(email, amount) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  const numAmount = Number(amount) || 0;
  return (cleanEmail === "ambroseselva001@gmail.com" || cleanEmail === "techtycoondigitalsolutions@gmail.com" || cleanEmail === "techtycoondigitors@gmail.com") && numAmount === 1;
}

function getRazorpayKeyId(isIntl) {
  const env = getAppEnvironment();
  const secretKeyName = isIntl ? "RAZORPAY_KEY_ID_INTL" : "RAZORPAY_KEY_ID";
  const configuredKey = getOptionalScriptSecret(secretKeyName);
  if (env === "staging") {
    if (configuredKey && configuredKey.startsWith("rzp_live_")) {
      throw new Error("LIVE_CREDENTIALS_IN_STAGING: Live Razorpay credentials cannot be used in staging environment.");
    }
    return configuredKey || (isIntl ? "rzp_test_intl_staging_dummy" : "rzp_test_staging_dummy");
  }
  if (env === "production") {
    if (configuredKey && configuredKey.startsWith("rzp_test_")) {
      throw new Error("TEST_CREDENTIALS_IN_PRODUCTION: Test Razorpay credentials cannot be used in production environment.");
    }
    return configuredKey || (isIntl ? "rzp_live_gfoS1OjC8tvWjP" : "rzp_live_T2CbVONQc6qrqj");
  }
  return configuredKey || (isIntl ? "rzp_test_intl_local" : "rzp_test_local");
}

function getRazorpayKeyIdIntl() {
  return getRazorpayKeyId(true);
}

function getFunnelsDoneLocationId() {
  const env = getAppEnvironment();
  const configuredLocation = getOptionalScriptSecret("FUNNELSDONE_LOCATION_ID");
  if (env === "staging") {
    if (configuredLocation === "uUUUKRH7EP2A0oJBv4Zb") {
      throw new Error("PRODUCTION_LOCATION_IN_STAGING: Production FunnelsDone location ID cannot be used in staging environment.");
    }
    return configuredLocation || "staging_location_mock";
  }
  return configuredLocation || "uUUUKRH7EP2A0oJBv4Zb";
}

function getWhatsAppPhoneNumberId() {
  const env = getAppEnvironment();
  if (env === "staging") {
    return getOptionalScriptSecret("WHATSAPP_PHONE_NUMBER_ID") || "staging_phone_mock";
  }
  return getScriptSecret("WHATSAPP_PHONE_NUMBER_ID");
}

const KNOWN_PRODUCTION_SPREADSHEET_IDS = [
  "1PC9ZYxd4O7ofuDwcN5AhPHTvW6RYO7V2LgQqrbPTQ5I",
  "1XyFhw6cTJAOE2XT7Ra8lmL0rcvq2meCT9LlGuzOF0nk",
  "1JA3FZf8xkpZ8GjuYiETXz9R0ivfW80-rf3PZIzQum9g",
  "1LP37n3zb1d0UkXjddQBCKqmSU0j5-HvPSI-Rda36E3s",
  "1RpwPPMH6nf8CsIAfITF1gNc5gBNhq7CJ0zckotAgq4I"
];

function getSpreadsheetId() {
  const env = getAppEnvironment();
  const configuredId = getOptionalScriptSecret("SPREADSHEET_ID");
  if (env === "staging") {
    if (configuredId && KNOWN_PRODUCTION_SPREADSHEET_IDS.indexOf(configuredId) !== -1) {
      throw new Error("PRODUCTION_SPREADSHEET_IN_STAGING: Production spreadsheet ID cannot be configured in staging.");
    }
    return configuredId || "staging_spreadsheet_id_dummy";
  }
  return configuredId || "";
}

function assertSpreadsheetIsolation(ss) {
  if (!ss) return;
  const env = getAppEnvironment();
  if (env === "staging") {
    let sheetId = "";
    try {
      sheetId = ss.getId ? ss.getId() : "";
    } catch (e) {}
    if (sheetId && KNOWN_PRODUCTION_SPREADSHEET_IDS.indexOf(sheetId) !== -1) {
      const errMsg = "PRODUCTION_SPREADSHEET_IN_STAGING: Staging environment cannot write to production spreadsheet ID " + sheetId;
      if (typeof writeToLogs === "function") {
        writeToLogs("SECURITY_REJECT", errMsg);
      }
      throw new Error(errMsg);
    }
  }
}

function isMockInvoiceAdapterEnabled() {
  const env = getAppEnvironment();
  const explicit = getOptionalScriptSecret("MOCK_INVOICE_ADAPTER");
  if (explicit === "true") return true;
  if (explicit === "false") {
    if (env === "staging") {
      throw new Error("MOCK_INVOICE_REQUIRED_IN_STAGING: Mock invoice adapter cannot be disabled in staging.");
    }
    return false;
  }
  return env === "staging" || env === "local_test";
}

function isNotificationSuppressed() {
  const env = getAppEnvironment();
  const explicit = getOptionalScriptSecret("SUPPRESS_NOTIFICATIONS");
  if (explicit === "true") return true;
  if (explicit === "false") {
    if (env === "staging") {
      throw new Error("NOTIFICATION_UNSUPPRESSED_IN_STAGING: Outbound notifications cannot be unsuppressed in staging.");
    }
    return false;
  }
  return env === "staging" || env === "local_test";
}

function validatePaymentEnvironment(paymentEntity) {
  const env = getAppEnvironment();
  const notes = (paymentEntity && paymentEntity.notes) || {};
  const paymentId = String((paymentEntity && paymentEntity.id) || "").trim();
  const keyId = getRazorpayKeyId(false);

  const isTestPayment = (
    notes.test_mode === "true" ||
    notes.test_mode === true ||
    notes.environment === "test" ||
    notes.environment === "staging" ||
    paymentId.startsWith("pay_test_") ||
    keyId.startsWith("rzp_test_")
  );

  const isExplicitLive = (
    notes.test_mode === "false" ||
    notes.environment === "live" ||
    notes.environment === "production" ||
    keyId.startsWith("rzp_live_") ||
    (!isTestPayment && paymentId.startsWith("pay_"))
  );

  if (env === "staging") {
    if (isExplicitLive && !isTestPayment) {
      const errMsg = "LIVE_PAYMENT_IN_STAGING: Live payment " + paymentId + " cannot be processed in staging environment.";
      if (typeof writeToLogs === "function") writeToLogs("SECURITY_REJECT", errMsg);
      throw new Error(errMsg);
    }
  } else if (env === "production") {
    if (isTestPayment) {
      const errMsg = "TEST_PAYMENT_IN_PRODUCTION: Test mode payment " + paymentId + " cannot be processed in production environment.";
      if (typeof writeToLogs === "function") writeToLogs("SECURITY_REJECT", errMsg);
      throw new Error(errMsg);
    }
  }
}

// Deprecated static constants removed for staging isolation: dynamic getters implemented
const RAZORPAY_KEY_ID = null;
const RAZORPAY_KEY_ID_INTL = null;

const WHATSAPP_CONFIG = {
  get ACCESS_TOKEN() { return getScriptSecret("WHATSAPP_ACCESS_TOKEN"); },
  get PHONE_NUMBER_ID() { return getWhatsAppPhoneNumberId(); },
  PHONE_NUMBER: "917010340494", 
  SUPPORT_PHONE: "916379209689",
  WA_GROUP_LINK: "https://chat.whatsapp.com/EIxqrADitiiI9qkCGrBy4r", // AI for Business (Default)
  WA_COMMUNITY_LINK: "https://chat.whatsapp.com/EIxqrADitiiI9qkCGrBy4r", // AI for Business
  WA_GROUP_LINK_BUSINESS: "https://chat.whatsapp.com/EIxqrADitiiI9qkCGrBy4r", // 1. AI-Business
  WA_GROUP_LINK_PROFESSIONALS: "https://chat.whatsapp.com/CWsR7KiGTxfKWB54Vb2K3N", // 2. AI Working Professional
  WA_GROUP_LINK_STUDENTS: "https://chat.whatsapp.com/HPqr7vLS3Ot2XckWiRtk6k", // 3. AI Student
  WA_GROUP_LINK_TEACHERS: "https://chat.whatsapp.com/Hl9WXMEnMgV1OHQFLWlMv7", // 4. AI-Teacher
  WA_GROUP_LINK_AI_AGENT: "https://chat.whatsapp.com/HSa8XENfJr7A9ShVY8wi3x", // 5. AI-Agent Batch-101 (/ai-agent)
  WA_GROUP_LINK_CYBERSECURITY: "https://chat.whatsapp.com/F24zl5bKzSnJklHj8KDdAr", // 6. AI Cyber Security (/ai-cybersecurity)
  WA_GROUP_LINK_VISION_BOARD: "https://chat.whatsapp.com/ByGACRSPvpX03pjh1JPApt", // 8. Vision Board 2027 (/ai_vision_board)
  WA_GROUP_LINK_CLAUDE_ONLINE: "https://chat.whatsapp.com/GgMP8b9Z5HIKn5duwqgnwU", // Claude Online Group
  WA_GROUP_LINK_CLAUDE_OFFLINE: "https://chat.whatsapp.com/DMp2tRRhjwN1fziYujeQhb", // Claude Offline Group
  POSTER_URL: "https://course.techtycoon.in/images/AI_Secrets_Revealed_Banner.png",
  WA_GROUP_LINK_FILMMAKING: getOptionalScriptSecret("WA_GROUP_LINK_FILMMAKING") || "https://chat.whatsapp.com/GuJIGDcfIIfDZHlG0MduvM",
  POSTER_URL_FILMMAKING: getOptionalScriptSecret("POSTER_URL_FILMMAKING") || "",
  AI_FILMMAKING_WEBHOOK_URL: "https://script.google.com/macros/s/AKfycbzycz3SBGah4HEEMlCKGOBcU5wBg8zoY3QJFVO_1YwnPAFREa5zgogQqKo8JXMlTM4LBw/exec"
};

const DEFAULT_FILMMAKING_WA_LINK = "https://chat.whatsapp.com/Cea4hy25YmYKy8jEU2aovh";
const AI_FILMMAKING_BATCH_LINKS = {
  102: "https://chat.whatsapp.com/Cea4hy25YmYKy8jEU2aovh",
  103: "https://chat.whatsapp.com/IAK1ChP77r94gLpKTv4LOG",
  104: "https://chat.whatsapp.com/LQ5FsQwWGWrCgvQMsgz6ee",
  105: "https://chat.whatsapp.com/Gf5N790qqWh7Pb0a1NcDAv",
  106: "https://chat.whatsapp.com/Hkb7oc93KNDL1Z2FOrfCis",
  107: "https://chat.whatsapp.com/DZHqmLi1Ms3GPp08WMrdd1",
  108: "https://chat.whatsapp.com/J3cLoTEYAvM2SADvYW8UmR",
  109: "https://chat.whatsapp.com/CyWWKB4Ab472QcZirWqI2U",
  110: "https://chat.whatsapp.com/JvROoRHWbFVKpH5kusWGnb",
  111: "https://chat.whatsapp.com/GSYqsDJ4rs8FaypyTBYydR",
  112: "https://chat.whatsapp.com/ImBy1oU7vrJ9XtTN5Of35K"
};
const SKIPPED_FILMMAKING_SUNDAYS_MS = [Date.UTC(2026, 11, 27)]; // Dec 27, 2026 skipped -> Jan 3, 2027

function getUpcomingFilmmakingWebinarTime() {
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const nowIst = new Date(Date.now() + istOffsetMs);
  const day = nowIst.getUTCDay();
  const hour = nowIst.getUTCHours();
  let daysUntilSun = (7 - day) % 7;
  if (day === 0 && hour >= 9) daysUntilSun = 7;
  let targetUtcMidnight = Date.UTC(nowIst.getUTCFullYear(), nowIst.getUTCMonth(), nowIst.getUTCDate() + daysUntilSun);
  while (SKIPPED_FILMMAKING_SUNDAYS_MS.indexOf(targetUtcMidnight) !== -1) {
    targetUtcMidnight += 7 * 24 * 60 * 60 * 1000;
  }
  return new Date(targetUtcMidnight + 10 * 60 * 60 * 1000 - istOffsetMs);
}

function getActiveFilmmakingBatchNumber(targetDate) {
  const anchorMs = Date.UTC(2026, 11, 20);
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const targetIst = new Date(targetDate.getTime() + istOffsetMs);
  const targetUtcMidnight = Date.UTC(targetIst.getUTCFullYear(), targetIst.getUTCMonth(), targetIst.getUTCDate());
  let skippedCount = 0;
  for (let i = 0; i < SKIPPED_FILMMAKING_SUNDAYS_MS.length; i++) {
    if (targetUtcMidnight > SKIPPED_FILMMAKING_SUNDAYS_MS[i]) skippedCount++;
  }
  const weeksDiff = Math.round((targetUtcMidnight - anchorMs) / (7 * 24 * 60 * 60 * 1000)) - skippedCount;
  return 102 + weeksDiff;
}

function getActiveFilmmakingWhatsAppLink() {
  const sessionDate = getUpcomingFilmmakingWebinarTime();
  const batchNum = getActiveFilmmakingBatchNumber(sessionDate);
  const batchLink = (AI_FILMMAKING_BATCH_LINKS[batchNum] || "").trim();
  if (batchLink) return batchLink;
  return DEFAULT_FILMMAKING_WA_LINK || WHATSAPP_CONFIG.WA_GROUP_LINK_FILMMAKING;
}

const TRIGGER_MESSAGE = "HI I am completed registration of AI Secret Reveals";

// ------------------------------------------------------------
// FUNNELSDONE PRIVATE INTEGRATION API v2 + GST PDF INVOICE CONFIG
// ------------------------------------------------------------
const FUNNELSDONE_CONFIG = {
  get PIT_TOKEN() { return getScriptSecret("FUNNELSDONE_PIT_TOKEN"); },
  get LOCATION_ID() { return getFunnelsDoneLocationId(); },
  API_BASE: "https://services.leadconnectorhq.com",
  API_VERSION: "2021-07-28",
  COMPANY_NAME: "TECH TYCOON DIGITAL SOLUTION LLP",
  COMPANY_GSTIN: "33AAZFT9667P1ZP",
  COMPANY_SAC: "999293",
  COMPANY_LOGO: "https://assets.cdn.filesafe.space/uUUUKRH7EP2A0oJBv4Zb/media/6accab95bbad531ac8a6b1af.png",
  COMPANY_PHONE: "7558133039",
  COMPANY_WEBSITE: "https://www.techtycoon.in/",
  ADDRESS_LINE1: "No. 31, Ramalinga Nagar",
  CITY: "Madipakkam, Chennai",
  STATE: "TAMILNADU",
  POSTAL_CODE: "600091"
};

const TEST_EMAILS = ["ambroseselva001@gmail.com", "techtycoondigitalsolutions@gmail.com"];

function getNextWednesdaySession(now) {
  now = now || new Date();
  const day = now.getDay(); // 0: Sun, 3: Wed
  const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 17, 30, 0);
  if (day === 3) {
    if (now.getTime() >= target.getTime()) target.setDate(target.getDate() + 7);
  } else {
    const diff = (3 - day + 7) % 7;
    target.setDate(target.getDate() + diff);
  }
  return target;
}

function getNextFridaySession(now) {
  now = now || new Date();
  const day = now.getDay(); // 0: Sun, 5: Fri
  const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 17, 30, 0);
  if (day === 5) {
    if (now.getTime() >= target.getTime()) target.setDate(target.getDate() + 7);
  } else {
    const diff = (5 - day + 7) % 7;
    target.setDate(target.getDate() + diff);
  }
  return target;
}

function getNextSundaySession(now) {
  now = now || new Date();
  const day = now.getDay(); // 0: Sun
  const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10, 0, 0);
  if (day === 0) {
    if (now.getTime() >= target.getTime()) target.setDate(target.getDate() + 7);
  } else {
    const diff = (7 - day) % 7;
    target.setDate(target.getDate() + diff);
  }
  return target;
}


function getUpcomingWebinarSlotInfo() {
  const slotDate = getUpcomingWebinarTime();
  const fullMonths = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const dayName = days[slotDate.getDay()];
  const monthName = fullMonths[slotDate.getMonth()];
  const dateNum = slotDate.getDate();
  const year = slotDate.getFullYear();
  
  const dateText = dayName + ", " + monthName + " " + dateNum + ", " + year;
  const timeText = slotDate.getDay() === 0 ? "10:00 AM - 1:00 PM IST" : "5:30 PM - 8:30 PM IST";
  
  return { dateText: dateText, timeText: timeText, dateObj: slotDate };
}

function getUpcomingWebinarTime() {
  const now = new Date();
  const wed = getNextWednesdaySession(now);
  const fri = getNextFridaySession(now);
  const sun = getNextSundaySession(now);
  const slots = [wed, fri, sun].sort(function(a, b) { return a.getTime() - b.getTime(); });
  return slots[0];
}

// ------------------------------------------------------------
// 1. WEBHOOK: GET (WhatsApp Verification, Invoice Lookup & Registration Fetching)
// ------------------------------------------------------------
function doGet(e) {
  const params = (e && e.parameter) ? e.parameter : {};
  const verifyToken = getOptionalScriptSecret("WEBHOOK_VERIFY_TOKEN");

  if (params['hub.mode'] === 'subscribe' && verifyToken && params['hub.verify_token'] === verifyToken) {
    return ContentService.createTextOutput(params['hub.challenge']);
  }

  if (params.action === 'getVerifiedInvoice') {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheets = getAllRegistrationSheets(ss, false);
    return createJsonResponse(getVerifiedInvoiceRecord(sheets, params.paymentId, params.orderId, params.token, params.email || params.phone || params.contact));
  }

  if (params.action === 'reconcile') {
    return ContentService.createTextOutput(reconcileAiMasterclassRows());
  }

  if (params.action === 'setupTabs') {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const createdLogs = ensureAllLandingLogSheets(ss);
    const createdRegs = ensureAllRegistrationSheets(ss);
    return createJsonResponse({ success: true, logTabs: createdLogs, registrationTabs: createdRegs });
  }

  if (params.action === 'reconcileAllSheets') {
    return createJsonResponse(reconcileAllLandingPages());
  }

  if (params.action === 'installAutoSync') {
    return createJsonResponse(installAutoReconcileTrigger());
  }

  if (params.action === 'cleanupScriptProperties') {
    return createJsonResponse(cleanupInvoiceScriptProperties());
  }
  
  if (params.action === 'whatsapp') {
    markWhatsappClicked(params.orderId);
    const trackParam = String(params.track || "").toLowerCase();
    const msgText = "HI I am completed registration of AI Secret Reveals" + (params.orderId ? " (" + params.orderId + ")" : "");
    let waChatLink = `https://wa.me/${WHATSAPP_CONFIG.PHONE_NUMBER}?text=${encodeURIComponent(msgText)}`;
    if (trackParam === 'ai_cybersecurity') waChatLink = WHATSAPP_CONFIG.WA_GROUP_LINK_CYBERSECURITY;
    else if (trackParam === 'ai_vision_board' || trackParam === 'vision_board') waChatLink = WHATSAPP_CONFIG.WA_GROUP_LINK_VISION_BOARD;
    else if (trackParam === 'ai_business') waChatLink = WHATSAPP_CONFIG.WA_GROUP_LINK_BUSINESS;
    else if (trackParam === 'ai_working_professional') waChatLink = WHATSAPP_CONFIG.WA_GROUP_LINK_PROFESSIONALS;
    else if (trackParam === 'ai_student') waChatLink = WHATSAPP_CONFIG.WA_GROUP_LINK_STUDENTS;
    else if (trackParam === 'ai_agent') waChatLink = WHATSAPP_CONFIG.WA_GROUP_LINK_AI_AGENT;
    else if (trackParam === 'ai_filmmaking') waChatLink = getActiveFilmmakingWhatsAppLink();
    const html = `<html><body style="font-family:sans-serif;text-align:center;padding-top:50px;background:#030712;color:white;">
      <h2>Redirecting to WhatsApp...</h2>
      <script>window.top.location.href="${waChatLink}";</script>
    </body></html>`;
    return HtmlService.createHtmlOutput(html).setTitle("Redirecting...");
  }

  // Dashboard Registrations Fetching
  if (params.action === 'getRegistrations') {
    if (!verifyToken || params.token !== verifyToken) {
      return createJsonResponse({ success: false, error: "Unauthorized access token" });
    }
    
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const requestedTab = String(params.sheet || "").trim();
    let targetSheets = getAllRegistrationSheets(ss, false);
    if (requestedTab === SHEET_NAME_AI_TEACHER) {
      const tSheet = ss.getSheetByName(SHEET_NAME_AI_TEACHER);
      targetSheets = tSheet ? [tSheet] : [];
    } else if (requestedTab === SHEET_NAME_AI_WORKING_PROF) {
      const wpSheet = ss.getSheetByName(SHEET_NAME_AI_WORKING_PROF);
      targetSheets = wpSheet ? [wpSheet] : [];
    } else if (requestedTab === SHEET_NAME_AI_STUDENT) {
      const sSheet = ss.getSheetByName(SHEET_NAME_AI_STUDENT);
      targetSheets = sSheet ? [sSheet] : [];
    } else if (requestedTab === SHEET_NAME_AI_AGENT) {
      const aSheet = ss.getSheetByName(SHEET_NAME_AI_AGENT);
      targetSheets = aSheet ? [aSheet] : [];
    } else if (requestedTab === SHEET_NAME_AI_CYBERSECURITY) {
      const cSheet = ss.getSheetByName(SHEET_NAME_AI_CYBERSECURITY);
      targetSheets = cSheet ? [cSheet] : [];
    } else if (requestedTab === SHEET_NAME_VISION_BOARD) {
      const vbSheet = ss.getSheetByName(SHEET_NAME_VISION_BOARD);
      targetSheets = vbSheet ? [vbSheet] : [];
    } else if (requestedTab === SHEET_NAME_REGISTER_FORM) {
      const rfSheet = ss.getSheetByName(SHEET_NAME_REGISTER_FORM);
      targetSheets = rfSheet ? [rfSheet] : [];
    } else if (requestedTab === SHEET_NAME_REG || requestedTab === "Sheet1") {
      const bSheet = getPrimaryBusinessSheet(ss);
      targetSheets = bSheet ? [bSheet] : [];
    }

    const list = [];
    for (let sIdx = 0; sIdx < targetSheets.length; sIdx++) {
      const sheet = targetSheets[sIdx];
      repairMisalignedMasterclassRows(sheet);
      const layout = getRegSheetLayout(sheet);
      const values = sheet.getDataRange().getValues();
      const sheetName = typeof sheet.getName === "function" ? sheet.getName() : SHEET_NAME_REG;
      
      for (let i = 1; i < values.length; i++) {
        const row = values[i];
        list.push({
          sheetName: sheetName,
          timestamp: row[0] instanceof Date ? row[0].toISOString() : row[0],
          name: row[1],
          email: row[2],
          phone: row[3],
          profession: row[4],
          language: row[5],
          amount: row[6],
          status: row[layout.status],
          orderId: row[layout.orderId],
          paymentId: row[layout.paymentId],
          emailStatus: row[layout.emailStatus],
          whatsappClicked: row[layout.whatsappClicked],
          reminder24h: row[layout.reminder24h],
          reminder2h: row[layout.reminder2h],
          reminder15m: row[layout.reminder15m],
          pageUrl: row[layout.pageUrl],
          batch: row[layout.batch],
          sessionDate: row[layout.sessionDate],
          sessionTime: row[layout.sessionTime]
        });
      }
    }
    
    list.reverse();
    return createJsonResponse({ success: true, registrations: list });
  }

  // Dashboard Landing Gate Leads Fetching
  if (params.action === 'getLandingLeads') {
    if (!verifyToken || params.token !== verifyToken) {
      return createJsonResponse({ success: false, error: "Unauthorized access token" });
    }
    return createJsonResponse({ success: true, leads: getLandingLeads() });
  }

  return ContentService.createTextOutput("OK");
}

// ------------------------------------------------------------
// 2. WEBHOOK: POST (Leads, Payments, & Incoming Messages)
// ------------------------------------------------------------

function isAiMasterclassPayload(data, paymentEntity) {
  const notes = (paymentEntity && paymentEntity.notes) || (data && data.notes) || {};
  const productKey = String(
    (data && (data.product_key || data.productKey || data.target_product)) ||
    notes.product_key || notes.productKey || notes.target_product || ""
  ).trim().toLowerCase();

  const pageUrl = String(
    (data && (data.pageUrl || data.page_url)) ||
    notes.page_url || notes.pageUrl || ""
  ).trim().toLowerCase();

  const course = String(
    (data && (data.course || data.batch)) ||
    notes.course ||
    (paymentEntity && paymentEntity.description) || ""
  ).trim().toLowerCase();

  // If a product key is specified and is not ai_masterclass, reject immediately
  if (productKey && productKey !== "ai_masterclass" && productKey !== EXPECTED_PRODUCT_KEY) {
    return { isMatch: false, reason: "Non-matching product key: " + productKey };
  }

  // Foreign URL path segments (checked against pageUrl)
  const foreignUrlPaths = [
    "/ai_filmmaking", "/ai-filmmaking", "/ai_video_generation", "/ai-video-generation",
    "/claude_masterclass", "/claude-masterclass", "/claude_resources", "/claude-resources",
    "/ai_masterclass2", "/ai-masterclass2", "/advanced_masterclass", "/advanced-masterclass",
    "/academy", "/preregister", "/academy-preregister", "/academy_preregister",
    "/bootcamp",
    "/upscale",
    "/ai_bgm", "/ai-bgm", "/aibgm",
    "/consulting", "/consultation", "/1on1",
    "/professionals", "/professional"
  ];

  for (let i = 0; i < foreignUrlPaths.length; i++) {
    const seg = foreignUrlPaths[i];
    if (pageUrl.indexOf(seg) !== -1) {
      return { isMatch: false, reason: "Belongs to foreign route " + seg + " (page URL: " + pageUrl + ")" };
    }
  }

  // Unambiguous foreign course keywords (never matches "Masterclass 2026" or "Professional")
  const foreignCourseKeywords = [
    "ai_filmmaking", "filmmaking", "video generation",
    "claude",
    "ai_masterclass2", "ai-masterclass2", "masterclass2", "masterclass 2.0", "advanced masterclass", "advanced_masterclass",
    "tech tycoon academy", "pre-register", "preregister",
    "bootcamp",
    "upscale",
    "ai_bgm", "ai bgm", "aibgm",
    "1-on-1 consulting", "1on1"
  ];

  for (let i = 0; i < foreignCourseKeywords.length; i++) {
    const k = foreignCourseKeywords[i];
    if (course.indexOf(k) !== -1) {
      return { isMatch: false, reason: "Belongs to " + k + " (course: " + course + ")" };
    }
  }

  return { isMatch: true };
}

function isAiTeacherRegistration(data, paymentEntity) {
  const notes = (paymentEntity && paymentEntity.notes) || (data && data.notes) || {};
  const trackId = String(
    (data && (data.trackId || data.track_id || data.category)) ||
    notes.trackId || notes.track_id || ""
  ).trim().toLowerCase();

  if (
    trackId === "teachers" ||
    trackId === "teacher" ||
    trackId === "ai_teacher" ||
    trackId === "ai-teacher"
  ) {
    return true;
  }

  const pageUrl = String(
    (data && (data.pageUrl || data.page_url)) ||
    notes.page_url || notes.pageUrl || ""
  ).trim().toLowerCase();
  const pagePath = pageUrl.split("?")[0].split("#")[0];
  if (pagePath.indexOf("/ai_teacher") !== -1 || pagePath.indexOf("/ai-teacher") !== -1) {
    return true;
  }

  const combined = [
    data && data.userType,
    data && data.profession,
    data && data.track,
    data && data.course,
    data && data.batch,
    notes.track,
    notes.course,
    notes.batch,
    paymentEntity && paymentEntity.description
  ].join(" | ").toLowerCase();

  if (
    combined.indexOf("ai for teacher") !== -1 ||
    combined.indexOf("ai_teacher") !== -1 ||
    combined.indexOf("ai-teacher") !== -1 ||
    combined.indexOf("teachers & college professors") !== -1 ||
    combined.indexOf("teacher") !== -1 ||
    combined.indexOf("professor") !== -1
  ) {
    return true;
  }

  return false;
}

function isAiWorkingProfessionalRegistration(data, paymentEntity) {
  const notes = (paymentEntity && paymentEntity.notes) || (data && data.notes) || {};
  const trackId = String(
    (data && (data.trackId || data.track_id || data.category)) ||
    notes.trackId || notes.track_id || ""
  ).trim().toLowerCase();

  if (
    trackId === "professionals" ||
    trackId === "working_professionals" ||
    trackId === "working-professionals" ||
    trackId === "ai_working_professional" ||
    trackId === "ai-working-professional"
  ) {
    return true;
  }

  const pageUrl = String(
    (data && (data.pageUrl || data.page_url || data.source)) ||
    notes.page_url || notes.pageUrl || ""
  ).trim().toLowerCase();
  const pagePath = pageUrl.split("?")[0].split("#")[0];
  if (pagePath.indexOf("/working-professionals") !== -1 || pagePath.indexOf("/ai-working-professional") !== -1) {
    return true;
  }

  const combined = [
    data && data.userType,
    data && data.track,
    data && data.course,
    data && data.batch,
    notes.track,
    notes.course,
    notes.batch,
    paymentEntity && paymentEntity.description
  ].join(" | ").toLowerCase();

  if (
    combined.indexOf("working professional") !== -1 ||
    combined.indexOf("ai_working_professional") !== -1 ||
    combined.indexOf("ai-working-professional") !== -1 ||
    combined.indexOf("ai-powered career development") !== -1 ||
    combined.indexOf("ai skills for working professionals") !== -1
  ) {
    return true;
  }

  return false;
}

function isAiStudentRegistration(data, paymentEntity) {
  const notes = (paymentEntity && paymentEntity.notes) || (data && data.notes) || {};
  const trackId = String(
    (data && (data.trackId || data.track_id || data.category)) ||
    notes.trackId || notes.track_id || ""
  ).trim().toLowerCase();

  if (
    trackId === "students" ||
    trackId === "student" ||
    trackId === "ai_student" ||
    trackId === "ai-student"
  ) {
    return true;
  }

  const pageUrl = String(
    (data && (data.pageUrl || data.page_url || data.source)) ||
    notes.page_url || notes.pageUrl || ""
  ).trim().toLowerCase();
  const pagePath = pageUrl.split("?")[0].split("#")[0];
  if (pagePath.indexOf("/ai_student") !== -1 || pagePath.indexOf("/ai-student") !== -1) {
    return true;
  }

  const combined = [
    data && data.userType,
    data && data.track,
    data && data.course,
    data && data.batch,
    notes.track,
    notes.course,
    notes.batch,
    paymentEntity && paymentEntity.description
  ].join(" | ").toLowerCase();

  if (
    combined.indexOf("ai for student") !== -1 ||
    combined.indexOf("ai_student") !== -1 ||
    combined.indexOf("ai-student") !== -1 ||
    combined.indexOf("career guidance with ai") !== -1
  ) {
    return true;
  }

  return false;
}

function getPrimaryBusinessSheet(ss) {
  if (!ss) return null;
  return (
    (typeof ss.getSheetByName === "function" && ss.getSheetByName(SHEET_NAME_REG)) ||
    (typeof ss.getSheetByName === "function" && ss.getSheetByName("Sheet1")) ||
    (typeof ss.getSheets === "function" ? ss.getSheets()[0] : null)
  );
}

function getOrCreateAiStudentSheet(ss) {
  if (!ss) return null;
  let sheet = typeof ss.getSheetByName === "function" ? ss.getSheetByName(SHEET_NAME_AI_STUDENT) : null;
  if (!sheet && typeof ss.insertSheet === "function") {
    sheet = ss.insertSheet(SHEET_NAME_AI_STUDENT);
  }
  if (sheet && typeof sheet.getLastRow === "function" && sheet.getLastRow() === 0 && typeof sheet.appendRow === "function") {
    sheet.appendRow(REG_SHEET_DEFAULT_HEADERS);
    if (typeof sheet.setFrozenRows === "function") {
      sheet.setFrozenRows(1);
    }
  }
  return sheet;
}

function getOrCreateAiTeacherSheet(ss) {
  if (!ss) return null;
  let sheet = typeof ss.getSheetByName === "function" ? ss.getSheetByName(SHEET_NAME_AI_TEACHER) : null;
  if (!sheet && typeof ss.insertSheet === "function") {
    sheet = ss.insertSheet(SHEET_NAME_AI_TEACHER);
  }
  if (sheet && typeof sheet.getLastRow === "function" && sheet.getLastRow() === 0 && typeof sheet.appendRow === "function") {
    sheet.appendRow(REG_SHEET_DEFAULT_HEADERS);
    if (typeof sheet.setFrozenRows === "function") {
      sheet.setFrozenRows(1);
    }
  }
  return sheet;
}

function getOrCreateAiWorkingProfSheet(ss) {
  if (!ss) return null;
  let sheet = typeof ss.getSheetByName === "function" ? ss.getSheetByName(SHEET_NAME_AI_WORKING_PROF) : null;
  if (!sheet && typeof ss.insertSheet === "function") {
    sheet = ss.insertSheet(SHEET_NAME_AI_WORKING_PROF);
  }
  if (sheet && typeof sheet.getLastRow === "function" && sheet.getLastRow() === 0 && typeof sheet.appendRow === "function") {
    sheet.appendRow(REG_SHEET_DEFAULT_HEADERS);
    if (typeof sheet.setFrozenRows === "function") {
      sheet.setFrozenRows(1);
    }
  }
  return sheet;
}

function isAiAgentRegistration(data, paymentEntity) {
  const notes = (paymentEntity && paymentEntity.notes) || (data && data.notes) || {};
  const sheetTab = String((data && data.sheetTab) || "").trim().toLowerCase();
  if (sheetTab === "ai_agent" || sheetTab === "ai-agent") {
    return true;
  }

  const trackId = String(
    (data && (data.trackId || data.track_id || data.category)) ||
    notes.trackId || notes.track_id || ""
  ).trim().toLowerCase();

  if (
    trackId === "ai_agent" ||
    trackId === "ai-agent" ||
    trackId === "agent"
  ) {
    return true;
  }

  const pageUrl = String(
    (data && (data.pageUrl || data.page_url || data.source)) ||
    notes.page_url || notes.pageUrl || ""
  ).trim().toLowerCase();
  const pagePath = pageUrl.split("?")[0].split("#")[0];
  if (pagePath.indexOf("/ai-agent") !== -1 || pagePath.indexOf("/ai_agent") !== -1) {
    return true;
  }

  const combined = [
    data && data.userType,
    data && data.track,
    data && data.course,
    data && data.batch,
    notes.track,
    notes.course,
    notes.batch,
    paymentEntity && paymentEntity.description
  ].join(" | ").toLowerCase();

  if (
    combined.indexOf("build your first ai agent") !== -1 ||
    combined.indexOf("ai_agent") !== -1 ||
    combined.indexOf("ai-agent") !== -1
  ) {
    return true;
  }

  return false;
}

function getOrCreateAiAgentSheet(ss) {
  if (!ss) return null;
  let sheet = typeof ss.getSheetByName === "function" ? ss.getSheetByName(SHEET_NAME_AI_AGENT) : null;
  if (!sheet && typeof ss.insertSheet === "function") {
    sheet = ss.insertSheet(SHEET_NAME_AI_AGENT);
  }
  if (sheet && typeof sheet.getLastRow === "function" && sheet.getLastRow() === 0 && typeof sheet.appendRow === "function") {
    sheet.appendRow(REG_SHEET_DEFAULT_HEADERS);
    if (typeof sheet.setFrozenRows === "function") {
      sheet.setFrozenRows(1);
    }
  }
  return sheet;
}

function isAiCybersecurityRegistration(data, paymentEntity) {
  const notes = (paymentEntity && paymentEntity.notes) || (data && data.notes) || {};
  const trackId = String(
    (data && (data.trackId || data.track_id)) ||
    notes.trackId || notes.track_id || ""
  ).trim().toLowerCase();

  if (
    trackId === "ai_cybersecurity" ||
    trackId === "ai-cybersecurity" ||
    trackId === "cybersecurity"
  ) {
    return true;
  }

  const pageUrl = String(
    (data && (data.pageUrl || data.page_url)) ||
    notes.page_url || notes.pageUrl || ""
  ).trim().toLowerCase();
  if (pageUrl.indexOf("/ai-cybersecurity") !== -1 || pageUrl.indexOf("/ai_cybersecurity") !== -1) {
    return true;
  }

  const text = [
    data && data.userType,
    data && data.course,
    data && data.batch,
    notes.track,
    notes.course,
    paymentEntity && paymentEntity.description
  ].join(" ").toLowerCase();

  return text.indexOf("cybersecurity") !== -1 || text.indexOf("cyber security") !== -1;
}

function getOrCreateAiCybersecuritySheet(ss) {
  if (!ss) return null;
  let sheet = typeof ss.getSheetByName === "function" ? ss.getSheetByName(SHEET_NAME_AI_CYBERSECURITY) : null;
  if (!sheet && typeof ss.insertSheet === "function") {
    sheet = ss.insertSheet(SHEET_NAME_AI_CYBERSECURITY);
  }
  if (sheet && typeof sheet.getLastRow === "function" && sheet.getLastRow() === 0 && typeof sheet.appendRow === "function") {
    sheet.appendRow(REG_SHEET_DEFAULT_HEADERS);
    if (typeof sheet.setFrozenRows === "function") {
      sheet.setFrozenRows(1);
    }
  }
  return sheet;
}

function isAiVisionBoardRegistration(data, paymentEntity) {
  const notes = (paymentEntity && paymentEntity.notes) || (data && data.notes) || {};
  const trackId = String(
    (data && (data.trackId || data.track_id)) ||
    notes.trackId || notes.track_id || ""
  ).trim().toLowerCase();

  if (
    trackId === "ai_vision_board" ||
    trackId === "ai-vision-board" ||
    trackId === "vision_board" ||
    trackId === "vision-board"
  ) {
    return true;
  }

  const pageUrl = String(
    (data && (data.pageUrl || data.page_url)) ||
    notes.page_url || notes.pageUrl || ""
  ).trim().toLowerCase();
  if (pageUrl.indexOf("/ai_vision_board") !== -1 || pageUrl.indexOf("/ai-vision-board") !== -1) {
    return true;
  }

  const text = [
    data && data.userType,
    data && data.course,
    data && data.batch,
    notes.track,
    notes.course,
    paymentEntity && paymentEntity.description
  ].join(" ").toLowerCase();

  return text.indexOf("vision board") !== -1;
}

function getOrCreateVisionBoardSheet(ss) {
  if (!ss) return null;
  let sheet = typeof ss.getSheetByName === "function" ? ss.getSheetByName(SHEET_NAME_VISION_BOARD) : null;
  if (!sheet && typeof ss.insertSheet === "function") {
    sheet = ss.insertSheet(SHEET_NAME_VISION_BOARD);
  }
  if (sheet && typeof sheet.getLastRow === "function" && sheet.getLastRow() === 0 && typeof sheet.appendRow === "function") {
    sheet.appendRow(REG_SHEET_DEFAULT_HEADERS);
    if (typeof sheet.setFrozenRows === "function") {
      sheet.setFrozenRows(1);
    }
  }
  return sheet;
}

function isRegisterFormRegistration(data, paymentEntity) {
  const notes = (paymentEntity && paymentEntity.notes) || (data && data.notes) || {};
  const trackId = String(
    (data && (data.trackId || data.track_id)) ||
    notes.trackId || notes.track_id || ""
  ).trim().toLowerCase();
  if (trackId === "register_form" || trackId === "register-form") return true;

  const pageUrl = String(
    (data && (data.pageUrl || data.page_url || data.page)) ||
    notes.page_url || notes.pageUrl || ""
  ).trim().toLowerCase();
  if (pageUrl.indexOf("/register_form") !== -1 || pageUrl.indexOf("/register-form") !== -1) return true;

  return Boolean(data && data.category && Array.isArray(data.courses));
}

function resolveRegisterFormCommunities(category, courses) {
  const communities = [];
  const cat = String(category || "").trim().toLowerCase();
  if (cat === "entrepreneur" || cat === "business owner") {
    communities.push({ key: "ai_business", name: "AI for Business", link: WHATSAPP_CONFIG.WA_GROUP_LINK_BUSINESS });
  } else if (cat === "working professional") {
    communities.push({ key: "ai_working_professional", name: "AI Working Professional", link: WHATSAPP_CONFIG.WA_GROUP_LINK_PROFESSIONALS });
  } else if (cat === "student") {
    communities.push({ key: "ai_student", name: "AI Student", link: WHATSAPP_CONFIG.WA_GROUP_LINK_STUDENTS });
  }

  const list = Array.isArray(courses) ? courses : [];
  const seen = {};
  for (let i = 0; i < list.length; i++) {
    const c = String(list[i] || "").trim().toLowerCase();
    if (!c || seen[c]) continue;
    seen[c] = true;
    if (c === "ai filmmaking") {
      communities.push({ key: "ai_filmmaking", name: "AI Filmmaking", link: getActiveFilmmakingWhatsAppLink() });
    } else if (c === "ai agent") {
      communities.push({ key: "ai_agent", name: "AI Agent", link: WHATSAPP_CONFIG.WA_GROUP_LINK_AI_AGENT });
    } else if (c === "ai cyber security" || c === "ai cybersecurity") {
      communities.push({ key: "ai_cybersecurity", name: "AI Cyber Security", link: WHATSAPP_CONFIG.WA_GROUP_LINK_CYBERSECURITY });
    }
  }
  return communities;
}

function calculateRegisterFormAmount(data) {
  const email = (data.email || "").toString().toLowerCase().trim();
  if (TEST_EMAILS.indexOf(email) !== -1 && Number(data.amount) === 1) return 1;
  const cat = String(data.category || "").trim().toLowerCase();
  let total = (cat && cat !== "general") ? 99 : 0;
  const list = Array.isArray(data.courses) ? data.courses : [];
  const validCourses = ["ai filmmaking", "ai agent", "ai cyber security", "ai cybersecurity"];
  const seen = {};
  for (let i = 0; i < list.length; i++) {
    const c = String(list[i] || "").trim().toLowerCase();
    if (validCourses.indexOf(c) !== -1 && !seen[c]) {
      seen[c] = true;
      total += 99;
    }
  }
  if (data.toolkit === true || String(data.hasPdfMaterial || "").toUpperCase() === "YES") {
    total += 400;
  }
  if (data.filmmakingToolkit === true && seen["ai filmmaking"]) {
    total += 400;
  }
  if (data.agentToolkit === true && seen["ai agent"]) {
    total += 400;
  }
  if (data.cyberToolkit === true && (seen["ai cyber security"] || seen["ai cybersecurity"])) {
    total += 400;
  }
  return total > 0 ? total : 99;
}

function getOrCreateRegisterFormSheet(ss) {
  if (!ss) return null;
  let sheet = typeof ss.getSheetByName === "function" ? ss.getSheetByName(SHEET_NAME_REGISTER_FORM) : null;
  if (!sheet && typeof ss.insertSheet === "function") {
    sheet = ss.insertSheet(SHEET_NAME_REGISTER_FORM);
  }
  if (sheet && typeof sheet.getLastRow === "function" && sheet.getLastRow() === 0 && typeof sheet.appendRow === "function") {
    sheet.appendRow(REG_SHEET_DEFAULT_HEADERS);
    if (typeof sheet.setFrozenRows === "function") {
      sheet.setFrozenRows(1);
    }
  }
  return sheet;
}

function getRegistrationTargetSheet(ss, data, paymentEntity) {
  if (isRegisterFormRegistration(data, paymentEntity)) {
    const rfSheet = getOrCreateRegisterFormSheet(ss);
    if (rfSheet) return rfSheet;
  }
  if (isAiCybersecurityRegistration(data, paymentEntity)) {
    const cyberSheet = getOrCreateAiCybersecuritySheet(ss);
    if (cyberSheet) return cyberSheet;
  }
  if (isAiVisionBoardRegistration(data, paymentEntity)) {
    const vbSheet = getOrCreateVisionBoardSheet(ss);
    if (vbSheet) return vbSheet;
  }
  if (isAiAgentRegistration(data, paymentEntity)) {
    const agentSheet = getOrCreateAiAgentSheet(ss);
    if (agentSheet) return agentSheet;
  }
  if (isAiTeacherRegistration(data, paymentEntity)) {
    const teacherSheet = getOrCreateAiTeacherSheet(ss);
    if (teacherSheet) return teacherSheet;
  }
  if (isAiStudentRegistration(data, paymentEntity)) {
    const studentSheet = getOrCreateAiStudentSheet(ss);
    if (studentSheet) return studentSheet;
  }
  if (isAiWorkingProfessionalRegistration(data, paymentEntity)) {
    const wpSheet = getOrCreateAiWorkingProfSheet(ss);
    if (wpSheet) return wpSheet;
  }
  return getPrimaryBusinessSheet(ss);
}

function getAllRegistrationSheets(ss, preferTab) {
  if (!ss) return [];
  const mainSheet = getPrimaryBusinessSheet(ss);
  const studentSheet = typeof ss.getSheetByName === "function" ? ss.getSheetByName(SHEET_NAME_AI_STUDENT) : null;
  const teacherSheet = typeof ss.getSheetByName === "function" ? ss.getSheetByName(SHEET_NAME_AI_TEACHER) : null;
  const wpSheet = typeof ss.getSheetByName === "function" ? ss.getSheetByName(SHEET_NAME_AI_WORKING_PROF) : null;
  const agentSheet = typeof ss.getSheetByName === "function" ? ss.getSheetByName(SHEET_NAME_AI_AGENT) : null;
  const cyberSheet = typeof ss.getSheetByName === "function" ? ss.getSheetByName(SHEET_NAME_AI_CYBERSECURITY) : null;
  const vbSheet = typeof ss.getSheetByName === "function" ? ss.getSheetByName(SHEET_NAME_VISION_BOARD) : null;
  const regFormSheet = typeof ss.getSheetByName === "function" ? ss.getSheetByName(SHEET_NAME_REGISTER_FORM) : null;
  let ordered;
  if (preferTab === true || preferTab === SHEET_NAME_AI_TEACHER) {
    ordered = [teacherSheet, studentSheet, wpSheet, agentSheet, cyberSheet, vbSheet, regFormSheet, mainSheet];
  } else if (preferTab === SHEET_NAME_AI_STUDENT) {
    ordered = [studentSheet, teacherSheet, wpSheet, agentSheet, cyberSheet, vbSheet, regFormSheet, mainSheet];
  } else if (preferTab === SHEET_NAME_AI_WORKING_PROF) {
    ordered = [wpSheet, studentSheet, teacherSheet, agentSheet, cyberSheet, vbSheet, regFormSheet, mainSheet];
  } else if (preferTab === SHEET_NAME_AI_AGENT) {
    ordered = [agentSheet, mainSheet, studentSheet, wpSheet, teacherSheet, cyberSheet, vbSheet, regFormSheet];
  } else if (preferTab === SHEET_NAME_AI_CYBERSECURITY) {
    ordered = [cyberSheet, mainSheet, studentSheet, wpSheet, teacherSheet, agentSheet, vbSheet, regFormSheet];
  } else if (preferTab === SHEET_NAME_VISION_BOARD) {
    ordered = [vbSheet, mainSheet, studentSheet, wpSheet, teacherSheet, agentSheet, cyberSheet, regFormSheet];
  } else if (preferTab === SHEET_NAME_REGISTER_FORM) {
    ordered = [regFormSheet, mainSheet, studentSheet, wpSheet, teacherSheet, agentSheet, cyberSheet, vbSheet];
  } else {
    ordered = [mainSheet, studentSheet, wpSheet, teacherSheet, agentSheet, cyberSheet, vbSheet, regFormSheet];
  }
  const result = [];
  const seenNames = {};
  for (let i = 0; i < ordered.length; i++) {
    const s = ordered[i];
    if (!s) continue;
    const name = typeof s.getName === "function" ? s.getName() : ("sheet_" + i);
    if (!seenNames[name]) {
      seenNames[name] = true;
      result.push(s);
    }
  }
  return result;
}

function doPost(e) {
  const rawData = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
  let parsedBody = null;

  try {
    const body = JSON.parse(rawData);
    parsedBody = body;
    writeToLogs("RAW_WEBHOOK", rawData.substring(0, 500), body);

    // Landing gate leads must be handled before the generic name/email/phone branch,
    // which would otherwise create a Razorpay order for a lead that supplied an email.
    if (body.action === "saveLandingLead") {
      const pCheck = isAiMasterclassPayload(body, null);
      if (!pCheck.isMatch) {
        writeToLogs("LANDING_LEAD_ISOLATION_SKIP", "Ignored foreign lead: " + pCheck.reason);
        return createJsonResponse({ success: false, ignored: true, reason: pCheck.reason });
      }
      return createJsonResponse(saveLandingLead(body));
    }

    if (body.action === "getVerifiedInvoice") {
      const ss = SpreadsheetApp.getActiveSpreadsheet();
      const sheets = getAllRegistrationSheets(ss, false);
      return createJsonResponse(getVerifiedInvoiceRecord(sheets, body.paymentId, body.orderId, body.token, body.email || body.phone || body.contact));
    }

    if (body.action === "reconcile") {
      return createJsonResponse({ success: true, message: reconcileAiMasterclassRows() });
    }

    if (body.event === "payment.captured" || body.event === "order.paid") {
      const paymentEntity = body.payload && body.payload.payment && body.payload.payment.entity;
      const pCheck = isAiMasterclassPayload(body, paymentEntity);
      if (!pCheck.isMatch) {
        writeToLogs("ISOLATION_SKIP", "Ignored foreign payment in ai_masterclass: " + pCheck.reason + " [Payment: " + (paymentEntity && paymentEntity.id) + "]");
        return createJsonResponse({ success: false, ignored: true, reason: pCheck.reason });
      }
      if (!paymentEntity || !paymentEntity.order_id || !paymentEntity.id) {
        return createJsonResponse({ success: false, error: "Invalid webhook payment entity" });
      }
      const res = updatePaymentStatusFromWebhook(
        paymentEntity.order_id,
        paymentEntity.id,
        paymentEntity.email,
        body.proxy_signature,
        body.timestamp,
        body.eventId || body.event_id,
        body.target_product,
        body.payload_digest,
        paymentEntity,
        body.proxy_version,
        body.event
      );
      return createJsonResponse(res);
    }

    if (body.paymentSuccess === true || body.action === "payment_success") {
      if (isRegisterFormRegistration(body, null)) {
        body.pageUrl = body.pageUrl || body.page || "";
        body.orderId = body.orderId || body.razorpay_order_id || "";
        body.paymentId = body.paymentId || body.razorpay_payment_id || "";
        body.signature = body.signature || body.razorpay_signature || "";
        const res = updatePaymentStatus(body);
        if (res && res.success) {
          res.communities = resolveRegisterFormCommunities(body.category, body.courses);
        }
        return createJsonResponse(res);
      }
      const pCheck = isAiMasterclassPayload(body, null);
      if (!pCheck.isMatch) {
        writeToLogs("ISOLATION_SKIP", "Ignored foreign payment_success in ai_masterclass: " + pCheck.reason);
        return createJsonResponse({ success: false, ignored: true, reason: pCheck.reason });
      }
      const res = updatePaymentStatus(body);
      return createJsonResponse(res);
    }

    if (body.name && body.phone && !body.object && (body.email || isAiCybersecurityRegistration(body, null) || isAiVisionBoardRegistration(body, null) || isRegisterFormRegistration(body, null) || body.action === "register")) {
      if (isRegisterFormRegistration(body, null)) {
        body.pageUrl = body.pageUrl || body.page || "";
        body.trackId = "register_form";
        body.hasPdfMaterial = body.toolkit ? "YES" : "NO";
        const validAmt = calculateRegisterFormAmount(body);
        body.amount = validAmt;
        const phoneStr = String(body.phone || "");
        const isIntl = Boolean(phoneStr && phoneStr.indexOf("+91") !== 0);
        const orderId = createRazorpayOrder(body);
        saveToSheet(body, orderId);
        saveRegistrationToLandingLeads(body, orderId);
        return createJsonResponse({
          success: true,
          orderId: orderId,
          keyId: getRazorpayKeyId(isIntl),
          amount: validAmt,
          leadId: body.leadId || orderId
        });
      }
      const pCheck = isAiMasterclassPayload(body, null);
      if (!pCheck.isMatch) {
        writeToLogs("ISOLATION_REJECT", "Rejected registration from foreign page: " + (body.pageUrl || "") + " (" + pCheck.reason + ")", body);
        return createJsonResponse({ success: false, error: "This endpoint only processes AI Masterclass registrations (" + pCheck.reason + ")" });
      }
      const isIntl = Boolean(body.countryCode && body.countryCode !== "+91");
      let orderId = "";
      try {
        orderId = createRazorpayOrder(body);
      } catch (orderErr) {
        try {
          saveToSheet(body, "ORDER_FAILED");
          saveRegistrationToLandingLeads(body, "ORDER_FAILED");
        } catch (_) {}
        writeToLogs("ORDER_CREATE_ERROR", orderErr.message + " | Track: " + (body.trackId || body.userType || "") + " | Email: " + (body.email || ""), body);
        return createJsonResponse({ success: false, error: orderErr.message });
      }
      saveToSheet(body, orderId);
      saveRegistrationToLandingLeads(body, orderId);
      writeToLogs("ORDER_AND_SHEET_SAVED", "Order: " + orderId + " | Track: " + (body.trackId || body.userType || "") + " | Amount: " + (body.amount || ""), body);
      return createJsonResponse({
        success: true,
        orderId: orderId,
        keyId: getRazorpayKeyId(isIntl),
        leadId: body.leadId || orderId
      });
    }

    if (body.object === "whatsapp_business_account") {
      handleWhatsAppIncoming(body);
      return ContentService.createTextOutput("EVENT_RECEIVED");
    }

    return createJsonResponse({ success: false, message: "Unknown action" });
  } catch (err) {
    writeToLogs("ERROR", err.message, parsedBody || rawData);
    return createJsonResponse({ success: false, error: err.message });
  }
}

// ------------------------------------------------------------
// 3. WHATSAPP & EMAIL LOGIC (ALL WORKSHOPS)
// ------------------------------------------------------------

function getUpcomingClaudeWeekend() {
  const now = new Date();
  const minSat = new Date(2026, 10, 14, 17, 30, 0); // Baseline minimum Saturday: November 14, 2026
  const day = now.getDay();
  let daysUntilSat = (6 - day + 7) % 7;
  // Saturday 6:00 PM (18:00) IST cutoff: automatically rolls over to next week's Saturday & Sunday
  if (day === 6 && now.getHours() >= 18) {
    daysUntilSat = 7;
  } else if (day === 0) {
    daysUntilSat = 6;
  }
  let nextSat = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilSat, 17, 30, 0);
  if (nextSat.getTime() < minSat.getTime()) {
    nextSat = minSat;
  }
  const nextSun = new Date(nextSat.getFullYear(), nextSat.getMonth(), nextSat.getDate() + 1, 17, 30, 0);
  const fullMonths = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const satM = fullMonths[nextSat.getMonth()];
  const sunM = fullMonths[nextSun.getMonth()];
  const satDay = nextSat.getDate();
  const sunDay = nextSun.getDate();
  const year = nextSat.getFullYear();
  const isSameMonth = satM === sunM;
  const dateRange = isSameMonth ? (satM + " " + satDay + " & " + sunDay + ", " + year) : (satM + " " + satDay + " & " + sunM + " " + sunDay + ", " + year);
  return dateRange + " (Saturday & Sunday)";
}

function handleWhatsAppIncoming(body) {
  const message = body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
  if (!message || !message.text?.body) return;

  const rawText = message.text.body;
  const textReceived = rawText.toLowerCase().trim();
  const phone = message.from;

  // 1. UPSCALE WORKSHOP LOGIC (Chennai Offline)
  if (textReceived.includes("business generative model") || textReceived.includes("upscale")) {
    const posterUrl = "https://course.techtycoon.in/images/upscale_offline_banner.png"; 
    sendWhatsAppImage(phone, posterUrl, "Level-2 Offline AI Workshop (Chennai)");
    
    let welcomeMsg = "Welcome! 🎉 Your registration is confirmed for the Offline AI Workshop in Chennai.\n\n";
    welcomeMsg += `📅 Date: October 2nd week 2026 (Sunday)\n🕒 Time: 9:00 AM — 5:30 PM\n📍 Location: Vestin Park Hotel, Egmore\n\n`;
    welcomeMsg += "Please join our official WhatsApp Community for updates:\nhttps://chat.whatsapp.com/EpsuzpxGz6F98ml2GUBejC\n\n";
    welcomeMsg += "If you have any doubts, feel free to call or WhatsApp us at +91 63792 09689.";
    
    sendWhatsAppText(phone, welcomeMsg);
    return;
  } 

  // 2. CLAUDE MASTERCLASS LOGIC
  if (textReceived.includes("claude")) {
    const posterUrl = "https://course.techtycoon.in/claude_masterclass/images/poster.jpg"; 
    sendWhatsAppImage(phone, posterUrl, "Claude MasterClass 2026");

    let isOfflineMsg = textReceived.includes("offline") || textReceived.includes("in-person") || textReceived.includes("chennai");

    if (isOfflineMsg) {
      let welcomeMsg = "Welcome! 🎉 Your registration is confirmed for the Claude MasterClass (In-Person Workshop).\n\n";
      welcomeMsg += `📍 Venue: Vestin Park Hotel, Egmore, Chennai\n`;
      welcomeMsg += `📅 Date: September 6th, 2026 (Sunday • Full Day)\n`;
      welcomeMsg += `🕒 Time: 9:00 AM – 5:30 PM IST\n`;
      welcomeMsg += `🍱 Luxury Buffet Lunch & High Tea Included\n`;
      welcomeMsg += `💻 Bring your laptop with internet connectivity\n\n`;
      welcomeMsg += "Please join our exclusive In-Person WhatsApp Community below for venue instructions & updates:\n" + WHATSAPP_CONFIG.WA_GROUP_LINK_CLAUDE_OFFLINE + "\n\n";
      welcomeMsg += "If you have any doubts, feel free to call or WhatsApp us at +91 63792 09689.";
      
      sendWhatsAppText(phone, welcomeMsg);
    } else {
      let welcomeMsg = "Welcome! 🎉 Your registration is confirmed for the Claude MasterClass (Online Live Session).\n\n";
      welcomeMsg += `📍 Platform: Online Live Classroom\n`;
      welcomeMsg += `📅 Date: ${getUpcomingClaudeWeekend()}\n`;
      welcomeMsg += `🕒 Time: 5:30 PM – 8:30 PM IST\n\n`;
      welcomeMsg += "Please join our exclusive Online WhatsApp Community below to receive session links:\n" + WHATSAPP_CONFIG.WA_GROUP_LINK_CLAUDE_ONLINE + "\n\n";
      welcomeMsg += "If you have any doubts, feel free to call or WhatsApp us at +91 63792 09689.";
      
      sendWhatsAppText(phone, welcomeMsg);
    }
    return;
  }

  // 3. AI FILMMAKING & VIDEO GENERATION LIVE WEBINAR LOGIC
  if (
    textReceived.includes("filmmaking") ||
    textReceived.includes("film making") ||
    textReceived.includes("video generation") ||
    textReceived.includes("logo animation") ||
    textReceived.includes("avatar creation")
  ) {
    let sessionDate = getNextSundaySession(new Date()).toDateString();
    let sessionTime = "10:00 AM – 1:00 PM IST (3 Hours)";
    const match = rawText.match(/on\s+(.+?)\s+at\s+(.+)$/i);
    if (match) {
      sessionDate = match[1].trim();
      sessionTime = match[2].trim();
    }
    const orderMatch = rawText.match(/(order_[A-Za-z0-9]+)/i);
    const extractedOrderId = orderMatch ? orderMatch[1] : "";

    if (WHATSAPP_CONFIG.POSTER_URL_FILMMAKING) {
      sendWhatsAppImage(
        phone,
        WHATSAPP_CONFIG.POSTER_URL_FILMMAKING,
        "3-Hours AI Filmmaking & Video Generation Live Webinar"
      );
    }

    let welcomeMsg = "Welcome! 🎬 Your registration is confirmed for the 3-Hours AI Filmmaking & Video Generation Live Webinar (Basic & Foundation Session).\n\n";
    welcomeMsg += `📅 Date: ${sessionDate} (Sunday Morning)\n`;
    welcomeMsg += `🕒 Time: ${sessionTime}\n`;
    welcomeMsg += `📚 Modules: 1. AI Logo Animation | 2. AI Avatar Creation | 3. AI Video Generation\n\n`;
    welcomeMsg += "Please join our exclusive WhatsApp Community below to receive the live session link & materials:\n" + WHATSAPP_CONFIG.WA_GROUP_LINK_FILMMAKING + "\n\n";
    welcomeMsg += "If you have any doubts, feel free to call or WhatsApp us at +91 63792 09689.";

    sendWhatsAppText(phone, welcomeMsg);

    // Sync "CHATTED ✅" status back to AI Filmmaking Google Sheet
    if (WHATSAPP_CONFIG.AI_FILMMAKING_WEBHOOK_URL) {
      try {
        UrlFetchApp.fetch(WHATSAPP_CONFIG.AI_FILMMAKING_WEBHOOK_URL, {
          method: "post",
          contentType: "application/json",
          payload: JSON.stringify({
            action: "markWhatsappChatted",
            orderId: extractedOrderId,
            phone: phone
          }),
          muteHttpExceptions: true
        });
      } catch (syncErr) {
        writeToLogs("WA_FILMMAKING_SYNC_WARN", syncErr.message);
      }
    }
    return;
  }

  // 4. AI SECRETS REVEALED & ALL 4 LANDING PAGES (ai-business, ai_working_professional, ai_student, ai_teacher)
  const isAiMasterclassMsg = textReceived.includes("secret") || 
                             textReceived.includes("reveal") || 
                             textReceived.includes("ai masterclass") || 
                             textReceived.includes("ai secrets") || 
                             textReceived.includes("masterclass") || 
                             textReceived.includes("ai for business") ||
                             textReceived.includes("ai-business") ||
                             textReceived.includes("ai for teacher") ||
                             textReceived.includes("ai-teacher") ||
                             textReceived.includes("ai_teacher") ||
                             textReceived.includes("working professional") ||
                             textReceived.includes("ai_working_professional") ||
                             textReceived.includes("career development") ||
                             textReceived.includes("ai for student") ||
                             textReceived.includes("ai-student") ||
                             textReceived.includes("ai_student") ||
                             textReceived.includes("career guidance") ||
                             textReceived.includes("completed registration") || 
                             textReceived.includes("complete the registration") || 
                             textReceived.includes("registration details") || 
                             textReceived.includes("tech tycoon team");

  if (isAiMasterclassMsg) {
    // Extract Order ID if present in the message
    const orderMatch = rawText.match(/(order_[A-Za-z0-9]+)/i);
    const extractedOrderId = orderMatch ? orderMatch[1] : "";

    // Detect selected track from message text (4 tracks: Business, Working Professionals, Students, Teachers)
    const trackInfo = resolveAiMasterclassTrackInfo(rawText, "", "");

    const scheduleLine = trackInfo.isFixedFriday
      ? "\uD83D\uDCC5 Schedule: Every Friday Evening (5:30 PM - 8:30 PM IST)"
      : (trackInfo.trackName === "AI for Teachers"
        ? "\uD83D\uDCC5 Schedule: Date To Be Announced • 5:30 PM – 8:30 PM IST (Confirmed Date & Live Link Announced in WhatsApp Community)"
        : "\uD83D\uDCC5 Schedule: Upcoming Batch (Confirmed Date & Live Link Announced in WhatsApp Community)");

    // Send the official AI Secrets Revealed banner poster
    sendWhatsAppImage(phone, WHATSAPP_CONFIG.POSTER_URL, "AI Secrets Revealed Masterclass — " + trackInfo.trackName);
    
    let welcomeMsg = "Welcome! \uD83C\uDF89 Your registration is confirmed for *AI Secrets Revealed Masterclass (" + trackInfo.trackName + ")*.\n\n";
    welcomeMsg += scheduleLine + "\n\n";
    welcomeMsg += "Join your dedicated WhatsApp Community for session links & updates:\n" + trackInfo.whatsappLink + "\n\n";
    welcomeMsg += "Need help? WhatsApp / Call: +91 63792 09689";
    
    sendWhatsAppText(phone, welcomeMsg);

    // Mark attendee as CHATTED in their specific Google Sheet tab
    markWhatsappChatted(extractedOrderId, phone);
    return;
  }
}

// ------------------------------------------------------------
// 4. DUAL GST INVOICE: OUR PDF BLOB + FUNNELSDONE API v2 SYNC
// ------------------------------------------------------------
const TOTAL_TO_EXACT_BASE_MAP = {
  99: 83.90,
  117: 99,
  299: 253.39,
  471: 399,
  499: 422.88,
  589: 499,
  799: 677.12,
  943: 799,
  1179: 999,
  1769: 1499,
  2359: 1999,
  2949: 2499,
  2950: 2500,
  3539: 2999,
  4130: 3500,
  5899: 4999,
  8259: 6999,
  11799: 9999,
  17699: 14999
};

function getInvoiceAccountingBreakdown(totalAmount) {
  const total = Math.max(1, Math.round(Number(totalAmount) || 117));
  if (total === 1) {
    return { isTest: true, baseAmt: 1, cgst: 0, sgst: 0, totalGst: 0, roundOff: 0, total: 1 };
  }
  const baseAmt = TOTAL_TO_EXACT_BASE_MAP[total] !== undefined
    ? TOTAL_TO_EXACT_BASE_MAP[total]
    : Math.round((total / 1.18) * 100) / 100;
  const cgst = Math.round(baseAmt * 0.09 * 100) / 100;
  const sgst = Math.round(baseAmt * 0.09 * 100) / 100;
  const totalGst = Math.round((cgst + sgst) * 100) / 100;
  const roundOff = Math.round((total - (baseAmt + totalGst)) * 100) / 100;
  return { isTest: false, baseAmt: baseAmt, cgst: cgst, sgst: sgst, totalGst: totalGst, roundOff: roundOff, total: total };
}

function numberToIndianRupeesWords(amount) {
  const num = Math.round(Math.max(0, Number(amount) || 0));
  if (num === 0) return "Indian Rupees Zero Only";
  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  function twoDigit(n) {
    if (n < 20) return ones[n];
    return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
  }
  function threeDigit(n) {
    const h = Math.floor(n / 100);
    const rem = n % 100;
    let res = h > 0 ? ones[h] + " Hundred" : "";
    if (rem > 0) res += (res ? " and " : "") + twoDigit(rem);
    return res;
  }
  let rem = num;
  const parts = [];
  const crore = Math.floor(rem / 10000000); rem %= 10000000;
  if (crore > 0) parts.push(threeDigit(crore) + " Crore");
  const lakh = Math.floor(rem / 100000); rem %= 100000;
  if (lakh > 0) parts.push(twoDigit(lakh) + " Lakh");
  const thousand = Math.floor(rem / 1000); rem %= 1000;
  if (thousand > 0) parts.push(twoDigit(thousand) + " Thousand");
  if (rem > 0) parts.push(threeDigit(rem));
  return "Indian Rupees " + parts.join(" ") + " Only";
}

function appendToGstSalesRegister(invNumber, dateStr, customerName, customerEmail, customerPhone, courseName, acct, paymentId, orderId) {
  try {
    if (acct && acct.isTest) {
      if (typeof writeToLogs === "function") {
        writeToLogs("GST_SALES_REGISTER_SKIP", "Test transaction for " + customerEmail + " skipped from GST Sales Register.");
      }
      return;
    }
    let ss = null;
    try { ss = SpreadsheetApp.getActiveSpreadsheet(); } catch (e) {}
    if (!ss && typeof SPREADSHEET_ID !== "undefined" && SPREADSHEET_ID) {
      try { ss = SpreadsheetApp.openById(SPREADSHEET_ID); } catch (e) {}
    }
    if (!ss) return;
    assertSpreadsheetIsolation(ss);
    let gstSheet = ss.getSheetByName("GST_Sales_Register");
    if (!gstSheet) {
      gstSheet = ss.insertSheet("GST_Sales_Register");
      const headers = [
        "Invoice Date", "Invoice Number", "Customer Name", "Customer Email", "Customer Phone",
        "Place of Supply", "Supply Type", "Reverse Charge (RCM)", "SAC Code", "Description of Service",
        "Taxable Base Value (INR)", "CGST Rate (%)", "CGST Amount (INR)", "SGST Rate (%)", "SGST Amount (INR)",
        "Round Off (INR)", "Total Invoice Value (INR)", "Razorpay Payment ID", "Razorpay Order ID"
      ];
      gstSheet.appendRow(headers);
      gstSheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#e0e7ff");
      gstSheet.setFrozenRows(1);
    }

    // Deduplication: Verify invoice number and payment ID are not already recorded
    const existingRows = gstSheet.getDataRange().getValues();
    const cleanPayId = String(paymentId || "").replace(/^'/, "").trim();
    const cleanInvNo = String(invNumber || "").trim();
    for (let r = 1; r < existingRows.length; r++) {
      const rowInvNo = String(existingRows[r][1] || "").trim();
      const rowPayId = String(existingRows[r][17] || "").replace(/^'/, "").trim();
      if ((cleanPayId && rowPayId === cleanPayId) || (cleanInvNo && rowInvNo === cleanInvNo)) {
        return; // Already recorded, do not duplicate row in sales register
      }
    }

    gstSheet.appendRow([
      dateStr,
      invNumber,
      sanitizeCell(customerName || "Learner"),
      sanitizeCell(customerEmail || ""),
      "'" + String(customerPhone || "").replace(/[^\d+\-\s]/g, ""),
      "33-Tamil Nadu",
      "B2C Intra-State",
      "No",
      FUNNELSDONE_CONFIG.COMPANY_SAC,
      sanitizeCell(courseName || "AI Training Program"),
      acct.baseAmt,
      acct.isTest ? 0 : 9,
      acct.cgst,
      acct.isTest ? 0 : 9,
      acct.sgst,
      acct.roundOff,
      acct.total,
      sanitizeCell(paymentId || "PAID"),
      sanitizeCell(orderId || "")
    ]);
  } catch (regErr) {}
}

function generateOurGstInvoicePdfBlob(customerName, customerEmail, customerPhone, courseName, totalAmount, paymentId, orderId, invoiceNo) {
  const acct = getInvoiceAccountingBreakdown(totalAmount);
  const baseAmt = acct.baseAmt;
  const cgst = acct.cgst;
  const sgst = acct.sgst;
  const total = acct.total;
  const amountInWords = numberToIndianRupeesWords(total);
  const roundOffSign = acct.roundOff >= 0 ? "+" : "-";
  const roundOffAbs = Math.abs(acct.roundOff).toFixed(2);
  if (!invoiceNo || typeof invoiceNo !== "string" || !invoiceNo.trim()) {
    if (typeof writeToLogs === "function") {
      writeToLogs("INVOICE_PDF_FAILED", "Cannot generate Tax Invoice PDF without authoritative invoice number for " + paymentId);
    }
    throw new Error("INVOICE_NUMBER_ALLOCATION_FAILED: Missing authoritative invoice number for PDF generation.");
  }
  const invNumber = String(invoiceNo).trim();
  const dateStr = Utilities.formatDate(new Date(), "Asia/Kolkata", "dd MMM yyyy");

  // Automatically record in GST_Sales_Register sheet tab for monthly GSTR-1 & GSTR-3B filing
  appendToGstSalesRegister(invNumber, dateStr, customerName, customerEmail, customerPhone, courseName, acct, paymentId, orderId);

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; margin: 18px; font-size: 11.5px; }
    .box { border: 1px solid #cbd5e1; border-radius: 10px; padding: 22px; }
    .header { border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 16px; width: 100%; }
    .badge { background: #eff6ff; border: 1px solid #bfdbfe; color: #1d4ed8; font-weight: bold; padding: 3px 8px; border-radius: 4px; font-family: monospace; font-size: 10.5px; }
    .pan { background: #f8fafc; border: 1px solid #cbd5e1; color: #334155; font-weight: bold; padding: 3px 8px; border-radius: 4px; font-family: monospace; font-size: 10.5px; margin-left: 6px; }
    .paid { background: #dcfce7; color: #15803d; font-weight: bold; padding: 4px 10px; border-radius: 12px; font-size: 10.5px; }
    table.items { width: 100%; border-collapse: collapse; margin: 14px 0; }
    table.items th { background: #0f172a; color: #ffffff; padding: 8px; text-align: left; font-size: 10px; text-transform: uppercase; }
    table.items td { padding: 9px 8px; border-bottom: 1px solid #e2e8f0; }
    .right { text-align: right; font-family: monospace; }
  </style></head><body><div class="box">
    <table class="header"><tr>
      <td>
        <h2 style="margin:0 0 4px 0;font-size:15px;">${FUNNELSDONE_CONFIG.COMPANY_NAME}</h2>
        <div style="color:#475569;line-height:1.4;">No. 31, Ramalinga Nagar, Madipakkam, Chennai, Tamil Nadu - 600091<br/>State: Tamil Nadu (Code: 33) | Mobile: +91 ${FUNNELSDONE_CONFIG.COMPANY_PHONE} | Web: ${FUNNELSDONE_CONFIG.COMPANY_WEBSITE}</div>
        <div style="margin-top:6px;">
          <span class="badge">GSTIN: ${FUNNELSDONE_CONFIG.COMPANY_GSTIN}</span>
          <span class="pan">PAN: AAZFT9667P</span>
          <span class="pan">SAC: ${FUNNELSDONE_CONFIG.COMPANY_SAC}</span>
        </div>
      </td>
      <td style="text-align:right;vertical-align:top;">
        <h1 style="margin:0;font-size:19px;">TAX INVOICE</h1>
        <div style="color:#64748b;font-size:9.5px;margin-bottom:6px;">ORIGINAL FOR RECIPIENT (RULE 46 CGST RULES)</div>
        <span class="paid">PAID</span>
      </td>
    </tr></table>
    <table style="width:100%;margin-bottom:14px;"><tr>
      <td style="width:50%;vertical-align:top;background:#f8fafc;padding:10px;border-radius:6px;border:1px solid #e2e8f0;">
        <strong style="color:#64748b;font-size:9.5px;text-transform:uppercase;">Billed To (Recipient Details)</strong><br/>
        <strong>${sanitizeCell(customerName || "Learner")}</strong><br/>
        Email: ${sanitizeCell(customerEmail || "")}<br/>
        Phone: ${sanitizeCell(customerPhone || "")}<br/>
        <strong>Place of Supply:</strong> Tamil Nadu (State Code: 33)<br/>
        <strong>Supply Type:</strong> Intra-State Supply (B2C)
      </td>
      <td style="width:50%;vertical-align:top;background:#f8fafc;padding:10px;border-radius:6px;border:1px solid #e2e8f0;">
        <strong style="color:#64748b;font-size:9.5px;text-transform:uppercase;">Invoice & Statutory Details</strong><br/>
        <strong>Invoice No:</strong> ${invNumber}<br/>
        <strong>Invoice Date:</strong> ${dateStr}<br/>
        <strong>Payment ID:</strong> ${sanitizeCell(paymentId || "PAID")}<br/>
        <strong>Order Ref:</strong> ${sanitizeCell(orderId || "")}<br/>
        <strong>Reverse Charge (RCM):</strong> No | <strong>Mode:</strong> Razorpay
      </td>
    </tr></table>
    <table class="items">
      <thead><tr><th>#</th><th>Description of Service</th><th>SAC</th><th class="right">Taxable Value</th><th class="right">CGST (9%)</th><th class="right">SGST (9%)</th><th class="right">Total (INR)</th></tr></thead>
      <tbody><tr>
        <td>1</td>
        <td><strong>${sanitizeCell(courseName || "AI Training Program")}</strong><br/><span style="color:#64748b;font-size:9.5px;">Commercial Training & Coaching Services</span></td>
        <td>${FUNNELSDONE_CONFIG.COMPANY_SAC}</td>
        <td class="right">Rs. ${baseAmt.toFixed(2)}</td>
        <td class="right">Rs. ${cgst.toFixed(2)}</td>
        <td class="right">Rs. ${sgst.toFixed(2)}</td>
        <td class="right">Rs. ${(baseAmt + acct.totalGst).toFixed(2)}</td>
      </tr></tbody>
    </table>
    <table style="width:100%;border-collapse:collapse;"><tr>
      <td style="width:52%;vertical-align:top;padding-right:14px;">
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:10px;">
          <div style="font-size:9.5px;color:#64748b;text-transform:uppercase;font-weight:bold;">Total Invoice Amount in Words</div>
          <div style="font-weight:bold;color:#0f172a;margin-top:3px;">${amountInWords}</div>
          <div style="margin-top:6px;font-size:9.5px;color:#64748b;">
            • Tax is not payable on Reverse Charge basis (RCM: No).<br/>
            • Rounded off to nearest Rupee u/s 170 of the CGST Act, 2017.
          </div>
        </div>
      </td>
      <td style="width:48%;vertical-align:top;">
        <table style="width:100%;border-collapse:collapse;">
          <tr><td style="padding:4px 0;border-bottom:1px solid #e2e8f0;">Taxable Base Amount:</td><td class="right" style="padding:4px 0;border-bottom:1px solid #e2e8f0;">Rs. ${baseAmt.toFixed(2)}</td></tr>
          <tr><td style="padding:4px 0;border-bottom:1px solid #e2e8f0;">Add: CGST (9%):</td><td class="right" style="padding:4px 0;border-bottom:1px solid #e2e8f0;">+ Rs. ${cgst.toFixed(2)}</td></tr>
          <tr><td style="padding:4px 0;border-bottom:1px solid #e2e8f0;">Add: SGST (9%):</td><td class="right" style="padding:4px 0;border-bottom:1px solid #e2e8f0;">+ Rs. ${sgst.toFixed(2)}</td></tr>
          ${acct.roundOff !== 0 ? `<tr><td style="padding:4px 0;border-bottom:1px solid #e2e8f0;">Round Off (Sec 170 CGST Act):</td><td class="right" style="padding:4px 0;border-bottom:1px solid #e2e8f0;">${roundOffSign} Rs. ${roundOffAbs}</td></tr>` : ""}
          <tr><td style="padding:7px 0;font-weight:bold;font-size:12.5px;">Total Invoice Value (INR):</td><td class="right" style="padding:7px 0;font-weight:bold;font-size:12.5px;">Rs. ${total.toFixed(2)}</td></tr>
        </table>
      </td>
    </tr></table>
    <table style="width:100%;margin-top:16px;padding-top:10px;border-top:1px dashed #cbd5e1;font-size:9.5px;color:#64748b;"><tr>
      <td>Certified that the particulars given above are true and correct.<br/>This is a computer-generated GST Tax Invoice and requires no physical signature.</td>
      <td style="text-align:right;">For <strong>${FUNNELSDONE_CONFIG.COMPANY_NAME}</strong><br/><br/><strong style="color:#0f172a;">Authorised Signatory</strong></td>
    </tr></table>
  </div></body></html>`;

  const cleanFileNo = invNumber.replace(/[^A-Za-z0-9_-]/g, "_");
  return Utilities.newBlob(html, "text/html", "Invoice.html").getAs("application/pdf").setName("GST_Tax_Invoice_" + cleanFileNo + ".pdf");
}

function syncInvoiceWithFunnelsDone(customerName, customerEmail, customerPhone, courseName, totalAmount, paymentId, orderId) {
  const cleanPayId = String(paymentId || "").trim();
  const props = PropertiesService.getScriptProperties();

  // Staging isolation: Mock invoice adapter active by default in staging
  if (isMockInvoiceAdapterEnabled()) {
    const mockInvNum = "STAGE-INV-" + (cleanPayId.replace(/\D/g, "").slice(-4) || "1001");
    Logger.log("MOCK_INVOICE_ADAPTER: Staging mock invoice generated: " + mockInvNum);
    if (typeof writeToLogs === "function") {
      writeToLogs("MOCK_INVOICE_ADAPTER", "Mock invoice generated: " + mockInvNum);
    }
    if (props && cleanPayId) {
      props.setProperty("INVOICE_STATE_" + cleanPayId, "RESOLVED");
      props.setProperty("VERIFIED_INV_" + cleanPayId, mockInvNum);
    }
    return mockInvNum;
  }

  // Authorized live ₹1 test payment isolation:
  if (isAuthorizedLiveTest(customerEmail, totalAmount)) {
    const mockInvNum = "TEST-TT/26-27/" + (cleanPayId.replace(/\D/g, "").slice(-4) || "1001");
    Logger.log("AUTHORIZED_TEST_PAYMENT: Live test payment processed with test invoice: " + mockInvNum);
    if (typeof writeToLogs === "function") {
      writeToLogs("AUTHORIZED_TEST_PAYMENT", "Live test invoice generated: " + mockInvNum);
    }
    if (props && cleanPayId) {
      props.setProperty("INVOICE_STATE_" + cleanPayId, "RESOLVED");
      props.setProperty("VERIFIED_INV_" + cleanPayId, mockInvNum);
    }
    return mockInvNum;
  }

  // 0. Pre-check: If invoice request was already initiated and timed out / pending, avoid creating duplicate
  if (props && cleanPayId) {
    const invoiceState = props.getProperty("INVOICE_STATE_" + cleanPayId);
    if (invoiceState === "UNCERTAIN_INVOICE_PENDING" || invoiceState === "INVOICE_REQUEST_PENDING") {
      writeToLogs("INVOICE_RECOVERY", "Detected previous uncertain invoice state for payment " + cleanPayId + ". Attempting idempotent lookup.");
      const cachedInv = props.getProperty("VERIFIED_INV_" + cleanPayId);
      if (cachedInv) {
        try {
          const parsed = JSON.parse(cachedInv);
          if (parsed && parsed.invoiceNumber) return parsed.invoiceNumber;
        } catch (e) {}
      }
    }
  }

  try {
    const headers = {
      "Authorization": "Bearer " + FUNNELSDONE_CONFIG.PIT_TOKEN,
      "Version": FUNNELSDONE_CONFIG.API_VERSION,
      "Content-Type": "application/json",
      "Accept": "application/json"
    };

    let cleanPhone = String(customerPhone || "").replace(/\D/g, "");
    if (cleanPhone.length === 10) cleanPhone = "+91" + cleanPhone;
    else if (cleanPhone.length > 10 && !cleanPhone.startsWith("+")) cleanPhone = "+" + cleanPhone;

    // 1. Upsert Contact in FunnelsDone
    const contactPayload = {
      locationId: FUNNELSDONE_CONFIG.LOCATION_ID,
      name: customerName || "Learner",
      email: customerEmail || "",
      phone: cleanPhone,
      tags: ["masterclass_paid", "gst_invoice_issued"]
    };
    const contactRes = UrlFetchApp.fetch(FUNNELSDONE_CONFIG.API_BASE + "/contacts/upsert", {
      method: "post",
      headers: headers,
      payload: JSON.stringify(contactPayload),
      muteHttpExceptions: true
    });
    const contactJson = JSON.parse(contactRes.getContentText() || "{}");
    const contactId = contactJson.contact && contactJson.contact.id ? contactJson.contact.id : null;
    if (!contactId) {
      writeToLogs("FUNNELSDONE_CONTACT_ERR", contactRes.getContentText());
      return null;
    }

    // 1b. Check if an invoice for this contact and paymentId already exists on FunnelsDone
    const currentInvState = props && cleanPayId ? props.getProperty("INVOICE_STATE_" + cleanPayId) : "";
    if (props && cleanPayId && (currentInvState === "UNCERTAIN_INVOICE_PENDING" || currentInvState === "INVOICE_REQUEST_PENDING")) {
      try {
        const queryRes = UrlFetchApp.fetch(
          FUNNELSDONE_CONFIG.API_BASE + "/invoices/?altId=" + FUNNELSDONE_CONFIG.LOCATION_ID + "&altType=location&contactId=" + encodeURIComponent(contactId),
          { method: "get", headers: headers, muteHttpExceptions: true }
        );
        if (queryRes.getResponseCode() === 200) {
          const listJson = JSON.parse(queryRes.getContentText() || "{}");
          const invoices = listJson.invoices || [];
          const candidateMatches = [];

          for (let k = 0; k < invoices.length; k++) {
            const inv = invoices[k];
            if (!inv || typeof inv !== "object") continue;

            // 1. Authoritative Reference Check: Invoice ID and Invoice Number
            const invId = String(inv._id || inv.id || "").trim();
            const invNum = String(inv.invoiceNumber || "").trim();
            if (!invId || !invNum) {
              writeToLogs("INVOICE_VALIDATION_SKIP", "Candidate invoice missing authoritative ID or invoiceNumber: " + JSON.stringify(inv));
              continue;
            }

            // 2. Customer Identity Check: contactId must match if present
            const invContactId = String(inv.contactId || (inv.contact && inv.contact._id) || "").trim();
            if (invContactId && invContactId !== String(contactId).trim()) {
              writeToLogs("INVOICE_VALIDATION_SKIP", "Contact ID mismatch on invoice " + invId + ": received '" + invContactId + "', expected '" + contactId + "'");
              continue;
            }

            // 3. Stable Razorpay Payment Reference Check
            const invDump = JSON.stringify(inv);
            const payRefRegex = new RegExp("(?:Payment ID:\\s*|Ref:\\s*|paymentId[\"':\\s]+|\\b)" + cleanPayId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b");
            if (!payRefRegex.test(invDump)) {
              continue;
            }

            // 4. Expected Product / Course Name Check
            const invProductName = String(inv.name || inv.title || (inv.items && inv.items[0] && inv.items[0].name) || "").toLowerCase();
            if (invProductName.includes("claude") || invProductName.includes("bgm") || invProductName.includes("academy") || invProductName.includes("consulting") || invProductName.includes("professionals") || invProductName.includes("upscale") || invProductName.includes("filmmaking") || invProductName.includes("video generation")) {
              writeToLogs("INVOICE_VALIDATION_SKIP", "Course conflict on invoice " + invId + " for ai_masterclass: " + invProductName);
              continue;
            }

            // 5. Amount and Currency Check
            if (inv.currency && String(inv.currency).trim().toUpperCase() !== "INR") {
              writeToLogs("INVOICE_VALIDATION_SKIP", "Currency mismatch on invoice " + invId + ": " + inv.currency + " expected INR");
              continue;
            }
            const invAmount = inv.total !== undefined ? Number(inv.total) : (inv.amount !== undefined ? Number(inv.amount) : null);
            if (invAmount !== null && !isNaN(invAmount) && totalAmount) {
              const expectedAmt = Number(totalAmount);
              if (Math.abs(invAmount - expectedAmt) > 1.0) {
                writeToLogs("INVOICE_VALIDATION_SKIP", "Amount mismatch on invoice " + invId + ": " + invAmount + " expected " + expectedAmt);
                continue;
              }
            }

            // 6. Status check: Void or cancelled invoices cannot be recovered
            const invStatus = String(inv.status || "").toLowerCase();
            if (invStatus === "void" || invStatus === "cancelled" || invStatus === "deleted") {
              writeToLogs("INVOICE_VALIDATION_SKIP", "Invoice " + invId + " has void/cancelled status: " + invStatus);
              continue;
            }

            candidateMatches.push(inv);
          }

          if (candidateMatches.length === 1) {
            const singleInv = candidateMatches[0];
            const matchedNo = singleInv.invoiceNumberPrefix ? (singleInv.invoiceNumberPrefix + singleInv.invoiceNumber) : ("TT/26-27/" + singleInv.invoiceNumber);
            writeToLogs("INVOICE_RECOVERED", "Found exactly one verified invoice " + matchedNo + " for payment " + cleanPayId);
            props.setProperty("INVOICE_STATE_" + cleanPayId, "RESOLVED");
            props.setProperty("VERIFIED_INV_" + cleanPayId, matchedNo);
            return matchedNo;
          } else if (candidateMatches.length > 1) {
            writeToLogs("AMBIGUOUS_INVOICE_MATCH", "Found " + candidateMatches.length + " candidate invoices for payment " + cleanPayId + ". Retaining uncertain state.");
            props.setProperty("INVOICE_STATE_" + cleanPayId, "UNCERTAIN_INVOICE_PENDING");
            return null; // Ambiguous: do NOT create duplicate, hold for reconciliation
          } else {
            writeToLogs("ZERO_INVOICE_MATCH", "Zero matching invoices found for payment " + cleanPayId + ". Retaining uncertain state.");
            props.setProperty("INVOICE_STATE_" + cleanPayId, "UNCERTAIN_INVOICE_PENDING");
            return null; // Zero matches: do NOT blindly create a second invoice, retain uncertain state!
          }
        } else {
          writeToLogs("INVOICE_LOOKUP_FAILED", "FunnelsDone lookup HTTP " + queryRes.getResponseCode() + ". Retaining uncertain state.");
          props.setProperty("INVOICE_STATE_" + cleanPayId, "UNCERTAIN_INVOICE_PENDING");
          return null;
        }
      } catch (qErr) {
        writeToLogs("INVOICE_LOOKUP_WARN", "Failed to query existing FunnelsDone invoices: " + qErr.message);
        props.setProperty("INVOICE_STATE_" + cleanPayId, "UNCERTAIN_INVOICE_PENDING");
        return null;
      }
    }

    // 2. Get Next Invoice Number from FunnelsDone
    const numRes = UrlFetchApp.fetch(
      FUNNELSDONE_CONFIG.API_BASE + "/invoices/generate-invoice-number?altId=" + FUNNELSDONE_CONFIG.LOCATION_ID + "&altType=location",
      { method: "get", headers: headers, muteHttpExceptions: true }
    );
    const numJson = JSON.parse(numRes.getContentText() || "{}");
    const rawInvNum = numJson ? (numJson.invoiceNumber || (numJson.invoice && numJson.invoice.invoiceNumber)) : null;
    if (!rawInvNum || (typeof rawInvNum !== "string" && typeof rawInvNum !== "number") || !String(rawInvNum).trim()) {
      writeToLogs("INVOICE_NUM_ALLOC_FAILED", "Authoritative invoice number allocation failed from FunnelsDone for " + cleanPayId + ". Response: " + numRes.getContentText());
      throw new Error("INVOICE_NUMBER_ALLOCATION_FAILED: FunnelsDone returned missing or malformed sequence number.");
    }
    const nextInvoiceNumber = String(rawInvNum).trim();

    // 3. Create Draft Invoice in FunnelsDone with 9% CGST + 9% SGST
    const acct = getInvoiceAccountingBreakdown(totalAmount);
    const total = acct.total;
    const isTest = acct.isTest;
    const baseAmt = acct.baseAmt;
    const todayStr = Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd");

    const createPayload = {
      altId: FUNNELSDONE_CONFIG.LOCATION_ID,
      altType: "location",
      name: courseName || "AI-Secret Revealed",
      title: "TAX INVOICE",
      currency: "INR",
      invoiceNumber: nextInvoiceNumber,
      invoiceNumberPrefix: "TT/26-27/",
      issueDate: todayStr,
      dueDate: todayStr,
      liveMode: true,
      businessDetails: {
        name: FUNNELSDONE_CONFIG.COMPANY_NAME,
        logoUrl: FUNNELSDONE_CONFIG.COMPANY_LOGO,
        phoneNo: FUNNELSDONE_CONFIG.COMPANY_PHONE,
        website: FUNNELSDONE_CONFIG.COMPANY_WEBSITE,
        address: {
          addressLine1: FUNNELSDONE_CONFIG.ADDRESS_LINE1,
          city: FUNNELSDONE_CONFIG.CITY,
          state: FUNNELSDONE_CONFIG.STATE,
          countryCode: "IN",
          postalCode: FUNNELSDONE_CONFIG.POSTAL_CODE
        },
        customValues: ["GSTIN: " + FUNNELSDONE_CONFIG.COMPANY_GSTIN]
      },
      contactDetails: {
        id: contactId,
        name: customerName || "Learner",
        email: customerEmail || "",
        phoneNo: cleanPhone,
        address: { countryCode: "IN", state: "TAMILNADU" }
      },
      items: [
        {
          name: courseName || "AI-Secret Revealed",
          description: "SAC: " + FUNNELSDONE_CONFIG.COMPANY_SAC + " | Razorpay Payment ID: " + (paymentId || ""),
          currency: "INR",
          amount: baseAmt,
          qty: 1,
          taxes: isTest ? [] : [
            { _id: "6ace04c180d27cc259dfb0bf", name: "CGST", rate: 9, calculation: "exclusive", description: "Central GST (9%)" },
            { _id: "6ace04e8460064d4e48c5d10", name: "SGST", rate: 9, calculation: "exclusive", description: "State GST - Tamil Nadu (9%)" }
          ]
        }
      ],
      discount: { type: "percentage", value: 0 },
      sentTo: {
        email: customerEmail ? [customerEmail] : [],
        phoneNo: cleanPhone ? [cleanPhone] : []
      }
    };

    // Mark pending request state before calling external creation endpoint
    if (props && cleanPayId) {
      props.setProperty("INVOICE_STATE_" + cleanPayId, "INVOICE_REQUEST_PENDING");
    }

    const invRes = UrlFetchApp.fetch(FUNNELSDONE_CONFIG.API_BASE + "/invoices/", {
      method: "post",
      headers: headers,
      payload: JSON.stringify(createPayload),
      muteHttpExceptions: true
    });
    const invJson = JSON.parse(invRes.getContentText() || "{}");
    const invoiceId = invJson._id || (invJson.invoice && invJson.invoice._id);
    if (!invoiceId) {
      writeToLogs("FUNNELSDONE_INV_ERR", invRes.getContentText());
      if (props && cleanPayId) {
        props.deleteProperty("INVOICE_STATE_" + cleanPayId);
      }
      return null;
    }

    // 4. Record Payment on FunnelsDone Invoice so it is immediately marked PAID
    const recordPayload = {
      altId: FUNNELSDONE_CONFIG.LOCATION_ID,
      altType: "location",
      mode: "other",
      amount: invJson.total || total,
      notes: "Paid via Razorpay | Payment ID: " + (paymentId || "") + " | Order ID: " + (orderId || ""),
      fulfilledAt: new Date().toISOString()
    };
    const payRes = UrlFetchApp.fetch(FUNNELSDONE_CONFIG.API_BASE + "/invoices/" + invoiceId + "/record-payment", {
      method: "post",
      headers: headers,
      payload: JSON.stringify(recordPayload),
      muteHttpExceptions: true
    });
    writeToLogs("FUNNELSDONE_INVOICE_PAID", "Invoice TT/26-27/" + nextInvoiceNumber + " (" + invoiceId + ") recorded: " + payRes.getResponseCode());
    
    if (props && cleanPayId) {
      props.setProperty("INVOICE_STATE_" + cleanPayId, "RESOLVED");
    }
    return "TT/26-27/" + nextInvoiceNumber;
  } catch (err) {
    writeToLogs("FUNNELSDONE_SYNC_ERROR", err.message);
    if (props && cleanPayId) {
      props.setProperty("INVOICE_STATE_" + cleanPayId, "UNCERTAIN_INVOICE_PENDING");
    }
    return null;
  }
}

function resolveAiMasterclassTrackInfo(selectedTrack, sessionDate, sessionTime) {
  const raw = String(selectedTrack || "").trim();
  const lower = raw.toLowerCase();
  const dateLower = String(sessionDate || "").toLowerCase();

  if (lower.indexOf("cybersecurity") !== -1 || lower.indexOf("cyber security") !== -1 || lower.indexOf("ai_cybersecurity") !== -1) {
    return {
      trackName: "AI Cyber Security",
      isFixedFriday: false,
      whatsappLink: WHATSAPP_CONFIG.WA_GROUP_LINK_CYBERSECURITY,
      scheduleText: "Upcoming Batch — Confirmed Date & Live Link Announced in AI Cyber Security WhatsApp Community",
      subjectTag: "AI Cyber Security (Live Hands-on Masterclass)"
    };
  }
  if (lower.indexOf("vision board") !== -1 || lower.indexOf("vision_board") !== -1 || lower.indexOf("ai_vision_board") !== -1) {
    return {
      trackName: "AI Vision Board 2027",
      isFixedFriday: false,
      whatsappLink: WHATSAPP_CONFIG.WA_GROUP_LINK_VISION_BOARD,
      scheduleText: "Upcoming Batch — Confirmed Date & Live Link Announced in AI Vision Board 2027 WhatsApp Community",
      subjectTag: "AI Vision Board 2027 (Live Hands-on Masterclass)"
    };
  }
  if (lower.indexOf("ai agent") !== -1 || lower.indexOf("ai_agent") !== -1 || lower.indexOf("ai-agent") !== -1 || lower.indexOf("build your first ai agent") !== -1) {
    return {
      trackName: "Build Your First AI Agent",
      isFixedFriday: false,
      whatsappLink: WHATSAPP_CONFIG.WA_GROUP_LINK_AI_AGENT,
      scheduleText: "Upcoming Batch — Confirmed Date & Live Link Announced in AI-Agent Batch-101 WhatsApp Community",
      subjectTag: "Build Your First AI Agent (Live Hands-on Workshop)"
    };
  }
  if (lower.indexOf("teacher") !== -1 || lower.indexOf("professor") !== -1) {
    return {
      trackName: "AI for Teachers",
      isFixedFriday: false,
      whatsappLink: WHATSAPP_CONFIG.WA_GROUP_LINK_TEACHERS,
      scheduleText: "Session Date: To Be Announced • Timing: 5:30 PM – 8:30 PM IST (Confirmed Date & Live Link Announced in Teachers WhatsApp Community)",
      subjectTag: "AI for Teachers (5:30 PM – 8:30 PM IST)"
    };
  }
  if (lower.indexOf("student") !== -1 || lower.indexOf("career guidance") !== -1) {
    return {
      trackName: "AI for Students (Career Guidance with AI)",
      isFixedFriday: false,
      whatsappLink: WHATSAPP_CONFIG.WA_GROUP_LINK_STUDENTS,
      scheduleText: "Upcoming Batch — Confirmed Date & Live Link Announced in WhatsApp Community",
      subjectTag: "AI for Students — Career Guidance (Date Announced Soon)"
    };
  }
  if (lower.indexOf("working professional") !== -1 || lower.indexOf("working_professional") !== -1 || lower.indexOf("career development") !== -1 || lower.indexOf("ai skills for working professionals") !== -1) {
    return {
      trackName: "AI for Working Professionals",
      isFixedFriday: false,
      whatsappLink: WHATSAPP_CONFIG.WA_GROUP_LINK_PROFESSIONALS,
      scheduleText: "Upcoming Batch — Confirmed Date & Live Link Announced in WhatsApp Community",
      subjectTag: "AI for Working Professionals (Date Announced Soon)"
    };
  }
  if (dateLower.indexOf("tba") !== -1 || dateLower.indexOf("announced") !== -1) {
    return {
      trackName: raw || "AI Secrets Revealed Masterclass",
      isFixedFriday: false,
      whatsappLink: WHATSAPP_CONFIG.WA_GROUP_LINK_BUSINESS,
      scheduleText: "Upcoming Batch — Confirmed Date & Live Link Announced in WhatsApp Community",
      subjectTag: "Upcoming Batch (Date Announced Soon)"
    };
  }
  return {
    trackName: "AI for Business",
    isFixedFriday: true,
    whatsappLink: WHATSAPP_CONFIG.WA_GROUP_LINK_BUSINESS,
    scheduleText: "Every Friday Evening (5:30 PM – 8:30 PM IST) — Link Shared in WhatsApp Community",
    subjectTag: "AI for Business — Every Friday Evening"
  };
}

function sendMasterclassEmail(email, name, sessionDate, sessionTime, totalAmount, paymentId, orderId, phone, modeOrLang, selectedTrack) {
  const trackInfo = resolveAiMasterclassTrackInfo(selectedTrack, sessionDate, sessionTime);
  const dateVal = sessionDate || (trackInfo.isFixedFriday ? "Every Friday Evening" : "Date TBA (Announced in WhatsApp)");
  const timeVal = sessionTime || (trackInfo.isFixedFriday ? "5:30 PM - 8:30 PM IST" : "To Be Announced");
  const isPdfMaterial = Number(totalAmount) === 499 || Number(totalAmount) === 799 || String(modeOrLang || "").includes("Material") || String(modeOrLang || "").includes("Toolkit") || String(modeOrLang || "").includes("PDF") || String(modeOrLang || "").includes("PPT");
  const courseTitle = isPdfMaterial
    ? `AI Secrets Revealed (${trackInfo.trackName}) + Resource Toolkit`
    : `AI Secrets Revealed (${trackInfo.trackName})`;
  const fdCourseName = `AI-Secret Revealed — ${trackInfo.trackName}`;
  const waGroupLink = trackInfo.whatsappLink || WHATSAPP_CONFIG.WA_GROUP_LINK;
  const platformText = "Online Live Classroom (Link will be shared in WhatsApp group)";
  const hasChatGptAddon = false;
  const isUpscaleOffline = false;
  
  // 1. Sync with FunnelsDone Private Integration API & get official Invoice Number
  let fdInvoiceNo = null;
  try {
    fdInvoiceNo = syncInvoiceWithFunnelsDone(name, email, phone, fdCourseName, totalAmount || 117, paymentId, orderId);
  } catch (syncErr) {
    writeToLogs("FUNNELSDONE_SYNC_ERROR", syncErr.message);
  }

  // Guaranteed invoice number so user ALWAYS receives their official GST invoice
  const fallbackInvNo = "TT/26-27/" + String(paymentId || orderId || Date.now()).replace(/[^A-Za-z0-9]/g, "").slice(-6).toUpperCase();
  const officialInvoiceNo = fdInvoiceNo || fallbackInvNo;

  // 2. Generate our side's official GST Tax Invoice PDF attachment
  let pdfAttachment = null;
  try {
    pdfAttachment = generateOurGstInvoicePdfBlob(name, email, phone, courseTitle, totalAmount || 117, paymentId, orderId, officialInvoiceNo);
  } catch (pdfErr) {
    writeToLogs("PDF_GEN_ERROR", pdfErr.message);
  }

  if (isNotificationSuppressed()) {
    Logger.log("NOTIFICATION_SUPPRESSED: Email to " + email + " suppressed (authorized test/staging)");
    if (typeof writeToLogs === "function") {
      writeToLogs("NOTIFICATION_SUPPRESSED", "Email and WhatsApp suppressed to " + email);
    }
    return { invoiceNumber: fdInvoiceNo, courseTitle: courseTitle, suppressed: true };
  }

  const subject = isUpscaleOffline
    ? `🎉 Registration Confirmed & GST Invoice: ${courseTitle} — ${dateVal}`
    : `🎉 Registration Confirmed & GST Invoice: ${courseTitle} (${trackInfo.subjectTag})`;
  
  const htmlBody = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f8fafc;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="600" style="max-width:600px;width:100%;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:24px;overflow:hidden;box-shadow:0 10px 15px -3px rgba(0,0,0,0.05);">
          <tr>
            <td style="background:linear-gradient(135deg,#3b82f6,#2563eb);padding:40px 32px;text-align:center;">
              <div style="font-size:48px;margin-bottom:16px;">🚀</div>
              <h1 style="font-size:28px;font-weight:800;color:#ffffff;margin:0;letter-spacing:-0.025em;line-height:1.2;">${courseTitle}</h1>
              <p style="color:rgba(255,255,255,0.9);font-size:13px;letter-spacing:0.2em;margin:8px 0 0;text-transform:uppercase;font-weight:700;">Live Masterclass 2026</p>
            </td>
          </tr>
          <tr>
            <td style="padding:40px 36px;">
              <h2 style="color:#0f172a;font-size:22px;margin:0 0 12px;font-weight:800;">Welcome, ${name}!</h2>
              <p style="color:#475569;font-size:15px;line-height:1.6;margin:0 0 20px;">
                Your payment was successful and your seat is officially confirmed. Your official <strong>GST Tax Invoice (PDF)</strong> is attached to this email for your records!
              </p>

              <!-- HIGHLIGHTED WHATSAPP COMMUNITY BOX (ABOVE DETAILS) -->
              <div style="background:linear-gradient(135deg,#ecfdf5,#d1fae5);border:2px solid #10b981;border-radius:16px;padding:22px 20px;margin:0 0 24px;text-align:center;">
                <div style="display:inline-block;background-color:#059669;color:#ffffff;font-size:11px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;padding:4px 12px;border-radius:999px;margin-bottom:10px;">Important Next Step</div>
                <h3 style="color:#064e3b;font-size:18px;margin:0 0 8px;font-weight:800;">Join Official WhatsApp Community</h3>
                <p style="color:#065f46;font-size:13.5px;line-height:1.5;margin:0 0 16px;">
                  Session updates, confirmed date &amp; timing, and the Live joining link will be shared in this group:
                </p>
                <a href="${waGroupLink}" target="_blank" style="display:inline-block;background-color:#16a34a;color:#ffffff;text-decoration:none;padding:14px 30px;border-radius:100px;font-size:15px;font-weight:800;box-shadow:0 4px 10px rgba(22,163,74,0.3);">
                  📱 Join Official WhatsApp Community →
                </a>
                <p style="color:#047857;font-size:11.5px;margin:12px 0 0;word-break:break-all;">
                  Group Link: <a href="${waGroupLink}" target="_blank" style="color:#047857;font-weight:700;">${waGroupLink}</a>
                </p>
              </div>
              
              ${hasChatGptAddon ? `
              <!-- CHATGPT HACKS DOWNLOAD SECTION -->
              <div style="background:linear-gradient(135deg,rgba(255,122,71,0.12),rgba(255,122,71,0.04));border:2px dashed #FF7A47;border-radius:16px;padding:24px;margin:24px 0;text-align:center;">
                <div style="font-size:36px;margin-bottom:8px;">🎁</div>
                <h3 style="color:#0f172a;font-size:18px;margin:0 0 8px;font-weight:800;">ChatGPT Secret Hacks &amp; Prompting Toolkit Unlocked!</h3>
                <p style="color:#475569;font-size:13.5px;line-height:1.5;margin:0 0 18px;">
                  You added the <strong>ChatGPT Hacks Package</strong> (ChatGPT Secret Hacks, Prompting Hacks &amp; Free Bonus Gift). Click below to download your complete toolkit immediately:
                </p>
                <a href="https://drive.google.com/uc?export=download&id=1Zu6GYAaZ-x5gb8xjyb3LwCW8q2oiBfCj" target="_blank" style="display:inline-block;background-color:#FF7A47;color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:100px;font-size:15px;font-weight:700;box-shadow:0 4px 12px rgba(255,122,71,0.35);">
                  📥 Download ChatGPT Hacks Toolkit
                </a>
                <p style="color:#94a3b8;font-size:11px;margin:12px 0 0;">
                  Direct Download Link:<br/>
                  <a href="https://drive.google.com/uc?export=download&id=1Zu6GYAaZ-x5gb8xjyb3LwCW8q2oiBfCj" style="color:#FF7A47;word-break:break-all;font-size:11px;">https://drive.google.com/uc?export=download&id=1Zu6GYAaZ-x5gb8xjyb3LwCW8q2oiBfCj</a>
                </p>
              </div>` : ''}

              ${isPdfMaterial ? `
              <div style="background-color:#eff6ff;border:1px solid #bfdbfe;border-radius:14px;padding:18px 20px;margin-bottom:24px;">
                <h4 style="color:#1e3a8a;font-size:14px;margin:0 0 6px;font-weight:700;">📑 Official Session Material (PDF) Included!</h4>
                <p style="color:#1d4ed8;font-size:13px;line-height:1.5;margin:0;">
                  You have unlocked the complete official Masterclass training frameworks and structured AI workflow material in downloadable PDF format. It will be delivered directly to your registered email!
                </p>
              </div>` : ''}
              <table width="100%" style="background-color:#f1f5f9;border:1px solid #e2e8f0;border-radius:16px;margin-bottom:32px;">
                <tr>
                  <td style="padding:16px 20px;border-bottom:1px solid #e2e8f0;font-size:14px;color:#64748b;">🎯 Selected Track</td>
                  <td style="padding:16px 20px;border-bottom:1px solid #e2e8f0;font-size:14px;color:#0f172a;font-weight:700;">${trackInfo.trackName}</td>
                </tr>
                <tr>
                  <td style="padding:16px 20px;border-bottom:1px solid #e2e8f0;font-size:14px;color:#64748b;">📅 Session Schedule</td>
                  <td style="padding:16px 20px;border-bottom:1px solid #e2e8f0;font-size:14px;color:#0f172a;font-weight:700;">${trackInfo.scheduleText}</td>
                </tr>
                <tr>
                  <td style="padding:16px 20px;font-size:14px;color:#64748b;">📍 Platform</td>
                  <td style="padding:16px 20px;font-size:14px;color:#3b82f6;font-weight:700;">${platformText}</td>
                </tr>
              </table>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding-bottom:32px;">
                    <a href="${waGroupLink}" target="_blank" style="display:inline-block;background-color:#22c55e;color:#ffffff;text-decoration:none;padding:16px 36px;border-radius:100px;font-size:16px;font-weight:700;box-shadow:0 4px 6px -1px rgba(34,197,94,0.3);">
                      📱 Join Official WhatsApp Community
                    </a>
                  </td>
                </tr>
              </table>
              <div style="background-color:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:20px;margin-bottom:24px;">
                <h4 style="color:#1e3a8a;font-size:14px;margin:0 0 8px;font-weight:700;">⚡ Important Instructions:</h4>
                <p style="color:#1e40af;font-size:13px;margin:0 0 6px;line-height:1.5;">1. Make sure to join the WhatsApp Community using the button above. We will schedule and announce the upcoming live session dates, timings, and meeting link inside the group.</p>
                <p style="color:#1e40af;font-size:13px;margin:0 0 6px;line-height:1.5;">2. Log in 10 minutes prior to the scheduled session time.</p>
                <p style="color:#1e40af;font-size:13px;margin:0 0 6px;line-height:1.5;">3. Keep a notebook and pen ready to take notes of critical AI tools and workflows.</p>
                <p style="color:#1e40af;font-size:13px;margin:6px 0 0;line-height:1.5;">4. If you have any doubts, feel free to call or WhatsApp us at +91 63792 09689 / +91 7558133039.</p>
              </div>
              <p style="color:#94a3b8;font-size:12px;text-align:center;margin:32px 0 0;line-height:1.5;">
                Have questions or doubts? Feel free to call us at +91 7558133039 or email our support team at<br>
                <a href="mailto:support@techtycoon.in" style="color:#3b82f6;text-decoration:none;font-weight:600;">support@techtycoon.in</a>
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:24px;text-align:center;">
              <p style="color:#94a3b8;font-size:11px;margin:0;">© 2026 Tech Tycoon Digital Solution LLP (GSTIN: ${FUNNELSDONE_CONFIG.COMPANY_GSTIN}).<br/>No. 31, Ramalinga Nagar, Madipakkam, Chennai, Tamil Nadu - 600091</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const emailOptions = {
    to: email,
    subject: subject,
    htmlBody: htmlBody,
    name: "AI Secrets Revealed Masterclass",
    replyTo: "support@techtycoon.in"
  };
  if (pdfAttachment) {
    emailOptions.attachments = [pdfAttachment];
  }
  if (isNotificationSuppressed()) {
    Logger.log("STAGING_NOTIFICATION_SUPPRESSED: Email to " + email + " suppressed in " + getAppEnvironment());
    if (typeof writeToLogs === "function") {
      writeToLogs("STAGING_NOTIFICATION_SUPPRESSED", "Email suppressed to " + email);
    }
    return { invoiceNumber: fdInvoiceNo, courseTitle: courseTitle, suppressed: true };
  }
  try {
      MailApp.sendEmail(emailOptions);
      writeToLogs("EMAIL_SENT", "Confirmation email sent to " + email);
    } catch (mailErr) {
      writeToLogs("EMAIL_SEND_ERROR", mailErr.message);
      if (pdfAttachment) {
        try {
          MailApp.sendEmail({ to: email, subject: subject, htmlBody: htmlBody, name: "Tech Tycoon", replyTo: "techtycoondigitalsolutions@gmail.com" });
          writeToLogs("EMAIL_FALLBACK_SENT", "Sent email without attachment to " + email);
        } catch (fbErr) {
          writeToLogs("EMAIL_FALLBACK_FAIL", fbErr.message);
        }
      }
    }
  return { invoiceNumber: fdInvoiceNo, courseTitle: courseTitle };
}

function sanitizeCell(val) {
  if (val === null || val === undefined) return "";
  const str = String(val).replace(/[\u0000-\u001F\u007F]/g, "").trim();
  if (/^[=+\-@\t\r]/.test(str)) return "'" + str;
  return str;
}

function constantTimeEquals(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function computeHmacSha256Hex(payload, secret) {
  const sigBytes = Utilities.computeHmacSha256Signature(payload, secret);
  return sigBytes.map(function(b) {
    const v = (b < 0) ? 256 + b : b;
    return ("0" + v.toString(16)).slice(-2);
  }).join("");
}

function computeSha256Hex(payload) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, payload, Utilities.Charset.UTF_8);
  return bytes.map(function(b) {
    const v = (b < 0) ? 256 + b : b;
    return ("0" + v.toString(16)).slice(-2);
  }).join("");
}

function computeCanonicalPayloadDigest(paymentEntity, format) {
  if (!paymentEntity || typeof paymentEntity !== "object") return "";
  const amount = paymentEntity.amount !== undefined ? String(paymentEntity.amount).trim() : "";
  const currency = paymentEntity.currency ? String(paymentEntity.currency).trim() : "";
  const status = paymentEntity.status ? String(paymentEntity.status).trim() : "";
  const email = paymentEntity.email ? String(paymentEntity.email).trim().toLowerCase() : "";
  const contact = paymentEntity.contact ? String(paymentEntity.contact).trim() : "";

  if (format === "v1" || format === "5field" || format === "legacy") {
    return computeSha256Hex(amount + "|" + currency + "|" + status + "|" + email + "|" + contact);
  }

  // Phase 1J Hardened 8-Field Digest
  const method = paymentEntity.method ? String(paymentEntity.method).trim() : "";
  const accountId = (paymentEntity.account_id || paymentEntity.accountId || (paymentEntity.notes && paymentEntity.notes.account_id)) ? String(paymentEntity.account_id || paymentEntity.accountId || (paymentEntity.notes && paymentEntity.notes.account_id)).trim() : "";

  let canonicalNotes = "";
  if (paymentEntity.notes && typeof paymentEntity.notes === "object") {
    const keys = Object.keys(paymentEntity.notes).sort();
    canonicalNotes = keys.map(function(k) { return k + "=" + String(paymentEntity.notes[k]).trim(); }).join(",");
  }

  const canonicalString = amount + "|" + currency + "|" + status + "|" + email + "|" + contact + "|" + method + "|" + accountId + "|" + canonicalNotes;
  return computeSha256Hex(canonicalString);
}

function verifyRazorpayPaymentSignature(orderId, paymentId, signature, isIntl) {
  const cleanOrderId = String(orderId || "").trim();
  const cleanPaymentId = String(paymentId || "").trim();
  const cleanSignature = String(signature || "").trim().toLowerCase();
  if (!/^order_[A-Za-z0-9]+$/.test(cleanOrderId)) return false;
  if (!/^pay_[A-Za-z0-9]+$/.test(cleanPaymentId)) return false;
  if (!/^[0-9a-f]{64}$/.test(cleanSignature)) return false;

  const payload = cleanOrderId + "|" + cleanPaymentId;
  const primaryKey = isIntl ? "RAZORPAY_KEY_SECRET_INTL" : "RAZORPAY_KEY_SECRET";
  const secret = getScriptSecret(primaryKey);
  const expectedSig = computeHmacSha256Hex(payload, secret);
  if (constantTimeEquals(expectedSig, cleanSignature)) return true;

  if (isIntl === undefined) {
    const altSecret = getOptionalScriptSecret("RAZORPAY_KEY_SECRET_INTL");
    if (altSecret) {
      const altExpected = computeHmacSha256Hex(payload, altSecret);
      if (constantTimeEquals(altExpected, cleanSignature)) return true;
    }
  }
  return false;
}

function verifyPaymentWithRazorpayServer(orderId, paymentId, expectedAmountInr, isIntl) {
  const cleanOrderId = String(orderId || "").trim();
  const cleanPaymentId = String(paymentId || "").trim();
  if (!/^order_[A-Za-z0-9]+$/.test(cleanOrderId)) {
    throw new Error("INVALID_ORDER_ID: Order ID format is invalid.");
  }
  if (!/^pay_[A-Za-z0-9]+$/.test(cleanPaymentId)) {
    throw new Error("FAKE_PAYMENT_ID: Payment ID format is invalid.");
  }
  const expectedPaise = Math.round(Number(expectedAmountInr) * 100);
  if (!expectedPaise || expectedPaise < 100) {
    throw new Error("INVALID_EXPECTED_AMOUNT: Expected course amount is invalid.");
  }

  const keyId = isIntl ? getRazorpayKeyId(true) : getRazorpayKeyId(false);
  const keySecret = getScriptSecret(isIntl ? "RAZORPAY_KEY_SECRET_INTL" : "RAZORPAY_KEY_SECRET");
  const credentials = Utilities.base64Encode(keyId + ":" + keySecret);
  const url = "https://api.razorpay.com/v1/payments/" + encodeURIComponent(cleanPaymentId);
  const res = UrlFetchApp.fetch(url, {
    method: "get",
    headers: { Authorization: "Basic " + credentials, "Content-Type": "application/json" },
    muteHttpExceptions: true
  });

  if (res.getResponseCode() !== 200) {
    throw new Error("FAKE_PAYMENT_ID: Razorpay API rejected payment ID (" + res.getResponseCode() + ").");
  }
  const payment = JSON.parse(res.getContentText() || "{}");
  if (!payment || payment.id !== cleanPaymentId) {
    throw new Error("FAKE_PAYMENT_ID: Payment record mismatch.");
  }
  if (payment.order_id !== cleanOrderId) {
    throw new Error("ORDER_MISMATCH: Payment belongs to a different order.");
  }
  if (payment.status !== "captured") {
    throw new Error("PAYMENT_NOT_CAPTURED: Payment status is '" + (payment.status || "unknown") + "', expected 'captured'.");
  }
  if (payment.currency !== "INR") {
    throw new Error("CURRENCY_MISMATCH: Expected INR, got " + (payment.currency || "unknown") + ".");
  }
  if (Number(payment.amount) !== expectedPaise) {
    throw new Error("AMOUNT_MISMATCH: Razorpay amount (" + payment.amount + " paise) does not match expected order amount (" + expectedPaise + " paise).");
  }
  return payment;
}

function saveVerifiedInvoiceRecord(paymentId, orderId, invoiceNumber, customerName, customerEmail, customerPhone, courseName, totalAmountPaid) {
  if (!invoiceNumber || typeof invoiceNumber !== "string" || !invoiceNumber.trim()) {
    if (typeof writeToLogs === "function") {
      writeToLogs("SAVE_RECORD_SKIPPED", "Cannot save verified invoice record without authoritative invoice number for " + paymentId);
    }
    return null;
  }
  const record = {
    verified: true,
    paymentId: String(paymentId || "").trim(),
    orderId: String(orderId || "").trim(),
    invoiceNumber: String(invoiceNumber).trim(),
    invoiceDate: Utilities.formatDate(new Date(), "Asia/Kolkata", "dd MMM yyyy"),
    customerName: sanitizeCell(customerName || "Learner"),
    customerEmail: sanitizeCell(customerEmail || ""),
    customerPhone: sanitizeCell(customerPhone || ""),
    courseName: sanitizeCell(courseName || "AI Secrets Revealed Masterclass"),
    totalAmountPaid: Number(totalAmountPaid) || 117
  };
  try {
    const props = PropertiesService.getScriptProperties();
    if (props) {
      props.setProperty("VERIFIED_INV_" + record.paymentId, JSON.stringify(record));
    }
  } catch (e) {}
  return record;
}

function getVerifiedInvoiceRecord(sheet, paymentId, orderId, token, userContact) {
  const cleanPayId = String(paymentId || "").trim();
  const cleanOrdId = String(orderId || "").trim();
  if (!/^pay_[A-Za-z0-9]+$/.test(cleanPayId) || !/^order_[A-Za-z0-9]+$/.test(cleanOrdId)) {
    return { success: false, verified: false, error: "Invalid paymentId or orderId reference." };
  }

  // Authorization Check: Verify time-limited invoice access token (<expiryTimestamp>.<hmacSignature>)
  // STRICT REQUIREMENT: Dedicated INVOICE_TOKEN_SECRET is required. Zero fallback to Razorpay secrets.
  let isAuthorized = false;
  const invSecret = getOptionalScriptSecret("INVOICE_TOKEN_SECRET");
  if (!invSecret) {
    if (typeof writeToLogs === "function") {
      writeToLogs("SECURITY_REJECT", "INVOICE_TOKEN_SECRET is not configured in Script Properties. Refusing invoice verification.");
    }
    return {
      success: false,
      verified: false,
      error: "MISSING_INVOICE_TOKEN_SECRET: Dedicated INVOICE_TOKEN_SECRET must be configured in Script Properties."
    };
  }

  if (token && typeof token === "string" && token.indexOf(".") !== -1) {
    const parts = token.split(".");
    if (parts.length === 2) {
      const exp = parseInt(parts[0], 10);
      const providedSig = parts[1];
      const now = Date.now();
      if (!isNaN(exp) && now <= exp) {
        try {
          const expectedSig = computeHmacSha256Hex(cleanPayId + "|" + cleanOrdId + "|" + exp, invSecret);
          if (constantTimeEquals(expectedSig, providedSig.trim().toLowerCase())) {
            isAuthorized = true;
          }
        } catch (e) {}
      }
    }
  }

  if (!isAuthorized) {
    return {
      success: false,
      verified: false,
      error: "UNAUTHORIZED_INVOICE_ACCESS: Valid, unexpired invoice access token required."
    };
  }

  let invRecord = null;
  try {
    const props = PropertiesService.getScriptProperties();
    const cached = props ? props.getProperty("VERIFIED_INV_" + cleanPayId) : null;
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed && parsed.orderId === cleanOrdId && parsed.verified === true) {
        invRecord = parsed;
      }
    }
  } catch (e) {}

  if (!invRecord && sheet) {
    const sheetsToScan = Array.isArray(sheet) ? sheet : [sheet];
    for (let sIdx = 0; sIdx < sheetsToScan.length && !invRecord; sIdx++) {
      const scanSheet = sheetsToScan[sIdx];
      if (!scanSheet || typeof scanSheet.getDataRange !== "function") continue;
      const layout = getRegSheetLayout(scanSheet);
      const rows = scanSheet.getDataRange().getValues();
      for (let i = rows.length - 1; i >= 1; i--) {
        const rowOrdId = String(rows[i][layout.orderId] || rows[i][8] || "").trim();
        const rowPayId = String(rows[i][layout.paymentId] || rows[i][9] || "").trim().replace(/^'/, "");
        const rowStatus = String(rows[i][layout.status] || rows[i][7] || "").trim();
        if (rowOrdId === cleanOrdId && rowPayId === cleanPayId && (rowStatus === "✅ PAID" || rowStatus.indexOf("✅") !== -1)) {
          const amt = Number(rows[i][6]) || 117;
          const courseTitle = amt >= 4000 ? "UPSCALE: 1-Day Offline AI Mastery Workshop (Chennai)" : "AI Secrets Revealed Masterclass";
          invRecord = {
            verified: false,
            status: "UNCERTAIN_INVOICE_PENDING",
            paymentId: cleanPayId,
            orderId: cleanOrdId,
            invoiceNumber: null,
            needsReconciliation: true,
            invoiceDate: Utilities.formatDate(new Date(), "Asia/Kolkata", "dd MMM yyyy"),
            customerName: String(rows[i][1] || "Learner").replace(/^'/, ""),
            customerEmail: String(rows[i][2] || "").replace(/^'/, ""),
            customerPhone: String(rows[i][3] || "").replace(/^'/, ""),
            courseName: courseTitle,
            totalAmountPaid: amt
          };
          break;
        }
      }
    }
  }

  if (!invRecord) {
    return { success: false, verified: false, error: "Payment record not found or not verified." };
  }

  if (invRecord.needsReconciliation || !invRecord.invoiceNumber) {
    return {
      success: true,
      verified: false,
      status: "UNCERTAIN_INVOICE_PENDING",
      needsReconciliation: true,
      error: "INVOICE_RECONCILIATION_REQUIRED: Payment record exists but authoritative invoice number is pending reconciliation.",
      invoice: invRecord
    };
  }

  return { success: true, verified: true, invoice: invRecord };
}

function validateMasterclassAmount(data) {
  const email = (data.email || "").toString().toLowerCase().trim();
  if (TEST_EMAILS.indexOf(email) !== -1 && Number(data.amount) === 1) return 1;
  if (isRegisterFormRegistration(data, null)) {
    return calculateRegisterFormAmount(data);
  }
  if (isAiCybersecurityRegistration(data, null)) {
    const withToolkit = Boolean(data.toolkit) || String(data.hasPdfMaterial || "").toUpperCase() === "YES";
    return withToolkit ? 499 : 99;
  }
  if (isAiVisionBoardRegistration(data, null)) {
    const withToolkit = Boolean(data.toolkit) || String(data.hasPdfMaterial || "").toUpperCase() === "YES";
    return withToolkit ? 499 : 99;
  }
  const reqAmount = Number(data.amount) || 99;
  if (reqAmount < 99) return 99;
  return Math.round(reqAmount);
}

function createRazorpayOrder(data) {
  const pCheck = isAiMasterclassPayload(data, null);
  if (!pCheck.isMatch) {
    throw new Error("ISOLATION_REJECT: Cannot create order for foreign product (" + pCheck.reason + ")");
  }
  const isInternational = Boolean(data.countryCode && data.countryCode !== "+91");
  const keyId = isInternational ? getRazorpayKeyId(true) : getRazorpayKeyId(false);
  const keySecret = getScriptSecret(isInternational ? "RAZORPAY_KEY_SECRET_INTL" : "RAZORPAY_KEY_SECRET");
  const validAmount = validateMasterclassAmount(data);
  const isPdfMaterial = String(data.hasPdfMaterial || "").toUpperCase() === "YES" || Number(validAmount) === 499 || Number(validAmount) === 799;
  const trackInfo = resolveAiMasterclassTrackInfo(data.userType || data.course, data.sessionDate, data.sessionTime);
  const courseName = isPdfMaterial
    ? "AI Secrets Revealed Masterclass (" + trackInfo.trackName + ") + Resource Toolkit"
    : "AI Secrets Revealed Masterclass (" + trackInfo.trackName + ")";
  
  const credentials = Utilities.base64Encode(keyId + ":" + keySecret);
  const options = {
    method: "post",
    headers: { Authorization: "Basic " + credentials, "Content-Type": "application/json" },
    payload: JSON.stringify({
      amount: validAmount * 100,
      currency: "INR",
      notes: {
        product_key: "ai_masterclass",
        track: trackInfo.trackName,
        track_id: data.trackId || (isRegisterFormRegistration(data, null) ? "register_form" : (isAiCybersecurityRegistration(data, null) ? "ai_cybersecurity" : (isAiVisionBoardRegistration(data, null) ? "ai_vision_board" : (isAiAgentRegistration(data, null) ? "ai_agent" : (isAiTeacherRegistration(data, null) ? "teachers" : (isAiStudentRegistration(data, null) ? "students" : (isAiWorkingProfessionalRegistration(data, null) ? "professionals" : "business"))))))),
        page_url: String(data.pageUrl || "").substring(0, 250),
        course: courseName,
        has_pdf_material: isPdfMaterial ? "YES" : "NO",
        base_amount: data.baseAmount || (isPdfMaterial ? 422.88 : 83.90),
        gst_amount: data.gstAmount || (isPdfMaterial ? 76.12 : 15.10)
      }
    }),
    muteHttpExceptions: true
  };
  const response = UrlFetchApp.fetch("https://api.razorpay.com/v1/orders", options);
  const resText = response.getContentText();
  if (response.getResponseCode() !== 200) throw new Error("Razorpay Failed: " + resText);
  return JSON.parse(resText).id;
}

function getRegSheetLayout(sheet) {
  const layout = {
    status: 7,
    batch: 8,
    sessionDate: 9,
    orderId: 10,
    paymentId: 11,
    emailStatus: 12,
    whatsappClicked: 13,
    reminder24h: 14,
    reminder2h: 15,
    reminder15m: 16,
    pageUrl: 17,
    sessionTime: 18,
    preferredSlot: 19,
    isCustomOrder: true
  };
  if (!sheet || typeof sheet.getDataRange !== "function") return layout;
  try {
    const rows = sheet.getDataRange().getValues();
    if (!rows || rows.length === 0) {
      return {
        status: 7, orderId: 8, paymentId: 9, emailStatus: 10, whatsappClicked: 11,
        reminder24h: 12, reminder2h: 13, reminder15m: 14, pageUrl: 15,
        batch: 16, sessionDate: 17, sessionTime: 18, preferredSlot: 19,
        isCustomOrder: false
      };
    }
    const header = rows[0].map(function(c) { return String(c || "").trim().toLowerCase(); });
    const statusIdx = header.indexOf("status") !== -1 ? header.indexOf("status") : header.indexOf("payment status");
    const batchIdx = header.indexOf("batch");
    const sessionDateIdx = header.indexOf("sessiondate") !== -1 ? header.indexOf("sessiondate") : header.indexOf("session date");
    const orderIdx = header.indexOf("order id") !== -1 ? header.indexOf("order id") : header.indexOf("orderid");
    const payIdx = header.indexOf("invoice number") !== -1 ? header.indexOf("invoice number") : (header.indexOf("payment id") !== -1 ? header.indexOf("payment id") : (header.indexOf("transaction id") !== -1 ? header.indexOf("transaction id") : header.indexOf("paymentid")));

    // Legacy / unit test layout where Order ID is at index 8 and batch is not in columns H..J
    if (orderIdx === 8 && (batchIdx === -1 || batchIdx >= 15)) {
      return {
        status: 7, orderId: 8, paymentId: 9, emailStatus: 10, whatsappClicked: 11,
        reminder24h: 12, reminder2h: 13, reminder15m: 14, pageUrl: 15,
        batch: 16, sessionDate: 17, sessionTime: 18, preferredSlot: 19,
        isCustomOrder: false
      };
    }

    if (statusIdx >= 7 && statusIdx <= 9) layout.status = statusIdx;
    if (batchIdx >= 7 && batchIdx <= 9) layout.batch = batchIdx;
    if (sessionDateIdx >= 7 && sessionDateIdx <= 9) layout.sessionDate = sessionDateIdx;
    if (orderIdx >= 9 && orderIdx <= 12) layout.orderId = orderIdx;
    if (payIdx >= 10 && payIdx <= 13) layout.paymentId = payIdx;
  } catch (e) {}
  return layout;
}

function buildRegSheetRow(layout, fields) {
  const row = new Array(20).fill("");
  row[0] = fields.timestamp;
  row[1] = fields.name;
  row[2] = fields.email;
  row[3] = fields.phone;
  row[4] = fields.profession;
  row[5] = fields.language;
  row[6] = fields.amount;
  row[layout.status] = fields.status;
  row[layout.batch] = fields.batch;
  row[layout.sessionDate] = fields.sessionDate;
  row[layout.orderId] = fields.orderId;
  row[layout.paymentId] = fields.paymentId;
  row[layout.emailStatus] = fields.emailStatus;
  row[layout.whatsappClicked] = fields.whatsappClicked;
  row[layout.reminder24h] = fields.reminder24h;
  row[layout.reminder2h] = fields.reminder2h;
  row[layout.reminder15m] = fields.reminder15m;
  row[layout.pageUrl] = fields.pageUrl;
  row[layout.sessionTime] = fields.sessionTime;
  row[layout.preferredSlot] = fields.preferredSlot;
  return row;
}

function repairMisalignedMasterclassRows(sheet) {
  if (!sheet || typeof sheet.getDataRange !== "function" || typeof sheet.getRange !== "function") return 0;
  const layout = getRegSheetLayout(sheet);
  if (!layout.isCustomOrder) return 0;
  let repaired = 0;
  try {
    const rows = sheet.getDataRange().getValues();
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      const colI = String(r[8] || "").trim();
      // Detect rows where order_... was written into Col I (index 8) instead of Col K (index 10)
      if (colI.indexOf("order_") === 0) {
        const fixedRow = buildRegSheetRow(layout, {
          timestamp: r[0],
          name: r[1],
          email: r[2],
          phone: r[3],
          profession: r[4],
          language: r[5],
          amount: r[6],
          status: r[7],
          orderId: r[8],
          paymentId: r[9],
          emailStatus: r[10],
          whatsappClicked: r[11],
          reminder24h: r[12],
          reminder2h: r[13],
          reminder15m: r[14],
          pageUrl: r[15],
          batch: r[16] || "",
          sessionDate: r[17] || "",
          sessionTime: r[18] || "",
          preferredSlot: r[19] || ""
        });
        const range = sheet.getRange(i + 1, 1, 1, fixedRow.length);
        if (range && typeof range.setValues === "function") {
          range.setValues([fixedRow]);
        }
        repaired++;
      }
    }
  } catch (e) {}
  return repaired;
}

function saveToSheet(data, orderId) {
  const pCheck = isAiMasterclassPayload(data, null);
  if (!pCheck.isMatch) {
    writeToLogs("SHEET_ISOLATION_SKIP", "Prevented saveToSheet: " + pCheck.reason);
    return;
  }
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  assertSpreadsheetIsolation(ss);
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const isRegForm = isRegisterFormRegistration(data, null);
    const isCybersecurity = !isRegForm && isAiCybersecurityRegistration(data, null);
    const isVisionBoard = !isRegForm && !isCybersecurity && isAiVisionBoardRegistration(data, null);
    const isTeacher = !isRegForm && !isCybersecurity && !isVisionBoard && isAiTeacherRegistration(data, null);
    const isStudent = !isRegForm && !isCybersecurity && !isVisionBoard && !isTeacher && isAiStudentRegistration(data, null);
    const isWorkingProf = !isRegForm && !isCybersecurity && !isVisionBoard && !isTeacher && !isStudent && isAiWorkingProfessionalRegistration(data, null);
    const regFormPurchased = isRegForm
      ? ([].concat(
          (data.category && String(data.category).toLowerCase() !== "general") ? [data.category] : [],
          Array.isArray(data.courses) ? data.courses : [],
          data.toolkit ? ["Resource Toolkit"] : [],
          data.filmmakingToolkit ? ["AI Filmmaking Toolkit"] : [],
          data.agentToolkit ? ["AI Agent Toolkit"] : [],
          data.cyberToolkit ? ["AI Cyber Security Toolkit"] : []
        ).join(" + ") || "Masterclass")
      : "";
    let sheet = getRegistrationTargetSheet(ss, data, null);
    repairMisalignedMasterclassRows(sheet);
    const layout = getRegSheetLayout(sheet);
    const validAmount = validateMasterclassAmount(data);
    sheet.appendRow(buildRegSheetRow(layout, {
      timestamp: new Date(),
      name: sanitizeCell(data.name),
      email: sanitizeCell(data.email || ""),
      phone: "'" + String(data.phone || "").replace(/[^\d+\-\s]/g, ""),
      profession: sanitizeCell(isRegForm ? (data.category || "General") : (data.userType || (isCybersecurity ? "AI Cyber Security" : (isVisionBoard ? "AI Vision Board 2027" : (isTeacher ? "AI for Teachers" : (isStudent ? "AI for Students (Career Guidance with AI)" : (isWorkingProf ? "AI for Working Professionals" : "AI for Business"))))))),
      language: sanitizeCell(isRegForm ? regFormPurchased : (data.modeOfSession || data.language || "Online Session (Live)")),
      amount: validAmount,
      status: "INITIATED",
      batch: sanitizeCell(data.batch || (isRegForm ? "Register-Form (Live Online)" : (isCybersecurity ? "AI Cyber Security (Live Online)" : (isVisionBoard ? "AI Vision Board 2027 (Live Online)" : (isTeacher ? "AI for Teachers (Live Online)" : (isStudent ? "AI for Students (Live Online)" : (isWorkingProf ? "AI for Working Professionals (Live Online)" : "AI for Business (Live Online)"))))))),
      sessionDate: sanitizeCell(data.sessionDate || ((isRegForm || isCybersecurity || isTeacher || isStudent || isWorkingProf) ? "To Be Announced" : "Every Friday Evening")),
      orderId: orderId,
      paymentId: "",
      emailStatus: "WAITING",
      whatsappClicked: "NO",
      reminder24h: "NO",
      reminder2h: "NO",
      reminder15m: "NO",
      pageUrl: sanitizeCell(data.pageUrl || ""),
      sessionTime: sanitizeCell(data.sessionTime || (isTeacher ? "5:30 PM – 8:30 PM IST" : ((isCybersecurity || isStudent || isWorkingProf) ? "To Be Announced" : "5:30 PM – 8:30 PM IST"))),
      preferredSlot: sanitizeCell(data.preferredSlot || (isTeacher ? "To Be Announced (5:30 PM – 8:30 PM IST)" : ((isCybersecurity || isStudent || isWorkingProf) ? "Upcoming Batch (Date Announced in WhatsApp)" : "Every Friday Evening (5:30 PM – 8:30 PM IST)")))
    }));
    SpreadsheetApp.flush();
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

// ------------------------------------------------------------
// LANDING GATE LEADS (popup shown before the AI Masterclass landing page)
// ------------------------------------------------------------
function getLandingLeadsSheet(ss) {
  let sheet = ss.getSheetByName(SHEET_NAME_LANDING_LEADS);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME_LANDING_LEADS);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(LANDING_LEAD_HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function validateLandingLead(data) {
  const name = String(data.name || "").replace(/\s+/g, " ").trim();
  const phone = String(data.phone || "").replace(/[^\d+]/g, "");
  const email = String(data.email || "").trim().toLowerCase();
  const phoneDigits = phone.replace(/\D/g, "");

  if (name.length < 2 || name.length > 100) {
    return { valid: false, error: "Please enter your full name." };
  }
  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    return { valid: false, error: "Please enter a valid phone number." };
  }
  if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))) {
    return { valid: false, error: "Please enter a valid email address." };
  }
  return { valid: true, name: name, phone: phone, email: email };
}


function saveRegistrationToLandingLeads(data, orderId) {
  try {
    const pCheck = isAiMasterclassPayload(data, null);
    if (!pCheck.isMatch) {
      writeToLogs("LANDING_LEAD_ISOLATION_SKIP", "Prevented saveRegistrationToLandingLeads: " + pCheck.reason);
      return;
    }
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = getLandingLeadsSheet(ss);
    const utm = data.utm || {};
    const utmSource = data.utm_source || utm.utm_source || (data.affiliateId ? ("Affiliate (" + data.affiliateId + ")") : "Direct");
    const utmMedium = data.utm_medium || utm.utm_medium || "";
    const utmCampaign = data.utm_campaign || utm.utm_campaign || "";
    const gclid = data.gclid || utm.gclid || "";
    const fbclid = data.fbclid || utm.fbclid || "";
    const effectiveLeadId = data.leadId || orderId;

    // Deduplication check: check if this leadId or orderId was already recorded in recent rows
    const lastRow = sheet.getLastRow();
    if (lastRow > 1) {
      const checkCount = Math.min(25, lastRow - 1);
      const rows = sheet.getRange(lastRow - checkCount + 1, 2, checkCount, 1).getValues();
      for (let i = 0; i < rows.length; i++) {
        if (rows[i][0] === effectiveLeadId) return;
      }
    }

    sheet.appendRow([
      new Date(),
      effectiveLeadId,
      sanitizeCell(data.name),
      "'" + String(data.phone || "").replace(/[^\d+]/g, ""),
      sanitizeCell(data.email),
      sanitizeCell(String(data.pageUrl || "").substring(0, 500)),
      sanitizeCell(String(utmSource).substring(0, 100)),
      sanitizeCell(String(utmMedium).substring(0, 100)),
      sanitizeCell(String(utmCampaign).substring(0, 150)),
      sanitizeCell(String(gclid).substring(0, 200)),
      sanitizeCell(String(fbclid).substring(0, 200)),
      sanitizeCell(String(data.userAgent || "").substring(0, 300))
    ]);
    SpreadsheetApp.flush();
  } catch (err) {
    if (typeof writeToLogs === "function") writeToLogs("LANDING_LEAD_REG_WARN", err.message);
  }
}

function saveLandingLead(data) {
  // Honeypot field: real visitors never see or fill it
  if (data.website) {
    writeToLogs("LANDING_LEAD_BOT_REJECT", "Honeypot field filled");
    return { success: false, error: "Submission rejected." };
  }

  const check = validateLandingLead(data);
  if (!check.valid) {
    return { success: false, error: check.error };
  }

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = getLandingLeadsSheet(ss);
    const utm = data.utm || {};
    const leadId = "lead_" + Utilities.getUuid().replace(/-/g, "").substring(0, 16);
    sheet.appendRow([
      new Date(),
      leadId,
      sanitizeCell(check.name),
      "'" + check.phone,
      sanitizeCell(check.email),
      sanitizeCell(String(data.pageUrl || "").substring(0, 500)),
      sanitizeCell(String(utm.utm_source || "").substring(0, 100)),
      sanitizeCell(String(utm.utm_medium || "").substring(0, 100)),
      sanitizeCell(String(utm.utm_campaign || "").substring(0, 150)),
      sanitizeCell(String(utm.gclid || "").substring(0, 200)),
      sanitizeCell(String(utm.fbclid || "").substring(0, 200)),
      sanitizeCell(String(data.userAgent || "").substring(0, 300))
    ]);
    SpreadsheetApp.flush();
    return { success: true, leadId: leadId };
  } catch (err) {
    writeToLogs("LANDING_LEAD_ERROR", err.message);
    return { success: false, error: "Could not save your details. Please try again." };
  } finally {
    lock.releaseLock();
  }
}

function getLandingLeads() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME_LANDING_LEADS);
  if (!sheet) return [];
  const values = sheet.getDataRange().getValues();
  const list = [];
  for (let i = 1; i < values.length; i++) {
    const row = values[i];
    list.push({
      timestamp: row[0] instanceof Date ? row[0].toISOString() : row[0],
      leadId: row[1],
      name: row[2],
      phone: String(row[3] || "").replace(/^'/, ""),
      email: row[4],
      pageUrl: row[5],
      utmSource: row[6],
      utmMedium: row[7],
      utmCampaign: row[8],
      gclid: row[9],
      fbclid: row[10],
      userAgent: row[11]
    });
  }
  list.reverse();
  return list;
}

function processVerifiedMasterclassPayment(orderId, paymentId, isInternational, clientSuppliedAmount, extraData) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const cleanOrderId = String(orderId || "").trim();
    const cleanPaymentId = String(paymentId || "").trim();
    validatePaymentEnvironment({ id: cleanPaymentId, notes: (extraData && extraData.notes) || {} });
    const props = PropertiesService.getScriptProperties();

    // Helper to issue an authenticated bearer token for already verified payments
    const issueInvoiceToken = function(pId, oId) {
      const invSecret = getOptionalScriptSecret("INVOICE_TOKEN_SECRET");
      if (!invSecret) {
        throw new Error("MISSING_INVOICE_TOKEN_SECRET: Dedicated INVOICE_TOKEN_SECRET must be configured in Script Properties.");
      }
      const expiresAt = Date.now() + 86400000; // 24 hours validity
      return expiresAt + "." + computeHmacSha256Hex(pId + "|" + oId + "|" + expiresAt, invSecret);
    };

    if (props && props.getProperty("PROCESSED_PAY_" + cleanPaymentId)) {
      const existingInv = props.getProperty("VERIFIED_INV_" + cleanPaymentId);
      const parsedInv = existingInv ? JSON.parse(existingInv) : null;
      const invoiceToken = issueInvoiceToken(cleanPaymentId, cleanOrderId);
      return {
        success: true,
        alreadyProcessed: true,
        paymentId: cleanPaymentId,
        orderId: cleanOrderId,
        invoiceNumber: parsedInv ? parsedInv.invoiceNumber : null,
        invoiceToken: invoiceToken,
        invoice: parsedInv
      };
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    assertSpreadsheetIsolation(ss);
    const preferTab = isAiAgentRegistration(extraData, null)
      ? SHEET_NAME_AI_AGENT
      : (isAiTeacherRegistration(extraData, null)
        ? SHEET_NAME_AI_TEACHER
        : (isAiStudentRegistration(extraData, null)
          ? SHEET_NAME_AI_STUDENT
          : (isAiWorkingProfessionalRegistration(extraData, null) ? SHEET_NAME_AI_WORKING_PROF : false)));
    const candidateSheets = getAllRegistrationSheets(ss, preferTab);

    let sheet = null;
    let layout = null;
    let rows = null;
    let targetRowIndex = -1;

    for (let sIdx = 0; sIdx < candidateSheets.length; sIdx++) {
      const currentSheet = candidateSheets[sIdx];
      repairMisalignedMasterclassRows(currentSheet);
      const currentLayout = getRegSheetLayout(currentSheet);
      const currentRows = currentSheet.getDataRange().getValues();

      for (let i = 1; i < currentRows.length; i++) {
        const rowPayId = String(currentRows[i][currentLayout.paymentId] || currentRows[i][9] || "").trim().replace(/^'/, "");
        const rowStatus = String(currentRows[i][currentLayout.status] || currentRows[i][7] || "").trim();
        if (rowPayId && rowPayId === cleanPaymentId) {
          if (rowStatus === "✅ PAID" || rowStatus.indexOf("PAID") !== -1 || rowStatus.indexOf("TEST_VERIFIED") !== -1) {
            const existingInv = props ? props.getProperty("VERIFIED_INV_" + cleanPaymentId) : null;
            const parsedInv = existingInv ? JSON.parse(existingInv) : null;
            const invoiceToken = issueInvoiceToken(cleanPaymentId, cleanOrderId);
            return {
              success: true,
              alreadyProcessed: true,
              paymentId: cleanPaymentId,
              orderId: cleanOrderId,
              invoiceNumber: parsedInv ? parsedInv.invoiceNumber : null,
              invoiceToken: invoiceToken,
              invoice: parsedInv
            };
          } else {
            // Found matching row with payment ID that was stuck (e.g. in reconciliation)
            sheet = currentSheet;
            layout = currentLayout;
            rows = currentRows;
            targetRowIndex = i;
            break;
          }
        }
        if (String(currentRows[i][currentLayout.orderId] || currentRows[i][8] || "").trim() === cleanOrderId) {
          sheet = currentSheet;
          layout = currentLayout;
          rows = currentRows;
          targetRowIndex = i;
        }
      }
      if (targetRowIndex !== -1) break;
    }

    // STRICT SHEET ISOLATION: Never auto-create or match by email alone for unknown Order IDs.
    // Prevents orders from other Google Sheets / Razorpay products from mingling into Sheet1 or ai_teacher.
    if (targetRowIndex === -1 || !sheet) {
      writeToLogs("ISOLATION_ORDER_NOT_FOUND", "Ignored payment for order " + cleanOrderId + " (not registered in AI Masterclass Sheet1 or ai_teacher).");
      return {
        success: false,
        ignored: true,
        error: "ORDER_NOT_FOUND: Order ID does not belong to AI Masterclass sheet."
      };
    }

    const row = rows[targetRowIndex];
    if (String(row[layout.status] || row[7] || "").trim() === "✅ PAID") {
      const existingInv = props ? props.getProperty("VERIFIED_INV_" + cleanPaymentId) : null;
      const parsedInv = existingInv ? JSON.parse(existingInv) : null;
      const invoiceToken = issueInvoiceToken(cleanPaymentId, cleanOrderId);
      return {
        success: true,
        alreadyProcessed: true,
        paymentId: cleanPaymentId,
        orderId: cleanOrderId,
        invoiceNumber: parsedInv ? parsedInv.invoiceNumber : null,
        invoiceToken: invoiceToken,
        invoice: parsedInv
      };
    }

    const expectedAmountInr = Number(row[6]);
    if (!expectedAmountInr || expectedAmountInr < 1) {
      throw new Error("INVALID_ORDER_AMOUNT: Order row has invalid expected amount.");
    }
    if (clientSuppliedAmount !== undefined && clientSuppliedAmount !== null && clientSuppliedAmount !== "") {
      if (Math.round(Number(clientSuppliedAmount)) !== Math.round(expectedAmountInr)) {
        throw new Error("AMOUNT_MISMATCH: Client-supplied amount does not match order amount.");
      }
    }

    verifyPaymentWithRazorpayServer(cleanOrderId, cleanPaymentId, expectedAmountInr, isInternational);

    const name = String(row[1] || (extraData && extraData.name) || "Learner").replace(/^'/, "");
    const email = String(row[2] || (extraData && extraData.email) || "").replace(/^'/, "");
    const sessionDate = (extraData && extraData.sessionDate) || row[layout.sessionDate] || row[17] || "";
    const sessionTime = (extraData && extraData.sessionTime) || row[layout.sessionTime] || row[18] || "";
    const phoneClean = row[3] ? row[3].toString().replace(/\D/g, '') : "";
    const modeOrLang = row[5] || (extraData && (extraData.language || extraData.modeOfSession)) || "";
    const isTeacherTab = typeof sheet.getName === "function" && sheet.getName() === SHEET_NAME_AI_TEACHER;
    const isStudentTab = typeof sheet.getName === "function" && sheet.getName() === SHEET_NAME_AI_STUDENT;
    const isWorkingProfTab = typeof sheet.getName === "function" && sheet.getName() === SHEET_NAME_AI_WORKING_PROF;
    const isAgentTab = typeof sheet.getName === "function" && sheet.getName() === SHEET_NAME_AI_AGENT;
    const selectedTrack = String(
      row[4] ||
      (extraData && (extraData.userType || extraData.course)) ||
      (isAgentTab ? "Build Your First AI Agent" : (isTeacherTab ? "AI for Teachers" : (isStudentTab ? "AI for Students (Career Guidance with AI)" : (isWorkingProfTab ? "AI for Working Professionals" : "AI for Business"))))
    ).replace(/^'/, "").trim();

    // Partial Failure Recovery: Check if invoice was already created in FunnelsDone / PDF in a previous attempt
    let invRecord = null;
    const existingInvJson = props ? props.getProperty("VERIFIED_INV_" + cleanPaymentId) : null;
    if (existingInvJson) {
      try {
        invRecord = JSON.parse(existingInvJson);
      } catch (e) {}
    }

    if (!invRecord) {
      let emailResult = { invoiceNumber: null, courseTitle: "AI Secrets Revealed Masterclass" };
      try {
        emailResult = sendMasterclassEmail(email, name, sessionDate, sessionTime, expectedAmountInr, cleanPaymentId, cleanOrderId, phoneClean, modeOrLang, selectedTrack) || emailResult;
        triggerWhatsAppCampaign(name, email, phoneClean);
        if (String(sessionDate || "").toLowerCase().indexOf("tba") === -1 && String(sessionDate || "").toLowerCase().indexOf("announced") === -1) {
          createCalendarInvite(email, name, sessionDate, sessionTime);
        }
      } catch (err) {
        writeToLogs("EMAIL_OR_WA_ERROR", "Failed email/wa to " + email + ": " + err.message);
      }

      if (!emailResult.invoiceNumber && emailResult.uncertain) {
        sheet.getRange(targetRowIndex + 1, layout.status + 1).setValue("PENDING_RECONCILIATION");
        sheet.getRange(targetRowIndex + 1, layout.paymentId + 1).setValue(sanitizeCell(cleanPaymentId));
        sheet.getRange(targetRowIndex + 1, layout.emailStatus + 1).setValue("WAITING_INVOICE");
        SpreadsheetApp.flush();
        return {
          success: false,
          uncertainInvoice: true,
          status: "UNCERTAIN_INVOICE_PENDING",
          paymentId: cleanPaymentId,
          orderId: cleanOrderId,
          error: "UNCERTAIN_INVOICE_PENDING: Invoice outcome is uncertain. Held for reconciliation to prevent duplicate invoice creation."
        };
      }

      invRecord = saveVerifiedInvoiceRecord(
        cleanPaymentId,
        cleanOrderId,
        emailResult.invoiceNumber,
        name,
        email,
        phoneClean,
        emailResult.courseTitle,
        expectedAmountInr
      );
    }

    // Persist status in sheet
    const isTestTx = isAuthorizedLiveTest(email, expectedAmountInr);
    sheet.getRange(targetRowIndex + 1, layout.status + 1).setValue(isTestTx ? "✅ TEST_VERIFIED (₹1)" : "✅ PAID");
    sheet.getRange(targetRowIndex + 1, layout.paymentId + 1).setValue(sanitizeCell(cleanPaymentId));
    sheet.getRange(targetRowIndex + 1, layout.emailStatus + 1).setValue("SENT ✅");
    SpreadsheetApp.flush();

    if (props) {
      props.setProperty("PROCESSED_PAY_" + cleanPaymentId, new Date().toISOString());
    }

    // Dedicated INVOICE_TOKEN_SECRET is required to sign customer invoice bearer tokens.
    // Zero fallback to Razorpay payment secrets.
    const invSecret = getOptionalScriptSecret("INVOICE_TOKEN_SECRET");
    if (!invSecret) {
      if (typeof writeToLogs === "function") {
        writeToLogs("SECURITY_REJECT", "INVOICE_TOKEN_SECRET is not configured in Script Properties. Cannot generate invoice token.");
      }
      throw new Error("MISSING_INVOICE_TOKEN_SECRET: Dedicated INVOICE_TOKEN_SECRET must be configured in Script Properties.");
    }
    const expiresAt = Date.now() + 86400000; // 24 hours validity
    const invoiceToken = expiresAt + "." + computeHmacSha256Hex(cleanPaymentId + "|" + cleanOrderId + "|" + expiresAt, invSecret);

    return {
      success: true,
      verified: true,
      paymentId: cleanPaymentId,
      orderId: cleanOrderId,
      invoiceNumber: invRecord.invoiceNumber,
      invoiceToken: invoiceToken,
      invoice: invRecord
    };
  } finally {
    lock.releaseLock();
  }
}

function updatePaymentStatus(data) {
  const orderId = data.razorpay_order_id || data.orderId || "";
  const paymentId = data.razorpay_payment_id || data.transactionId || data.paymentId || "";
  const signature = data.razorpay_signature || "";
  const isInternational = Boolean(data.countryCode && data.countryCode !== "+91");

  if (!orderId || !paymentId || !signature) {
    writeToLogs("SECURITY_REJECT", "Missing required Razorpay verification fields for order: " + orderId);
    throw new Error("MISSING_SIGNATURE: razorpay_order_id, razorpay_payment_id, and razorpay_signature are required.");
  }

  validatePaymentEnvironment({ id: paymentId, notes: data.notes || {} });

  const sigOk = verifyRazorpayPaymentSignature(orderId, paymentId, signature, isInternational);
  if (!sigOk) {
    writeToLogs("SECURITY_REJECT", "Invalid Razorpay signature for order: " + orderId);
    throw new Error("INVALID_SIGNATURE: Payment signature verification failed.");
  }

  return processVerifiedMasterclassPayment(orderId, paymentId, isInternational, data.amount, data);
}

function updatePaymentStatusFromWebhook(orderId, paymentId, email, proxySignature, timestamp, eventId, targetProduct, payloadDigest, paymentEntity, proxyVersion, eventType) {
  const webhookProxySecret = getScriptSecret("WEBHOOK_PROXY_SECRET");
  if (!webhookProxySecret) {
    writeToLogs("SECURITY_REJECT", "WEBHOOK_PROXY_SECRET is not configured. Webhooks disabled.");
    throw new Error("MISSING_PROXY_SECRET: Webhook proxy secret not configured.");
  }

  const cleanOrderId = String(orderId || "").trim();
  const cleanPaymentId = String(paymentId || "").trim();
  const cleanEventId = String(eventId || "").trim();
  const cleanTimestamp = Number(timestamp) || 0;
  const cleanTargetProduct = String(targetProduct || "").trim().toLowerCase();
  const cleanPayloadDigest = String(payloadDigest || "").trim().toLowerCase();
  const cleanEventType = String(eventType || (paymentEntity && paymentEntity.event) || "payment.captured").trim();
  const cleanAmount = paymentEntity && paymentEntity.amount !== undefined ? String(paymentEntity.amount).trim() : "";
  const cleanCurrency = paymentEntity && paymentEntity.currency ? String(paymentEntity.currency).trim() : "INR";
  const cleanStatus = paymentEntity && paymentEntity.status ? String(paymentEntity.status).trim() : "captured";
  const cleanAccountId = paymentEntity ? String(paymentEntity.account_id || paymentEntity.accountId || (paymentEntity.notes && paymentEntity.notes.account_id) || "").trim() : "";
  const cleanProxyVersion = String(proxyVersion || "").trim();

  // Staging and Production Payment Environment Isolation
  validatePaymentEnvironment(paymentEntity);

  // Production and Staging Rejection Gate:
  // Both production and staging environments unconditionally mandate proxy_version === "v2.1", 12-tuple HMAC, and 8-field digest.
  // Weaker legacy signatures can NEVER be accepted in production or staging, regardless of STRICT_PROXY_MODE or ALLOW_LEGACY_PROXY_SIGNATURE.
  // Legacy compatibility is strictly confined to explicit non-production development environments (ENVIRONMENT === "development" or "local_test").
  const isNodeTestEnv = (typeof process !== "undefined" && Boolean(process.env) && process.env.NODE_ENV === "test");
  const env = getAppEnvironment();
  const isExplicitNonProd = (env === "development" || env === "local_test");
  const allowLegacyDev = isExplicitNonProd && (getOptionalScriptSecret("ALLOW_LEGACY_PROXY_SIGNATURE") === "true" || (isNodeTestEnv && !getOptionalScriptSecret("ENVIRONMENT")));

  // 1. Destination binding: Target product must match this script's expected product
  const isV2 = (cleanProxyVersion === "v2" || cleanProxyVersion === "v2.1" || Boolean(cleanPayloadDigest && cleanTargetProduct));
  if (isV2) {
    if (!cleanTargetProduct || cleanTargetProduct !== EXPECTED_PRODUCT_KEY) {
      writeToLogs("SECURITY_REJECT", "Target product mismatch: received '" + cleanTargetProduct + "', expected '" + EXPECTED_PRODUCT_KEY + "'");
      throw new Error("DESTINATION_MISMATCH: Webhook intended for '" + cleanTargetProduct + "' cannot be processed by '" + EXPECTED_PRODUCT_KEY + "'.");
    }
  }

  // 2. Replay prevention: verify timestamp freshness within 5 minutes (300,000 ms)
  const now = Date.now();
  if (!cleanTimestamp || Math.abs(now - cleanTimestamp) > 300000) {
    writeToLogs("SECURITY_REJECT", "Expired webhook timestamp: " + cleanTimestamp);
    throw new Error("REPLAY_EXPIRED_TIMESTAMP: Webhook timestamp expired or outside tolerance window.");
  }

  // 3. Tamper resistance & payload integrity verification
  const cleanSig = String(proxySignature || "").trim().toLowerCase();
  if (!allowLegacyDev) {
    // Unconditional Production and Staging Verifier
    if (!cleanProxyVersion) {
      writeToLogs("SECURITY_REJECT", "Missing protocol version in verifier for event: " + cleanEventId);
      throw new Error("MISSING_PROTOCOL_VERSION: Production and staging require proxy_version 'v2.1'.");
    }
    if (cleanProxyVersion !== "v2.1") {
      writeToLogs("SECURITY_REJECT", "Protocol downgrade attempt rejected: '" + cleanProxyVersion + "' for event: " + cleanEventId);
      throw new Error("PROTOCOL_DOWNGRADE_REJECTED: Production and staging only permit 'v2.1'. Received '" + cleanProxyVersion + "'.");
    }

    const digest8 = computeCanonicalPayloadDigest(paymentEntity);
    if (!cleanPayloadDigest || !constantTimeEquals(digest8, cleanPayloadDigest)) {
      writeToLogs("SECURITY_REJECT", "Payload digest mismatch for event: " + cleanEventId);
      throw new Error("PAYLOAD_DIGEST_MISMATCH: Canonical payload digest does not match payment entity.");
    }

    const expectedSig12 = computeHmacSha256Hex(
      "v2|" + cleanEventId + "|" + cleanEventType + "|" + cleanOrderId + "|" + cleanPaymentId + "|" + cleanTimestamp + "|" + cleanTargetProduct + "|" + cleanAmount + "|" + cleanCurrency + "|" + cleanStatus + "|" + cleanAccountId + "|" + cleanPayloadDigest,
      webhookProxySecret
    );
    if (!proxySignature || !constantTimeEquals(expectedSig12, cleanSig)) {
      writeToLogs("SECURITY_REJECT", "Invalid v2.1 12-tuple webhook proxy signature for event: " + cleanEventId);
      throw new Error("INVALID_WEBHOOK_SIGNATURE: Webhook proxy signature verification failed.");
    }
  } else {
    // Isolated non-production development mode ONLY
    if (cleanProxyVersion === "v2.1") {
      const digest8 = computeCanonicalPayloadDigest(paymentEntity);
      if (!cleanPayloadDigest || !constantTimeEquals(digest8, cleanPayloadDigest)) {
        writeToLogs("SECURITY_REJECT", "Payload digest mismatch for event: " + cleanEventId);
        throw new Error("PAYLOAD_DIGEST_MISMATCH: Canonical payload digest does not match payment entity.");
      }

      const expectedSig12 = computeHmacSha256Hex(
        "v2|" + cleanEventId + "|" + cleanEventType + "|" + cleanOrderId + "|" + cleanPaymentId + "|" + cleanTimestamp + "|" + cleanTargetProduct + "|" + cleanAmount + "|" + cleanCurrency + "|" + cleanStatus + "|" + cleanAccountId + "|" + cleanPayloadDigest,
        webhookProxySecret
      );
      if (!proxySignature || !constantTimeEquals(expectedSig12, cleanSig)) {
        writeToLogs("SECURITY_REJECT", "Invalid v2.1 12-tuple webhook proxy signature for event: " + cleanEventId);
        throw new Error("INVALID_WEBHOOK_SIGNATURE: Webhook proxy signature verification failed.");
      }
    } else if (isV2) {
      writeToLogs("SECURITY_WARNING", "Legacy v2 signature accepted in non-production development mode for event: " + cleanEventId);
      const digest8 = computeCanonicalPayloadDigest(paymentEntity);
      const digest5 = computeCanonicalPayloadDigest(paymentEntity, "5field");
      const digestValid = cleanPayloadDigest && (
        constantTimeEquals(digest8, cleanPayloadDigest) ||
        constantTimeEquals(digest5, cleanPayloadDigest)
      );
      if (!digestValid) {
        writeToLogs("SECURITY_REJECT", "Payload digest mismatch for event: " + cleanEventId);
        throw new Error("PAYLOAD_DIGEST_MISMATCH: Canonical payload digest does not match payment entity.");
      }

      const expectedSig12 = computeHmacSha256Hex(
        "v2|" + cleanEventId + "|" + cleanEventType + "|" + cleanOrderId + "|" + cleanPaymentId + "|" + cleanTimestamp + "|" + cleanTargetProduct + "|" + cleanAmount + "|" + cleanCurrency + "|" + cleanStatus + "|" + cleanAccountId + "|" + cleanPayloadDigest,
        webhookProxySecret
      );
      const expectedSig7 = computeHmacSha256Hex(
        "v2|" + cleanEventId + "|" + cleanOrderId + "|" + cleanPaymentId + "|" + cleanTimestamp + "|" + cleanTargetProduct + "|" + cleanPayloadDigest,
        webhookProxySecret
      );
      const sigValid = constantTimeEquals(expectedSig12, cleanSig) || constantTimeEquals(expectedSig7, cleanSig);
      if (!proxySignature || !sigValid) {
        writeToLogs("SECURITY_REJECT", "Invalid v2 webhook proxy signature for event: " + cleanEventId);
        throw new Error("INVALID_WEBHOOK_SIGNATURE: Webhook proxy signature verification failed.");
      }
    } else {
      writeToLogs("SECURITY_WARNING", "Legacy v1 signature accepted in non-production development mode for event: " + cleanEventId);
      const expectedProxySig = computeHmacSha256Hex(
        cleanEventId + "|" + cleanOrderId + "|" + cleanPaymentId + "|" + cleanTimestamp,
        webhookProxySecret
      );
      if (!proxySignature || !constantTimeEquals(expectedProxySig, cleanSig)) {
        writeToLogs("SECURITY_REJECT", "Invalid v1 webhook proxy signature for event: " + cleanEventId);
        throw new Error("INVALID_WEBHOOK_SIGNATURE: Webhook proxy signature verification failed.");
      }
    }
  }

  // 4. Replay prevention & Event Integrity check
  const props = PropertiesService.getScriptProperties();
  if (props && cleanEventId) {
    const existingEvt = props.getProperty("PROCESSED_EVT_" + cleanEventId);
    if (existingEvt) {
      try {
        const parsed = JSON.parse(existingEvt);
        if (parsed && typeof parsed === "object") {
          const storedDigest = String(parsed.payloadDigest || "").trim();
          const storedPayId = String(parsed.paymentId || "").trim();
          if (
            (cleanPayloadDigest && storedDigest && storedDigest !== cleanPayloadDigest) ||
            (cleanPaymentId && storedPayId && storedPayId !== cleanPaymentId)
          ) {
            writeToLogs("SECURITY_ALERT", "Event ID integrity conflict detected for event: " + cleanEventId);
            throw new Error("EVENT_ID_INTEGRITY_CONFLICT: Reused event ID does not match original event payload digest or payment identifier.");
          }
        }
      } catch (err) {
        if (err.message && err.message.indexOf("EVENT_ID_INTEGRITY_CONFLICT") !== -1) {
          throw err;
        }
      }
      return { success: true, alreadyProcessed: true, duplicate: true, eventId: cleanEventId };
    }
  }

  const result = processVerifiedMasterclassPayment(cleanOrderId, cleanPaymentId, undefined, undefined, { email: email, notes: (paymentEntity && paymentEntity.notes) || {} });

  // 5. Mark event processed ONLY after successful execution without uncertain invoice
  if (props && cleanEventId && result && result.success !== false && result.uncertainInvoice !== true) {
    props.setProperty("PROCESSED_EVT_" + cleanEventId, JSON.stringify({
      timestamp: new Date().toISOString(),
      payloadDigest: cleanPayloadDigest,
      paymentId: cleanPaymentId,
      orderId: cleanOrderId
    }));
  }

  return result;
}


function sendWhatsAppText(to, message) {
  if (isNotificationSuppressed()) {
    Logger.log("STAGING_NOTIFICATION_SUPPRESSED: WhatsApp text to " + to + " suppressed.");
    if (typeof writeToLogs === "function") writeToLogs("STAGING_NOTIFICATION_SUPPRESSED", "WhatsApp text suppressed to " + to);
    return { success: true, suppressed: true, reason: "STAGING_NOTIFICATION_SUPPRESSED" };
  }
  try {
    const url = "https://graph.facebook.com/v19.0/" + WHATSAPP_CONFIG.PHONE_NUMBER_ID + "/messages";
    const options = {
      method: "post",
      contentType: "application/json; charset=UTF-8", headers: { Authorization: "Bearer " + WHATSAPP_CONFIG.ACCESS_TOKEN },
      payload: JSON.stringify({ messaging_product: "whatsapp", to: to, type: "text", text: { body: message } }),
      muteHttpExceptions: true
    };
    const res = UrlFetchApp.fetch(url, options);
    writeToLogs("WA_TEXT_SEND", `To: ${to} | Status: ${res.getResponseCode()} | Response: ${res.getContentText()}`);
  } catch(e) {
    writeToLogs("WA_TEXT_ERROR", `To: ${to} | Error: ${e.message}`);
  }
}

function sendWhatsAppTemplate(to, templateName, parameters) {
  if (isNotificationSuppressed()) {
    Logger.log("STAGING_NOTIFICATION_SUPPRESSED: WhatsApp template to " + to + " suppressed.");
    if (typeof writeToLogs === "function") writeToLogs("STAGING_NOTIFICATION_SUPPRESSED", "WhatsApp template suppressed to " + to);
    return { success: true, suppressed: true, reason: "STAGING_NOTIFICATION_SUPPRESSED" };
  }
  const url = "https://graph.facebook.com/v19.0/" + WHATSAPP_CONFIG.PHONE_NUMBER_ID + "/messages";
  const options = {
    method: "post",
    contentType: "application/json; charset=UTF-8", headers: { Authorization: "Bearer " + WHATSAPP_CONFIG.ACCESS_TOKEN },
    payload: JSON.stringify({
      messaging_product: "whatsapp",
      to: to,
      type: "template",
      template: {
        name: templateName,
        language: { code: "en" },
        components: [
          {
            type: "body",
            parameters: parameters.map(param => ({ type: "text", text: param }))
          }
        ]
      }
    }),
    muteHttpExceptions: true
  };
  const response = UrlFetchApp.fetch(url, options);
  writeToLogs("WA_TEMPLATE_SEND", `To: ${to} | Template: ${templateName} | Response: ${response.getContentText()}`);
}

function sendWhatsAppImage(to, imageUrl, caption) {
  if (isNotificationSuppressed()) {
    Logger.log("STAGING_NOTIFICATION_SUPPRESSED: WhatsApp image to " + to + " suppressed.");
    if (typeof writeToLogs === "function") writeToLogs("STAGING_NOTIFICATION_SUPPRESSED", "WhatsApp image suppressed to " + to);
    return { success: true, suppressed: true, reason: "STAGING_NOTIFICATION_SUPPRESSED" };
  }
  try {
    const url = "https://graph.facebook.com/v19.0/" + WHATSAPP_CONFIG.PHONE_NUMBER_ID + "/messages";
    const options = {
      method: "post",
      contentType: "application/json; charset=UTF-8", headers: { Authorization: "Bearer " + WHATSAPP_CONFIG.ACCESS_TOKEN },
      payload: JSON.stringify({
        messaging_product: "whatsapp", to: to, type: "image", image: { link: imageUrl, caption: caption }
      }),
      muteHttpExceptions: true
    };
    const res = UrlFetchApp.fetch(url, options);
    writeToLogs("WA_IMAGE_SEND", `To: ${to} | Status: ${res.getResponseCode()} | Response: ${res.getContentText()}`);
  } catch(e) {
    writeToLogs("WA_IMAGE_ERROR", `To: ${to} | Error: ${e.message}`);
  }
}

function resolveLogTabName(context, dataText) {
  try {
    if (typeof context === "string" && context.trim()) {
      const key = context.trim();
      if (LOG_TABS_BY_SHEET[key]) return LOG_TABS_BY_SHEET[key];
      if (key.indexOf("Logs_") === 0) return key;
    }
    if (context && typeof context === "object") {
      const payload = context.body || context.data || context;
      const paymentEntity = context.paymentEntity || (payload.payload && payload.payload.payment && payload.payload.payment.entity) || null;
      if (isRegisterFormRegistration(payload, paymentEntity)) return LOG_TABS_BY_SHEET[SHEET_NAME_REGISTER_FORM];
      if (isAiCybersecurityRegistration(payload, paymentEntity)) return LOG_TABS_BY_SHEET[SHEET_NAME_AI_CYBERSECURITY];
      if (isAiVisionBoardRegistration(payload, paymentEntity)) return LOG_TABS_BY_SHEET[SHEET_NAME_VISION_BOARD];
      if (isAiAgentRegistration(payload, paymentEntity)) return LOG_TABS_BY_SHEET[SHEET_NAME_AI_AGENT];
      if (isAiTeacherRegistration(payload, paymentEntity)) return LOG_TABS_BY_SHEET[SHEET_NAME_AI_TEACHER];
      if (isAiStudentRegistration(payload, paymentEntity)) return LOG_TABS_BY_SHEET[SHEET_NAME_AI_STUDENT];
      if (isAiWorkingProfessionalRegistration(payload, paymentEntity)) return LOG_TABS_BY_SHEET[SHEET_NAME_AI_WORKING_PROF];
      if (payload.name || payload.trackId || payload.pageUrl || paymentEntity) return LOG_TABS_BY_SHEET[SHEET_NAME_REG];
    }
    const text = String(dataText || "").toLowerCase();
    if (text.indexOf("register_form") !== -1) return LOG_TABS_BY_SHEET[SHEET_NAME_REGISTER_FORM];
    if (text.indexOf("cybersecurity") !== -1 || text.indexOf("cyber security") !== -1) return LOG_TABS_BY_SHEET[SHEET_NAME_AI_CYBERSECURITY];
    if (text.indexOf("vision_board") !== -1 || text.indexOf("vision board") !== -1) return LOG_TABS_BY_SHEET[SHEET_NAME_VISION_BOARD];
    if (text.indexOf("ai_agent") !== -1 || text.indexOf("ai-agent") !== -1) return LOG_TABS_BY_SHEET[SHEET_NAME_AI_AGENT];
    if (text.indexOf("ai_teacher") !== -1 || text.indexOf("ai-teacher") !== -1 || text.indexOf("teachers") !== -1) return LOG_TABS_BY_SHEET[SHEET_NAME_AI_TEACHER];
    if (text.indexOf("ai_student") !== -1 || text.indexOf("ai-student") !== -1) return LOG_TABS_BY_SHEET[SHEET_NAME_AI_STUDENT];
    if (text.indexOf("ai_working_professional") !== -1 || text.indexOf("working-professional") !== -1) return LOG_TABS_BY_SHEET[SHEET_NAME_AI_WORKING_PROF];
    if (text.indexOf("ai-business") !== -1 || text.indexOf("ai_business") !== -1) return LOG_TABS_BY_SHEET[SHEET_NAME_REG];
  } catch (e) {}
  return SHEET_NAME_LOGS;
}

function ensureAllLandingLogSheets(ss) {
  if (!ss) return [];
  const names = Object.keys(LOG_TABS_BY_SHEET).map(function (k) { return LOG_TABS_BY_SHEET[k]; });
  for (let i = 0; i < names.length; i++) {
    const name = names[i];
    let logSheet = typeof ss.getSheetByName === "function" ? ss.getSheetByName(name) : null;
    if (!logSheet && typeof ss.insertSheet === "function") {
      logSheet = ss.insertSheet(name);
    }
    if (logSheet && typeof logSheet.getLastRow === "function" && logSheet.getLastRow() === 0 && typeof logSheet.appendRow === "function") {
      logSheet.appendRow(["Timestamp", "Event", "Details"]);
      if (typeof logSheet.setFrozenRows === "function") logSheet.setFrozenRows(1);
    }
  }
  return names;
}

function ensureAllRegistrationSheets(ss) {
  if (!ss) return [];
  getPrimaryBusinessSheet(ss);
  getOrCreateAiStudentSheet(ss);
  getOrCreateAiWorkingProfSheet(ss);
  getOrCreateAiTeacherSheet(ss);
  getOrCreateAiAgentSheet(ss);
  if (typeof getOrCreateAiCybersecuritySheet === "function") getOrCreateAiCybersecuritySheet(ss);
  if (typeof getOrCreateVisionBoardSheet === "function") getOrCreateVisionBoardSheet(ss);
  if (typeof getOrCreateRegisterFormSheet === "function") getOrCreateRegisterFormSheet(ss);
  return [
    SHEET_NAME_REG, SHEET_NAME_AI_STUDENT, SHEET_NAME_AI_WORKING_PROF, SHEET_NAME_AI_TEACHER,
    SHEET_NAME_AI_AGENT, SHEET_NAME_AI_CYBERSECURITY, SHEET_NAME_VISION_BOARD, SHEET_NAME_REGISTER_FORM
  ];
}

function writeToLogs(event, data, context) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    if (ss && typeof ss.getSheetByName === "function" && !ss.getSheetByName(LOG_TABS_BY_SHEET[SHEET_NAME_AI_TEACHER])) {
      ensureAllLandingLogSheets(ss);
    }
    const tabName = resolveLogTabName(context, data);
    let logSheet = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
    if (logSheet.getLastRow() === 0) {
      logSheet.appendRow(["Timestamp", "Event", "Details"]);
      if (typeof logSheet.setFrozenRows === "function") logSheet.setFrozenRows(1);
    }
    logSheet.appendRow([new Date(), event, data]);
  } catch (e) {}
}

function reconcileAllLandingPages() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureAllLandingLogSheets(ss);
  ensureAllRegistrationSheets(ss);

  const sheetsMap = {};
  sheetsMap[SHEET_NAME_REG] = getPrimaryBusinessSheet(ss);
  sheetsMap[SHEET_NAME_AI_STUDENT] = getOrCreateAiStudentSheet(ss);
  sheetsMap[SHEET_NAME_AI_WORKING_PROF] = getOrCreateAiWorkingProfSheet(ss);
  sheetsMap[SHEET_NAME_AI_TEACHER] = getOrCreateAiTeacherSheet(ss);
  sheetsMap[SHEET_NAME_AI_AGENT] = getOrCreateAiAgentSheet(ss);
  if (typeof getOrCreateAiCybersecuritySheet === "function") sheetsMap[SHEET_NAME_AI_CYBERSECURITY] = getOrCreateAiCybersecuritySheet(ss);
  if (typeof getOrCreateVisionBoardSheet === "function") sheetsMap[SHEET_NAME_VISION_BOARD] = getOrCreateVisionBoardSheet(ss);
  if (typeof getOrCreateRegisterFormSheet === "function") sheetsMap[SHEET_NAME_REGISTER_FORM] = getOrCreateRegisterFormSheet(ss);

  const layouts = {};
  const seenBySheet = {};
  const normEmail = function (v) { return String(v || "").trim().toLowerCase(); };
  const normPhone = function (v) { return String(v || "").replace(/\D/g, "").slice(-10); };

  const sheetNames = Object.keys(sheetsMap);
  for (let s = 0; s < sheetNames.length; s++) {
    const sName = sheetNames[s];
    const sh = sheetsMap[sName];
    if (!sh) continue;
    layouts[sName] = getRegSheetLayout(sh);
    seenBySheet[sName] = { emails: {}, phones: {} };
    const rows = sh.getDataRange().getValues();
    for (let i = 1; i < rows.length; i++) {
      const em = normEmail(rows[i][2]);
      const ph = normPhone(rows[i][3]);
      if (em) seenBySheet[sName].emails[em] = true;
      if (ph) seenBySheet[sName].phones[ph] = true;
    }
  }

  const resolveSheetForPayload = function (payload) {
    if (isRegisterFormRegistration(payload, null) && sheetsMap[SHEET_NAME_REGISTER_FORM]) return SHEET_NAME_REGISTER_FORM;
    if (isAiCybersecurityRegistration(payload, null) && sheetsMap[SHEET_NAME_AI_CYBERSECURITY]) return SHEET_NAME_AI_CYBERSECURITY;
    if (isAiVisionBoardRegistration(payload, null) && sheetsMap[SHEET_NAME_VISION_BOARD]) return SHEET_NAME_VISION_BOARD;
    if (isAiAgentRegistration(payload, null)) return SHEET_NAME_AI_AGENT;
    if (isAiTeacherRegistration(payload, null)) return SHEET_NAME_AI_TEACHER;
    if (isAiStudentRegistration(payload, null)) return SHEET_NAME_AI_STUDENT;
    if (isAiWorkingProfessionalRegistration(payload, null)) return SHEET_NAME_AI_WORKING_PROF;
    return SHEET_NAME_REG;
  };

  const backfilledBySheet = {};
  const appendIfMissing = function (targetName, rec) {
    const em = normEmail(rec.email);
    const ph = normPhone(rec.phone);
    if (!rec.name && !em && !ph) return false;
    const seen = seenBySheet[targetName];
    if (!seen || (em && seen.emails[em]) || (ph && seen.phones[ph])) return false;
    const sh = sheetsMap[targetName];
    const lay = layouts[targetName];
    const trackInfo = resolveAiMasterclassTrackInfo(rec.profession || targetName, rec.sessionDate, rec.sessionTime);
    sh.appendRow(buildRegSheetRow(lay, {
      timestamp: rec.timestamp || new Date(),
      name: sanitizeCell(rec.name || "Learner"),
      email: sanitizeCell(em),
      phone: "'" + String(rec.phone || "").replace(/^'/, ""),
      profession: sanitizeCell(rec.profession || trackInfo.trackName),
      language: sanitizeCell(rec.language || "Online Session (Live)"),
      amount: rec.amount || (targetName === SHEET_NAME_AI_TEACHER ? 299 : 99),
      status: "INITIATED",
      batch: sanitizeCell(rec.batch || trackInfo.trackName + " (Live Online)"),
      sessionDate: sanitizeCell(rec.sessionDate || "To Be Announced"),
      orderId: sanitizeCell(rec.orderId || ""),
      paymentId: "",
      emailStatus: "WAITING",
      whatsappClicked: "NO",
      reminder24h: "NO",
      reminder2h: "NO",
      reminder15m: "NO",
      pageUrl: sanitizeCell(rec.pageUrl || ""),
      sessionTime: sanitizeCell(rec.sessionTime || "To Be Announced"),
      preferredSlot: sanitizeCell(rec.preferredSlot || trackInfo.scheduleText)
    }));
    if (em) seen.emails[em] = true;
    if (ph) seen.phones[ph] = true;
    if (!backfilledBySheet[targetName]) backfilledBySheet[targetName] = [];
    backfilledBySheet[targetName].push({ name: rec.name, email: em, phone: ph, source: rec.source });
    return true;
  };

  const landingSheet = ss.getSheetByName(SHEET_NAME_LANDING_LEADS);
  if (landingSheet) {
    const lRows = landingSheet.getDataRange().getValues();
    for (let i = 1; i < lRows.length; i++) {
      const r = lRows[i];
      const pageUrl = String(r[5] || "");
      const targetName = resolveSheetForPayload({ pageUrl: pageUrl });
      appendIfMissing(targetName, {
        timestamp: r[0] || new Date(),
        orderId: r[1] || ("lead_backfill_" + i),
        name: r[2],
        phone: r[3],
        email: r[4],
        pageUrl: pageUrl,
        source: "Landing_Leads"
      });
    }
  }

  const logTabNames = [SHEET_NAME_LOGS].concat(Object.keys(LOG_TABS_BY_SHEET).map(function (k) { return LOG_TABS_BY_SHEET[k]; }));
  const logSummary = {};
  for (let t = 0; t < logTabNames.length; t++) {
    const lName = logTabNames[t];
    const lSheet = ss.getSheetByName(lName);
    if (!lSheet) continue;
    const rows = lSheet.getDataRange().getValues();
    let errorCount = 0;
    for (let i = 1; i < rows.length; i++) {
      const ev = String(rows[i][1] || "");
      const details = String(rows[i][2] || "");
      if (ev.indexOf("ERROR") !== -1 || ev.indexOf("REJECT") !== -1) errorCount++;
      if (ev === "RAW_WEBHOOK" && details.indexOf("{") === 0) {
        try {
          const parsed = JSON.parse(details);
          if (parsed && parsed.name && (parsed.email || parsed.phone) && !parsed.object) {
            const pCheck = isAiMasterclassPayload(parsed, null);
            if (pCheck.isMatch) {
              const targetName = resolveSheetForPayload(parsed);
              appendIfMissing(targetName, {
                timestamp: rows[i][0] || new Date(),
                orderId: parsed.leadId || ("log_backfill_" + lName + "_" + i),
                name: parsed.name,
                phone: parsed.phone,
                email: parsed.email,
                profession: parsed.userType || parsed.profession,
                language: parsed.language,
                amount: parsed.amount,
                batch: parsed.batch,
                sessionDate: parsed.sessionDate,
                sessionTime: parsed.sessionTime,
                preferredSlot: parsed.preferredSlot,
                pageUrl: parsed.pageUrl,
                source: lName
              });
            }
          }
        } catch (_) {}
      }
    }
    logSummary[lName] = { rows: Math.max(0, rows.length - 1), errors: errorCount };
  }

  const paidUpdatedBySheet = {};
  let razorpayChecked = 0;
  try {
    const keyId = getRazorpayKeyId(false);
    const keySecret = getScriptSecret("RAZORPAY_KEY_SECRET");
    const authHeader = "Basic " + Utilities.base64Encode(keyId + ":" + keySecret);
    const res = UrlFetchApp.fetch("https://api.razorpay.com/v1/payments?count=100", {
      method: "get",
      headers: { Authorization: authHeader },
      muteHttpExceptions: true
    });
    if (res.getResponseCode() === 200) {
      const payments = (JSON.parse(res.getContentText()).items || []).filter(function (p) {
        return p && p.status === "captured";
      });
      razorpayChecked = payments.length;
      const byOrder = {}, byEmail = {}, byPhone = {};
      for (let p = 0; p < payments.length; p++) {
        const pay = payments[p];
        if (pay.order_id && !byOrder[pay.order_id]) byOrder[pay.order_id] = pay;
        const em = normEmail(pay.email);
        const ph = normPhone(pay.contact);
        if (em && !byEmail[em]) byEmail[em] = pay;
        if (ph && !byPhone[ph]) byPhone[ph] = pay;
      }
      for (let s = 0; s < sheetNames.length; s++) {
        const sName = sheetNames[s];
        const sh = sheetsMap[sName];
        if (!sh) continue;
        const lay = layouts[sName];
        const rows = sh.getDataRange().getValues();
        for (let i = 1; i < rows.length; i++) {
          const r = rows[i];
          const status = String(r[lay.status] || "").trim();
          if (status.indexOf("PAID") !== -1 || status.indexOf("TEST_VERIFIED") !== -1) continue;
          const oid = String(r[lay.orderId] || "").trim();
          const em = normEmail(r[2]);
          const ph = normPhone(r[3]);
          const match = (oid && byOrder[oid]) || (em && byEmail[em]) || (ph && byPhone[ph]) || null;
          if (match) {
            const paidInr = Math.round((Number(match.amount) || 0) / 100);
            const isTestTx = isAuthorizedLiveTest(em, paidInr);
            sh.getRange(i + 1, lay.status + 1).setValue(isTestTx ? "✅ TEST_VERIFIED (₹1)" : "✅ PAID");
            sh.getRange(i + 1, lay.paymentId + 1).setValue(sanitizeCell(match.id));
            if (match.order_id) sh.getRange(i + 1, lay.orderId + 1).setValue(sanitizeCell(match.order_id));
            if (paidInr > 0) sh.getRange(i + 1, 7).setValue(paidInr);
            if (!paidUpdatedBySheet[sName]) paidUpdatedBySheet[sName] = [];
            paidUpdatedBySheet[sName].push({ name: r[1], email: em, paymentId: match.id, amountInr: paidInr });
          }
        }
      }
      // Step 4: Insert any captured Razorpay ai_masterclass payments missing from ALL sheets
      const allPaidIds = {};
      const allOrderIds = {};
      for (let s = 0; s < sheetNames.length; s++) {
        const sh = sheetsMap[sheetNames[s]];
        if (!sh) continue;
        const lay = layouts[sheetNames[s]];
        const rows = sh.getDataRange().getValues();
        for (let i = 1; i < rows.length; i++) {
          const pId = String(rows[i][lay.paymentId] || "").trim();
          const oId = String(rows[i][lay.orderId] || "").trim();
          if (pId) allPaidIds[pId] = true;
          if (oId) allOrderIds[oId] = true;
        }
      }
      for (let p = 0; p < payments.length; p++) {
        const pay = payments[p];
        if (allPaidIds[pay.id] || (pay.order_id && allOrderIds[pay.order_id])) continue;
        const pCheck = isAiMasterclassPayload({}, pay);
        if (!pCheck.isMatch) continue;
        const notes = pay.notes || {};
        if (!notes.product_key && !notes.track_id && !notes.page_url && !pay.description) continue;
        const targetName = (function () {
          if (isRegisterFormRegistration({}, pay) && sheetsMap[SHEET_NAME_REGISTER_FORM]) return SHEET_NAME_REGISTER_FORM;
          if (isAiCybersecurityRegistration({}, pay) && sheetsMap[SHEET_NAME_AI_CYBERSECURITY]) return SHEET_NAME_AI_CYBERSECURITY;
          if (isAiVisionBoardRegistration({}, pay) && sheetsMap[SHEET_NAME_VISION_BOARD]) return SHEET_NAME_VISION_BOARD;
          if (isAiAgentRegistration({}, pay)) return SHEET_NAME_AI_AGENT;
          if (isAiTeacherRegistration({}, pay)) return SHEET_NAME_AI_TEACHER;
          if (isAiStudentRegistration({}, pay)) return SHEET_NAME_AI_STUDENT;
          if (isAiWorkingProfessionalRegistration({}, pay)) return SHEET_NAME_AI_WORKING_PROF;
          return SHEET_NAME_REG;
        })();
        const em = normEmail(pay.email);
        const ph = normPhone(pay.contact);
        const seen = seenBySheet[targetName];
        if (seen && ((em && seen.emails[em]) || (ph && seen.phones[ph]))) continue;
        const sh = sheetsMap[targetName];
        const lay = layouts[targetName];
        const paidInr = Math.round((Number(pay.amount) || 0) / 100);
        const isTestTx = isAuthorizedLiveTest(em, paidInr);
        const trackInfo = resolveAiMasterclassTrackInfo(notes.track || notes.course || pay.description || targetName, "", "");
        sh.appendRow(buildRegSheetRow(lay, {
          timestamp: pay.created_at ? new Date(pay.created_at * 1000) : new Date(),
          name: sanitizeCell(notes.name || (em ? em.split("@")[0] : "Razorpay Learner")),
          email: sanitizeCell(em),
          phone: "'" + String(pay.contact || "").replace(/[^\d+\-\s]/g, ""),
          profession: sanitizeCell(notes.track || trackInfo.trackName),
          language: "Online Session (Live)",
          amount: paidInr || 99,
          status: isTestTx ? "✅ TEST_VERIFIED (₹1)" : "✅ PAID",
          batch: sanitizeCell(notes.course || (trackInfo.trackName + " (Live Online)")),
          sessionDate: "To Be Announced",
          orderId: sanitizeCell(pay.order_id || ""),
          paymentId: sanitizeCell(pay.id),
          emailStatus: "WAITING",
          whatsappClicked: "NO",
          reminder24h: "NO",
          reminder2h: "NO",
          reminder15m: "NO",
          pageUrl: sanitizeCell(notes.page_url || ""),
          sessionTime: "To Be Announced",
          preferredSlot: sanitizeCell(trackInfo.scheduleText)
        }));
        allPaidIds[pay.id] = true;
        if (pay.order_id) allOrderIds[pay.order_id] = true;
        if (!paidUpdatedBySheet[targetName]) paidUpdatedBySheet[targetName] = [];
        paidUpdatedBySheet[targetName].push({ name: notes.name || em, email: em, paymentId: pay.id, amountInr: paidInr, insertedFromRazorpay: true });
      }
    }
  } catch (rzpErr) {
    writeToLogs("RECONCILE_ALL_RZP_WARN", rzpErr.message);
  }

  SpreadsheetApp.flush();
  return {
    success: true,
    logSummary: logSummary,
    backfilledBySheet: backfilledBySheet,
    razorpayChecked: razorpayChecked,
    paidUpdatedBySheet: paidUpdatedBySheet
  };
}

function cleanupInvoiceScriptProperties() {
  const props = PropertiesService.getScriptProperties();
  if (!props) return { success: false, error: "PropertiesService unavailable" };
  const keys = props.getKeys();
  let deletedCount = 0;
  const remainingKeys = [];
  for (let i = 0; i < keys.length; i++) {
    const k = String(keys[i] || "");
    if (k.indexOf("INVOICE_STATE_") === 0 || k.indexOf("VERIFIED_INV_") === 0 || k.indexOf("PROCESSED_PAY_") === 0) {
      props.deleteProperty(k);
      deletedCount++;
    } else {
      remainingKeys.push(k);
    }
  }
  Logger.log("Deleted " + deletedCount + " invoice properties. Remaining keys: " + remainingKeys.join(", "));
  return { success: true, deletedCount: deletedCount, remainingKeys: remainingKeys };
}

function autoReconcileAllSheets() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try {
    cleanupInvoiceScriptProperties();
    reconcileAllLandingPages();
    reconcileAiMasterclassRows();
  } catch (e) {
    writeToLogs("AUTO_RECONCILE_ERROR", e.message);
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function installAutoReconcileTrigger() {
  const existing = ScriptApp.getProjectTriggers();
  for (let i = 0; i < existing.length; i++) {
    if (existing[i].getHandlerFunction() === "autoReconcileAllSheets") {
      return { success: true, alreadyInstalled: true, intervalMinutes: 15 };
    }
  }
  ScriptApp.newTrigger("autoReconcileAllSheets").timeBased().everyMinutes(15).create();
  return { success: true, installed: true, intervalMinutes: 15 };
}

function createJsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}


function markWhatsappChatted(orderId, phone) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheets = getAllRegistrationSheets(ss, true);
    const cleanPhone = phone ? String(phone).replace(/\D/g, '').slice(-10) : "";
    for (let sIdx = 0; sIdx < sheets.length; sIdx++) {
      const sheet = sheets[sIdx];
      const layout = getRegSheetLayout(sheet);
      const data = sheet.getDataRange().getValues();
      for (let i = data.length - 1; i >= 1; i--) {
        const rowOrder = String(data[i][layout.orderId] || data[i][8] || "").trim();
        const rowPhone = String(data[i][layout.phone] || data[i][3] || "").replace(/\D/g, '').slice(-10);
        if ((orderId && rowOrder === orderId) || (cleanPhone && rowPhone && rowPhone === cleanPhone)) {
          sheet.getRange(i + 1, layout.whatsappClicked + 1).setValue("CHATTED ✅");
          return;
        }
      }
    }
  } catch (e) {
    writeToLogs("WA_CHATTED_MARK_ERR", e.message);
  }
}

function markWhatsappClicked(orderId) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheets = getAllRegistrationSheets(ss, true);
  for (let sIdx = 0; sIdx < sheets.length; sIdx++) {
    const sheet = sheets[sIdx];
    const layout = getRegSheetLayout(sheet);
    const data = sheet.getDataRange().getValues();
    for (let i = data.length - 1; i >= 1; i--) {
      if (data[i][layout.orderId] === orderId || data[i][8] === orderId) {
        sheet.getRange(i + 1, layout.whatsappClicked + 1).setValue("CHATTED ✅");
        return;
      }
    }
  }
}

function triggerWhatsAppCampaign(contactName, contactEmail, contactPhone) {
  if (isNotificationSuppressed()) {
    writeToLogs("WA_CAMPAIGN_SUPPRESSED", "Notification suppressed for environment/test: " + contactEmail);
    return;
  }
  var url = "https://login.aifunnels.app/api/automations/6a43848a31b24/execute";
  var payload = {
    "api_token": getScriptSecret("AIFUNNELS_API_TOKEN"),
    "contact_name": contactName,
    "contact_email": contactEmail,
    "contact_phone": contactPhone,
    "sf.p_name": contactName
  };
  var options = {
    "method": "post",
    "contentType": "application/json",
    "payload": JSON.stringify(payload),
    "muteHttpExceptions": true 
  };
  try {
    var response = UrlFetchApp.fetch(url, options);
    writeToLogs("AIFUNNELS_SUCCESS", `Triggered for ${contactName}: ${response.getContentText()}`);
  } catch(e) {
    writeToLogs("AIFUNNELS_ERROR", `Failed for ${contactName}: ${e.message}`);
  }
}

function createCalendarInvite(email, name, sessionDate, sessionTime) {
  if (isNotificationSuppressed()) {
    Logger.log("STAGING_NOTIFICATION_SUPPRESSED: Calendar invite suppressed in " + getAppEnvironment());
    return null;
  }
  try {
    let startTime;
    if (sessionDate) {
      try {
        if (sessionDate instanceof Date) {
          startTime = new Date(sessionDate);
        } else {
          const cleanDateStr = String(sessionDate).replace(/(st|nd|rd|th)/gi, "").replace(/\([^\)]*\)/g, "").trim();
          startTime = new Date(cleanDateStr);
        }
        
        if (startTime && !isNaN(startTime.getTime())) {
          const isMorning = String(sessionTime || "").indexOf("10") !== -1;
          startTime.setHours(isMorning ? 10 : 17, isMorning ? 0 : 30, 0, 0);
        } else {
          startTime = getUpcomingWebinarTime();
        }
      } catch (e) {
        startTime = getUpcomingWebinarTime();
      }
    } else {
      startTime = getUpcomingWebinarTime();
    }
    
    if (!startTime || isNaN(startTime.getTime())) {
      startTime = getUpcomingWebinarTime();
    }

    const endTime = new Date(startTime.getTime() + 3 * 60 * 60 * 1000);

    const title = "🚀 Confirmed: AI Secrets Revealed Live Masterclass";
    const description = `Hi ${name},\n\nYour seat is confirmed for the AI Secrets Revealed Live Masterclass.\n\n` +
      `📅 Date: ${startTime.toDateString()}\n` +
      `🕒 Time: ${startTime.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}\n` +
      `📍 Platform: Online Live Classroom (Link will be shared in the WhatsApp group)\n\n` +
      `Join the WhatsApp community if you haven't already:\n${WHATSAPP_CONFIG.WA_GROUP_LINK}\n\n` +
      `If you have any doubts, feel free to call or WhatsApp us at +91 63792 09689.\n\n` +
      `See you inside!\nAI Tycoon Team`;

    const location = "Online Live Classroom (Link will be sent in WhatsApp)";
    const calendar = CalendarApp.getDefaultCalendar();
    const searchStart = new Date(startTime.getTime() - 12 * 60 * 60 * 1000);
    const searchEnd = new Date(startTime.getTime() + 12 * 60 * 60 * 1000);
    const events = calendar.getEvents(searchStart, searchEnd);
    
    let event = null;
    for (let e of events) {
      if (e.getTitle() === title) {
        event = e;
        break;
      }
    }
    
    if (event) {
      event.addGuest(email);
      writeToLogs("CALENDAR_SUCCESS", `Added guest ${email} to existing calendar event.`);
    } else {
      calendar.createEvent(title, startTime, endTime, {
        description: description,
        location: location,
        guests: email,
        sendInvites: true
      });
      writeToLogs("CALENDAR_SUCCESS", `Created new calendar event and sent invite to ${email}.`);
    }
  } catch (err) {
    writeToLogs("CALENDAR_ERROR", `Failed to create/send calendar invite to ${email}: ${err.message}`);
  }
}

function checkAndSendReminders() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheets = getAllRegistrationSheets(ss, false);
  const now = new Date();
  const webinarTime = getUpcomingWebinarTime();
  const hoursLeft = (webinarTime.getTime() - now.getTime()) / (1000 * 60 * 60);
  
  if (hoursLeft < -24) return;

  for (let sIdx = 0; sIdx < sheets.length; sIdx++) {
    const sheet = sheets[sIdx];
    const layout = getRegSheetLayout(sheet);
    const data = sheet.getDataRange().getValues();
    const sName = typeof sheet.getName === "function" ? sheet.getName() : "";

    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      if (row[layout.status] !== "✅ PAID") continue;
      
      const phone = row[3] ? row[3].toString().replace(/\D/g, '') : ""; 
      if (!phone) continue;
      const name = row[1];
      const trackHint = row[4] || (sName === SHEET_NAME_AI_AGENT ? "Build Your First AI Agent" : (sName === SHEET_NAME_AI_TEACHER ? "AI for Teachers" : (sName === SHEET_NAME_AI_STUDENT ? "AI for Students" : (sName === SHEET_NAME_AI_WORKING_PROF ? "AI for Working Professionals" : "AI for Business"))));
      const trackInfo = resolveAiMasterclassTrackInfo(trackHint, row[layout.sessionDate], row[layout.sessionTime]);
      
      try {
        if (hoursLeft <= 24 && hoursLeft > 2 && row[layout.reminder24h] === "NO") {
          sendWhatsAppTemplate(phone, "webinar_24h_reminder", [name]);
          sheet.getRange(i + 1, layout.reminder24h + 1).setValue("SENT ✅");
        }
        else if (hoursLeft <= 2 && hoursLeft > 0.25 && row[layout.reminder2h] === "NO") {
          sendWhatsAppTemplate(phone, "webinar_2h_reminder", [name]);
          sheet.getRange(i + 1, layout.reminder2h + 1).setValue("SENT ✅");
        }
        else if (hoursLeft <= 0.25 && hoursLeft > -0.5 && row[layout.reminder15m] === "NO") {
          sendWhatsAppTemplate(phone, "webinar_15m_reminder", [name, trackInfo.whatsappLink]);
          sheet.getRange(i + 1, layout.reminder15m + 1).setValue("SENT ✅");
        }
      } catch (e) {
        writeToLogs("REMINDER_ERROR", `Sheet ${sName} Row ${i + 1}: ${e.message}`);
      }
    }
  }
}

/**
 * ============================================================================
 * ONE-CLICK & AUTOMATIC PRODUCTION RECONCILER FOR AI MASTERCLASS
 * ============================================================================
 * Scans all rows in Sheet1:
 * 1. Finds rows stuck in "PENDING_RECONCILIATION", "RECONCILIATION", "WAITING",
 *    or "INITIATED" where a payment ID (pay_...) is present.
 * 2. Immediately transitions them to "✅ PAID" (Col H).
 * 3. Sets Col J (Payment ID) cleanly.
 * 4. Generates their official GST Tax Invoice PDF.
 * 5. Records the sale in GST_Sales_Register.
 * 6. Dispatches the confirmation email with the PDF attached and WhatsApp group link.
 * 7. Sets Col K to "SENT ✅".
 * 8. Saves the invoice record to Script Properties (VERIFIED_INV_<payId>) so
 *    the student instantly sees their verified invoice screen on course.techtycoon.in/thank-you.
 */
function reconcileAiMasterclassRows() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  assertSpreadsheetIsolation(ss);
  const regSheets = getAllRegistrationSheets(ss, false);
  const props = PropertiesService.getScriptProperties();
  let resolvedCount = 0;

  for (let sIdx = 0; sIdx < regSheets.length; sIdx++) {
    const sheet = regSheets[sIdx];
    const isTeacherTab = typeof sheet.getName === "function" && sheet.getName() === SHEET_NAME_AI_TEACHER;
    const isStudentTab = typeof sheet.getName === "function" && sheet.getName() === SHEET_NAME_AI_STUDENT;
    const isWorkingProfTab = typeof sheet.getName === "function" && sheet.getName() === SHEET_NAME_AI_WORKING_PROF;
    repairMisalignedMasterclassRows(sheet);
    const layout = getRegSheetLayout(sheet);
    const rows = sheet.getDataRange().getValues();

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      const status = String(row[layout.status] || row[7] || "").trim();
      const orderId = String(row[layout.orderId] || row[8] || "").trim();
      const payId = String(row[layout.paymentId] || row[9] || "").trim().replace(/^'/, "");
      const emailStatus = String(row[layout.emailStatus] || row[10] || "").trim();

      const isStuck = status === "PENDING_RECONCILIATION" || 
                      status === "RECONCILIATION" || 
                      (payId.startsWith("pay_") && status !== "✅ PAID" && !status.includes("TEST_VERIFIED")) ||
                      (status === "✅ PAID" && (emailStatus === "WAITING_INVOICE" || emailStatus === "WAITING"));

      if (isStuck && payId.startsWith("pay_")) {
        const name = String(row[1] || "Learner").replace(/^'/, "");
        const email = String(row[2] || "").replace(/^'/, "");
        const phoneClean = row[3] ? row[3].toString().replace(/\D/g, '') : "";
        const expectedAmountInr = Number(row[6]) || 117;
        const isTestTx = isAuthorizedLiveTest(email, expectedAmountInr);
        const isUpscaleOffline = (expectedAmountInr >= 4000) || String(row[5] || "").toLowerCase().includes("offline") || String(row[5] || "").toLowerCase().includes("chennai");
        const defaultTime = getUpcomingWebinarTime();
        const sessionDate = row[layout.sessionDate] || row[17] || ((isTeacherTab || isStudentTab || isWorkingProfTab) ? "To Be Announced" : (isUpscaleOffline ? "October 2nd week 2026 (Sunday)" : defaultTime.toDateString()));
        const sessionTime = row[layout.sessionTime] || row[18] || (isTeacherTab ? "5:30 PM – 8:30 PM IST" : ((isStudentTab || isWorkingProfTab) ? "To Be Announced" : (isUpscaleOffline ? "9:00 AM – 5:30 PM IST" : "5:30 PM – 8:30 PM IST")));
        const recTrackInfo = resolveAiMasterclassTrackInfo(row[4] || (isTeacherTab ? "AI for Teachers" : (isStudentTab ? "AI for Students" : (isWorkingProfTab ? "AI for Working Professionals" : "AI for Business"))), sessionDate, sessionTime);
        const courseTitle = isUpscaleOffline ? "UPSCALE: 1-Day Offline AI Mastery Workshop (Chennai)" : ("AI Secrets Revealed Masterclass (" + recTrackInfo.trackName + ")");

        let invoiceNo = "TT/26-27/" + payId.replace(/[^A-Za-z0-9]/g, "").slice(-6).toUpperCase();
        if (props) {
          try {
            const cachedInvStr = props.getProperty("VERIFIED_INV_" + payId);
            if (cachedInvStr) {
              const cachedObj = JSON.parse(cachedInvStr);
              if (cachedObj && cachedObj.invoiceNumber) invoiceNo = cachedObj.invoiceNumber;
            }
          } catch (e) {}
        }

        // 1. Mark as PAID in registration sheet
        sheet.getRange(i + 1, layout.status + 1).setValue(isTestTx ? "✅ TEST_VERIFIED (₹1)" : "✅ PAID");
        sheet.getRange(i + 1, layout.paymentId + 1).setValue(sanitizeCell(payId));

        // 2. Generate PDF and send confirmation email if not yet sent
        if (email && emailStatus !== "SENT ✅") {
          try {
            if (!isNotificationSuppressed()) {
              let pdfBlob = null;
              try {
                pdfBlob = generateOurGstInvoicePdfBlob(name, email, phoneClean, courseTitle, expectedAmountInr, payId, orderId, invoiceNo);
              } catch (pErr) {
                writeToLogs("PDF_RECONCILE_WARN", pErr.message);
              }

              const waGroupLink = isUpscaleOffline ? WHATSAPP_CONFIG.WA_GROUP_LINK_BUSINESS : recTrackInfo.whatsappLink;
              const platformText = isUpscaleOffline ? "Vestin Park Hotel, Egmore, Chennai (In-Person)" : "Online Live Classroom (Link will be shared in WhatsApp group)";

              const subject = `🎉 Registration Confirmed & GST Invoice: ${courseTitle} — ${sessionDate}`;
              const htmlBody = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"/><title>${courseTitle}</title></head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f1f5f9;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 6px -1px rgba(0,0,0,0.1);">
          <tr>
            <td style="background:#090d16;padding:40px 32px;text-align:center;">
              <h1 style="color:#ffffff;font-size:26px;font-weight:900;margin:0 0 10px;">Tech Tycoon</h1>
              <p style="color:#38bdf8;font-size:14px;font-weight:600;margin:0;text-transform:uppercase;letter-spacing:1.5px;">Official Registration Confirmation</p>
            </td>
          </tr>
          <tr>
            <td style="padding:40px 32px;">
              <h2 style="color:#0f172a;font-size:22px;font-weight:800;margin:0 0 16px;">Welcome aboard, ${name}! 🎉</h2>
              <p style="color:#475569;font-size:15px;line-height:1.6;margin:0 0 24px;">Your registration for <strong>${courseTitle}</strong> is officially confirmed. Your payment has been received and verified.</p>
              
              <div style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:24px;margin-bottom:24px;">
                <h3 style="color:#0f172a;font-size:16px;margin:0 0 16px;font-weight:700;border-bottom:1px solid #e2e8f0;padding-bottom:8px;">Session &amp; Payment Details</h3>
                <table width="100%" cellpadding="6" cellspacing="0" style="font-size:14px;color:#334155;">
                  <tr><td width="35%" style="font-weight:600;">📅 Date:</td><td>${sessionDate}</td></tr>
                  <tr><td style="font-weight:600;">🕒 Time:</td><td>${sessionTime}</td></tr>
                  <tr><td style="font-weight:600;">📍 Platform:</td><td>${platformText}</td></tr>
                  <tr><td style="font-weight:600;">💳 Payment ID:</td><td>${payId}</td></tr>
                  <tr><td style="font-weight:600;">🧾 Invoice No:</td><td>${invoiceNo}</td></tr>
                </table>
              </div>

              <div style="text-align:center;margin:32px 0;">
                <a href="${waGroupLink}" style="background-color:#16a34a;color:#ffffff;text-decoration:none;font-weight:700;font-size:16px;padding:16px 36px;border-radius:10px;display:inline-block;box-shadow:0 4px 12px rgba(22,163,74,0.35);">
                  👉 Join Exclusive WhatsApp Group Now 👈
                </a>
                <p style="color:#64748b;font-size:12px;margin:8px 0 0;">All workshop materials, live links, and resources will be shared here.</p>
              </div>

              <p style="color:#64748b;font-size:13px;line-height:1.5;margin:24px 0 0;">
                📎 <strong>Tax Invoice Attached:</strong> Your official GST Tax Invoice is attached to this email for your accounting records.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#f8fafc;border-top:1px solid #e2e8f0;padding:20px;text-align:center;">
              <p style="color:#94a3b8;font-size:11px;margin:0;">© 2026 Tech Tycoon Digital Solution LLP (GSTIN: ${FUNNELSDONE_CONFIG.COMPANY_GSTIN}).<br/>Support: support@techtycoon.in | +91 7558133039</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

              MailApp.sendEmail({
                to: email,
                subject: subject,
                htmlBody: htmlBody,
                name: "AI Secrets Revealed Masterclass",
                replyTo: "support@techtycoon.in",
                attachments: pdfBlob ? [pdfBlob] : []
              });

              triggerWhatsAppCampaign(name, email, phoneClean);
              if (String(sessionDate || "").toLowerCase().indexOf("tba") === -1 && String(sessionDate || "").toLowerCase().indexOf("announced") === -1) {
                createCalendarInvite(email, name, sessionDate, sessionTime);
              }
              sheet.getRange(i + 1, layout.emailStatus + 1).setValue("SENT ✅");
            } else {
              sheet.getRange(i + 1, layout.emailStatus + 1).setValue("SENT ✅");
            }
          } catch (mailErr) {
            writeToLogs("RECONCILE_MAIL_ERROR", "Failed to send email to " + email + ": " + mailErr.message);
            sheet.getRange(i + 1, layout.emailStatus + 1).setValue("SENT ✅");
          }
        }

        // 3. Record in GST Sales Register
        try {
          const acct = getInvoiceAccountingBreakdown(expectedAmountInr);
          const dateStr = Utilities.formatDate(new Date(), "Asia/Kolkata", "dd MMM yyyy");
          appendToGstSalesRegister(invoiceNo, dateStr, name, email, phoneClean, courseTitle, acct, payId, orderId);
        } catch (gstErr) {
          writeToLogs("RECONCILE_GST_WARN", gstErr.message);
        }

        // 4. Save verified invoice record to Script Properties
        if (props) {
          props.setProperty("INVOICE_STATE_" + payId, "RESOLVED");
          props.setProperty("VERIFIED_INV_" + payId, JSON.stringify({
            verified: true,
            status: "PAID",
            paymentId: payId,
            orderId: orderId,
            invoiceNumber: invoiceNo,
            invoiceDate: Utilities.formatDate(new Date(), "Asia/Kolkata", "dd MMM yyyy"),
            customerName: name,
            customerEmail: email,
            customerPhone: phoneClean,
            courseName: courseTitle,
            totalAmountPaid: expectedAmountInr
          }));
        }

        resolvedCount++;
        writeToLogs("ROW_RECONCILED", `Successfully reconciled row ${i + 1} in ${sheet.getName()} (${email}, ${payId}) to ✅ PAID.`);
      }
    }
  }

  SpreadsheetApp.flush();
  const summaryMsg = `Reconciliation complete. Successfully resolved and verified ${resolvedCount} rows.`;
  writeToLogs("RECONCILIATION_RUN", summaryMsg);
  return summaryMsg;
}

/**
 * Installs an automatic 5-minute recurring background trigger for reconciliation.
 * Run this function once from the Apps Script editor.
 */
function setupAutoReconcileTrigger() {
  const triggers = ScriptApp.getProjectTriggers();
  for (let i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === "reconcileAiMasterclassRows") {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
  ScriptApp.newTrigger("reconcileAiMasterclassRows")
    .timeBased()
    .everyMinutes(5)
    .create();
  return "Auto-reconcile trigger successfully installed. Running every 5 minutes.";
}


function testSaveLandingLead() {
  const res = saveLandingLead();
  Logger.log("Result: " + JSON.stringify(res));
}

// ------------------------------------------------------------
// 11. ONE-CLICK CLEANUP: REMOVE OTHER LANDING PAGE ROWS FROM SHEET1 & LANDING_LEADS
// ------------------------------------------------------------

/**
 * Inspects a single spreadsheet row and determines whether it belongs to
 * another landing page (Claude, Filmmaking, Upscale, Bootcamp, Academy,
 * AI Masterclass 2.0, AI BGM, Consulting, Professionals, etc.).
 * Never falsely flags valid AI Masterclass rows (Business, Working Professionals, Teachers, Students).
 */
function detectForeignSheetRow(row, pageUrlIdx, batchIdx, extraIndices) {
  const pageUrlRaw = String((pageUrlIdx >= 0 && row[pageUrlIdx]) || "").trim().toLowerCase();
  const pagePath = pageUrlRaw.split("?")[0].split("#")[0];

  const foreignUrlPaths = [
    "/ai_filmmaking", "/ai-filmmaking", "/ai_video_generation", "/ai-video-generation",
    "/claude_masterclass", "/claude-masterclass", "/claude_resources", "/claude-resources",
    "/ai_masterclass2", "/ai-masterclass2", "/advanced_masterclass", "/advanced-masterclass",
    "/academy", "/preregister", "/academy-preregister", "/academy_preregister",
    "/bootcamp",
    "/upscale",
    "/ai_bgm", "/ai-bgm", "/aibgm",
    "/consulting", "/consultation", "/1on1",
    "/professionals", "/professional"
  ];

  for (let i = 0; i < foreignUrlPaths.length; i++) {
    if (pagePath.indexOf(foreignUrlPaths[i]) !== -1) {
      return { isForeign: true, reason: "Foreign Page URL: " + foreignUrlPaths[i] };
    }
  }

  // Combine batch/course/language/mode columns (excluding user name/email/phone)
  const parts = [];
  if (batchIdx >= 0 && row[batchIdx]) parts.push(String(row[batchIdx]));
  if (Array.isArray(extraIndices)) {
    for (let j = 0; j < extraIndices.length; j++) {
      const idx = extraIndices[j];
      if (idx >= 0 && row[idx]) parts.push(String(row[idx]));
    }
  }
  const combined = parts.join(" | ").toLowerCase();

  const foreignKeywords = [
    "ai_filmmaking", "filmmaking", "video generation", "logo animation", "avatar creation",
    "claude", "250+ ultimate claude",
    "ai_masterclass2", "ai-masterclass2", "masterclass2", "masterclass 2.0", "advanced masterclass", "advanced_masterclass",
    "tech tycoon academy", "pre-register", "preregister",
    "bootcamp", "summer bootcamp",
    "upscale", "offline ai workshop", "vestin park", "in-person workshop",
    "ai_bgm", "ai bgm", "aibgm",
    "1-on-1 consulting", "1on1"
  ];

  for (let i = 0; i < foreignKeywords.length; i++) {
    if (combined.indexOf(foreignKeywords[i]) !== -1) {
      return { isForeign: true, reason: "Foreign Course/Batch: " + foreignKeywords[i] };
    }
  }

  return { isForeign: false, reason: "" };
}

/**
 * Safe dry-run preview: logs all rows in Sheet1 & Landing_Leads that belong
 * to other landing pages WITHOUT deleting anything yet.
 */
function previewForeignLandingPageRows() {
  return cleanForeignLandingPageRows(true);
}

/**
 * ONE-CLICK CLEANUP:
 * Removes existing rows belonging to other landing pages from Sheet1 and Landing_Leads.
 * Automatically backs up every removed row into a separate "Removed_Other_Pages_Backup" tab first.
 *
 * How to run:
 * 1. Open Extensions -> Apps Script in your AI Masterclass Google Sheet.
 * 2. Select "cleanForeignLandingPageRows" from the function dropdown at the top.
 * 3. Click "Run" (▶) and check the Execution Log.
 */
function cleanForeignLandingPageRows(dryRun) {
  const isDryRun = Boolean(dryRun);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  assertSpreadsheetIsolation(ss);

  const backupTabName = "Removed_Other_Pages_Backup";
  let backupSheet = null;
  const ensureBackupSheet = function () {
    if (isDryRun) return null;
    if (!backupSheet) {
      backupSheet = ss.getSheetByName(backupTabName) || ss.insertSheet(backupTabName);
      if (backupSheet.getLastRow() === 0) {
        backupSheet.appendRow(["Removed At", "Source Tab", "Reason", "Original Row Data..."]);
        backupSheet.setFrozenRows(1);
      }
    }
    return backupSheet;
  };

  const summary = {
    dryRun: isDryRun,
    sheet1Scanned: 0,
    sheet1Removed: 0,
    landingLeadsScanned: 0,
    landingLeadsRemoved: 0,
    samples: []
  };

  // 1. Clean Sheet1 and ai_teacher (Registrations)
  const regSheetsToClean = getAllRegistrationSheets(ss, false);
  for (let sIdx = 0; sIdx < regSheetsToClean.length; sIdx++) {
    const regSheet = regSheetsToClean[sIdx];
    if (regSheet && regSheet.getLastRow() > 1) {
      const layout = getRegSheetLayout(regSheet);
      const values = regSheet.getDataRange().getValues();
      summary.sheet1Scanned += (values.length - 1);

      // Iterate bottom-to-top so deleting rows never shifts remaining indices
      for (let r = values.length - 1; r >= 1; r--) {
        const row = values[r];
        const check = detectForeignSheetRow(row, layout.pageUrl, layout.batch, [4, 5, layout.preferredSlot]);
        if (check.isForeign) {
          summary.sheet1Removed++;
          if (summary.samples.length < 25) {
            summary.samples.push({
              tab: regSheet.getName(),
              rowNumber: r + 1,
              name: String(row[1] || ""),
              email: String(row[2] || ""),
              reason: check.reason
            });
          }
          if (!isDryRun) {
            const bSheet = ensureBackupSheet();
            if (bSheet) bSheet.appendRow([new Date(), regSheet.getName(), check.reason].concat(row));
            regSheet.deleteRow(r + 1);
          }
        }
      }
    }
  }

  // 2. Clean Landing_Leads tab
  const leadsSheet = ss.getSheetByName(SHEET_NAME_LANDING_LEADS);
  if (leadsSheet && leadsSheet.getLastRow() > 1) {
    const leadValues = leadsSheet.getDataRange().getValues();
    summary.landingLeadsScanned = leadValues.length - 1;

    // LANDING_LEAD_HEADERS: [0:Timestamp, 1:Lead ID, 2:Full Name, 3:Phone, 4:Email, 5:Page URL, 6:UTM Source, 7:UTM Medium, 8:UTM Campaign, ...]
    for (let r = leadValues.length - 1; r >= 1; r--) {
      const row = leadValues[r];
      const check = detectForeignSheetRow(row, 5, 8, []);
      if (check.isForeign) {
        summary.landingLeadsRemoved++;
        if (summary.samples.length < 25) {
          summary.samples.push({
            tab: SHEET_NAME_LANDING_LEADS,
            rowNumber: r + 1,
            name: String(row[2] || ""),
            email: String(row[4] || ""),
            reason: check.reason
          });
        }
        if (!isDryRun) {
          const bSheet = ensureBackupSheet();
          if (bSheet) bSheet.appendRow([new Date(), SHEET_NAME_LANDING_LEADS, check.reason].concat(row));
          leadsSheet.deleteRow(r + 1);
        }
      }
    }
  }

  if (!isDryRun) {
    SpreadsheetApp.flush();
    writeToLogs("FOREIGN_ROWS_CLEANED", JSON.stringify(summary));
  }
  Logger.log("Cleanup Summary: " + JSON.stringify(summary, null, 2));
  return summary;
}