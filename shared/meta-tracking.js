/**
 * ============================================================================
 * TECH TYCOON — UNIFIED META PIXEL TRACKING HELPER FOR STANDALONE PAGES
 * Single Source of Truth Pixel ID: 1077721348415196 (AI_Secret_Revealed_Ads)
 *
 * Standardized 5-Stage Conversion Funnel:
 *   1. PageView          — Once on initial load
 *   2. ViewContent       — Once per course landing page visit
 *   3. InitiateCheckout  — When registration / checkout modal opens
 *   4. Lead              — ONLY on valid form submission (eventID dedupe + Advanced Matching)
 *   5. Purchase          — ONLY on verified Razorpay payment (eventID dedupe + Advanced Matching)
 * ============================================================================
 */
(function (win, doc) {
  "use strict";

  var PIXEL_ID = "1077721348415196";

  function ensurePixelLoaded() {
    try {
      if (!win.fbq) {
        var n = (win.fbq = function () {
          n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
        });
        if (!win._fbq) win._fbq = n;
        n.push = n;
        n.loaded = true;
        n.version = "2.0";
        n.queue = [];
        var t = doc.createElement("script");
        t.async = true;
        t.src = "https://connect.facebook.net/en_US/fbevents.js";
        var s = doc.getElementsByTagName("script")[0];
        if (s && s.parentNode) s.parentNode.insertBefore(t, s);
        else doc.head.appendChild(t);
      }
      if (!win.__TT_META_INITIALIZED__) {
        win.__TT_META_INITIALIZED__ = true;
        win.fbq("init", PIXEL_ID);
        win.fbq("track", "PageView");
      }
    } catch (_) {}
  }

  function safeSessionGet(key) {
    try {
      return win.sessionStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function safeSessionSet(key, val) {
    try {
      win.sessionStorage.setItem(key, val);
    } catch (_) {}
  }

  function applyAdvancedMatching(user) {
    if (!user || typeof win.fbq !== "function") return;
    try {
      var userData = {};
      var cleanEmail = String(user.email || "").trim().toLowerCase();
      var cleanPhone = String(user.phone || "").replace(/\D/g, "");
      var parts = String(user.name || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
      var cleanCountry = String(user.country || "in").trim().toLowerCase();

      if (cleanEmail) userData.em = cleanEmail;
      if (cleanPhone) userData.ph = cleanPhone;
      if (parts.length > 0) userData.fn = parts[0];
      if (parts.length > 1) userData.ln = parts.slice(1).join(" ");
      if (cleanCountry) userData.country = cleanCountry;

      if (Object.keys(userData).length > 0) {
        win.fbq("init", PIXEL_ID, userData);
      }
    } catch (_) {}
  }

  function trackViewContent(params) {
    ensurePixelLoaded();
    if (typeof win.fbq !== "function" || !params) return;
    try {
      var payload = {
        content_ids: [params.contentId || "course_landing"],
        content_name: params.contentName || doc.title || "Tech Tycoon Course",
        content_category: params.contentCategory || "AI Course Landing Page",
        content_type: "product",
        currency: params.currency || "INR"
      };
      if (typeof params.value === "number" && !isNaN(params.value)) {
        payload.value = params.value;
      }
      win.fbq("track", "ViewContent", payload);
    } catch (_) {}
  }

  function trackInitiateCheckout(params) {
    ensurePixelLoaded();
    if (typeof win.fbq !== "function" || !params) return;
    try {
      var payload = {
        content_ids: [params.contentId || "course_landing"],
        content_name: params.contentName || doc.title || "Tech Tycoon Course",
        content_category: params.contentCategory || "Course Registration Modal",
        content_type: "product",
        currency: params.currency || "INR",
        num_items: params.numItems || 1
      };
      if (typeof params.value === "number" && !isNaN(params.value)) {
        payload.value = params.value;
      }
      win.fbq("track", "InitiateCheckout", payload);
    } catch (_) {}
  }

  function trackLead(params) {
    ensurePixelLoaded();
    if (!params) return false;
    var eventId = String(params.eventId || "").trim();
    if (!eventId) return false;

    var key = "lead_tracked_" + eventId;
    if (safeSessionGet(key) === "true") return false;
    safeSessionSet(key, "true");

    if (typeof win.fbq !== "function") return false;
    try {
      applyAdvancedMatching(params.user);
      var payload = {
        content_ids: [params.contentId || "course_landing"],
        content_name: params.contentName || doc.title || "Tech Tycoon Course",
        content_category: params.contentCategory || "Course Registration Form",
        content_type: "product",
        currency: params.currency || "INR"
      };
      if (typeof params.value === "number" && !isNaN(params.value)) {
        payload.value = params.value;
      }
      win.fbq("track", "Lead", payload, { eventID: eventId });
      return true;
    } catch (_) {
      return false;
    }
  }

  function trackPurchase(params) {
    ensurePixelLoaded();
    if (!params) return false;
    var eventId = String(params.eventId || "").trim();
    if (!eventId) return false;

    var key = "purchase_tracked_" + eventId;
    if (safeSessionGet(key) === "true") return false;
    safeSessionSet(key, "true");

    if (typeof win.fbq !== "function") return false;
    try {
      applyAdvancedMatching(params.user);
      var payload = {
        content_ids: [params.contentId || "course_landing"],
        content_name: params.contentName || doc.title || "Tech Tycoon Course",
        content_category: params.contentCategory || "Course Purchase",
        content_type: "product",
        currency: params.currency || "INR",
        num_items: params.numItems || 1,
        value: typeof params.value === "number" && !isNaN(params.value) ? params.value : 0
      };
      win.fbq("track", "Purchase", payload, { eventID: eventId });
      return true;
    } catch (_) {
      return false;
    }
  }

  ensurePixelLoaded();

  win.TTMeta = {
    PIXEL_ID: PIXEL_ID,
    ensurePixelLoaded: ensurePixelLoaded,
    applyAdvancedMatching: applyAdvancedMatching,
    trackViewContent: trackViewContent,
    trackInitiateCheckout: trackInitiateCheckout,
    trackLead: trackLead,
    trackPurchase: trackPurchase
  };
})(window, document);
