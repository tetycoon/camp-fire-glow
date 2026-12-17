// Meta Pixel event helper for AI Agents LIVE Masterclass.
// Uses a single primary Pixel ID configured in site.config.js (pending confirmation).
import { site } from '../site.config.js';

const CONTENT_NAME = 'AI Agents LIVE Masterclass';
const VALUE_INR = 99;
let initialized = false;

export function initMetaPixel() {
  const pixelId = String(site.metaPixelId || '').trim();
  if (!pixelId || typeof window === 'undefined' || initialized) return false;
  initialized = true;

  if (typeof window.fbq !== 'function') {
    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = '2.0';
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  }

  window.fbq('init', pixelId);
  return true;
}

const canTrack = () => Boolean(String(site.metaPixelId || '').trim()) && typeof window !== 'undefined' && typeof window.fbq === 'function';

export function trackPageView() {
  if (!canTrack()) return;
  if (window.__ttAiAgentPageViewTracked) return;
  window.__ttAiAgentPageViewTracked = true;
  window.fbq('track', 'PageView');
}

export function trackViewContent() {
  if (!canTrack()) return;
  if (window.__ttAiAgentViewContentTracked) return;
  window.__ttAiAgentViewContentTracked = true;
  window.fbq('track', 'ViewContent', {
    content_name: CONTENT_NAME,
    currency: 'INR',
    value: VALUE_INR,
  });
}

export function trackLead(eventId) {
  if (!canTrack()) return;
  window.fbq('track', 'Lead', {
    content_name: CONTENT_NAME,
    currency: 'INR',
    value: VALUE_INR,
  }, eventId ? { eventID: eventId } : undefined);
}

export function trackInitiateCheckout(eventId) {
  if (!canTrack()) return;
  window.fbq('track', 'InitiateCheckout', {
    content_name: CONTENT_NAME,
    currency: 'INR',
    value: VALUE_INR,
    num_ids: 1,
  }, eventId ? { eventID: eventId } : undefined);
}

export function trackVerifiedPurchase({ paymentId, amount }) {
  if (!canTrack() || !paymentId) return;
  const key = `tt_ai_agent_purchase_${paymentId}`;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
  } catch (_) {}

  window.fbq('track', 'Purchase', {
    currency: 'INR',
    value: Number(amount) || VALUE_INR,
    content_name: CONTENT_NAME,
  }, { eventID: paymentId });
}
