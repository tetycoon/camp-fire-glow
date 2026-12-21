/**
 * ============================================================================
 * TECH TYCOON — UNIFIED META PIXEL TRACKING ENGINE (course.techtycoon.in)
 * Single Source of Truth Pixel ID: 1077721348415196 (AI_Secret_Revealed_Ads)
 *
 * Standardized 5-Stage Conversion Funnel:
 *   1. PageView          — Once per page load / SPA route change
 *   2. ViewContent       — Once per course landing page visit
 *   3. InitiateCheckout  — When registration / checkout modal opens
 *   4. Lead              — ONLY on valid form submission (strict eventID dedupe + Advanced Matching)
 *   5. Purchase          — ONLY on verified Razorpay payment (strict eventID dedupe + Advanced Matching)
 * ============================================================================
 */

export const META_PIXEL_ID = "1077721348415196";

export interface MetaUserData {
  name?: string;
  email?: string;
  phone?: string;
  country?: string;
}

export interface MetaContentParams {
  contentId: string;
  contentName: string;
  contentCategory?: string;
  value?: number;
  currency?: string;
  numItems?: number;
}

export interface MetaLeadParams extends MetaContentParams {
  eventId: string;
  user?: MetaUserData;
}

export interface MetaPurchaseParams extends MetaContentParams {
  eventId: string;
  user?: MetaUserData;
}

function getFbq(): ((...args: any[]) => void) | null {
  if (typeof window === "undefined") return null;
  const fn = (window as any).fbq;
  return typeof fn === "function" ? fn : null;
}

function safeSessionGet(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSessionSet(key: string, val: string): void {
  try {
    sessionStorage.setItem(key, val);
  } catch {
    // Ignore storage errors in private mode
  }
}

/**
 * Re-initializes the single Meta Pixel with normalized customer info so
 * Meta's fbevents.js hashes and attaches Advanced Matching fields (em, ph, fn, ln, country).
 */
export function applyMetaAdvancedMatching(user?: MetaUserData): void {
  if (!user) return;
  const fbq = getFbq();
  if (!fbq) return;

  try {
    const userData: Record<string, string> = {};
    const cleanEmail = String(user.email || "").trim().toLowerCase();
    const cleanPhone = String(user.phone || "").replace(/\D/g, "");
    const parts = String(user.name || "")
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    const cleanCountry = String(user.country || "in")
      .trim()
      .toLowerCase();

    if (cleanEmail) userData.em = cleanEmail;
    if (cleanPhone) userData.ph = cleanPhone;
    if (parts.length > 0) userData.fn = parts[0];
    if (parts.length > 1) userData.ln = parts.slice(1).join(" ");
    if (cleanCountry) userData.country = cleanCountry;

    if (Object.keys(userData).length > 0) {
      fbq("init", META_PIXEL_ID, userData);
    }
  } catch {
    // Never let analytics interfere with user flow
  }
}

/**
 * Stage 1: PageView — tracked once per URL transition.
 */
export function trackMetaPageView(): void {
  const fbq = getFbq();
  if (!fbq) return;
  try {
    fbq("track", "PageView");
  } catch {
    // ignore
  }
}

/**
 * Stage 2: ViewContent — tracked once per course page load.
 */
export function trackMetaViewContent(params: MetaContentParams): void {
  const fbq = getFbq();
  if (!fbq) return;
  try {
    const payload: Record<string, any> = {
      content_ids: [params.contentId],
      content_name: params.contentName,
      content_category: params.contentCategory || "AI Course Landing Page",
      content_type: "product",
      currency: params.currency || "INR",
    };
    if (typeof params.value === "number" && !Number.isNaN(params.value)) {
      payload.value = params.value;
    }
    fbq("track", "ViewContent", payload);
  } catch {
    // ignore
  }
}

/**
 * Stage 3: InitiateCheckout — tracked when user opens the registration/checkout modal.
 * Replaces codeless button-click rules with structured product/value metadata.
 */
export function trackMetaInitiateCheckout(params: MetaContentParams): void {
  const fbq = getFbq();
  if (!fbq) return;
  try {
    const payload: Record<string, any> = {
      content_ids: [params.contentId],
      content_name: params.contentName,
      content_category: params.contentCategory || "Course Registration Modal",
      content_type: "product",
      currency: params.currency || "INR",
      num_items: params.numItems || 1,
    };
    if (typeof params.value === "number" && !Number.isNaN(params.value)) {
      payload.value = params.value;
    }
    fbq("track", "InitiateCheckout", payload);
  } catch {
    // ignore
  }
}

/**
 * Stage 4: Lead — strictly fired ONLY on valid registration form submission.
 * Deduplicated via sessionStorage + Meta eventID and enriched with Advanced Matching.
 */
export function trackMetaLead(params: MetaLeadParams): boolean {
  const eventId = String(params.eventId || "").trim();
  if (!eventId) return false;

  const storageKey = `lead_tracked_${eventId}`;
  if (safeSessionGet(storageKey) === "true") {
    return false;
  }
  safeSessionSet(storageKey, "true");

  const fbq = getFbq();
  if (!fbq) return false;

  try {
    applyMetaAdvancedMatching(params.user);
    const payload: Record<string, any> = {
      content_ids: [params.contentId],
      content_name: params.contentName,
      content_category: params.contentCategory || "Course Registration Form",
      content_type: "product",
      currency: params.currency || "INR",
    };
    if (typeof params.value === "number" && !Number.isNaN(params.value)) {
      payload.value = params.value;
    }
    fbq("track", "Lead", payload, { eventID: eventId });
    return true;
  } catch {
    return false;
  }
}

/**
 * Stage 5: Purchase — strictly fired ONLY after verified Razorpay payment.
 * Deduplicated via sessionStorage (`purchase_tracked_<paymentId>`) + Meta eventID.
 */
export function trackMetaPurchase(params: MetaPurchaseParams): boolean {
  const eventId = String(params.eventId || "").trim();
  if (!eventId) return false;

  const storageKey = `purchase_tracked_${eventId}`;
  if (safeSessionGet(storageKey) === "true") {
    return false;
  }
  safeSessionSet(storageKey, "true");

  const fbq = getFbq();
  if (!fbq) return false;

  try {
    applyMetaAdvancedMatching(params.user);
    const payload: Record<string, any> = {
      content_ids: [params.contentId],
      content_name: params.contentName,
      content_category: params.contentCategory || "Course Purchase",
      content_type: "product",
      currency: params.currency || "INR",
      num_items: params.numItems || 1,
      value: typeof params.value === "number" && !Number.isNaN(params.value) ? params.value : 0,
    };
    fbq("track", "Purchase", payload, { eventID: eventId });
    return true;
  } catch {
    return false;
  }
}
