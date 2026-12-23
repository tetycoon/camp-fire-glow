// Razorpay Checkout via Tech Tycoon Google Apps Script (saves to ai_agent tab).
import { site } from '../site.config.js';
import { findPlan } from '../registration.js';

const APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycby0fX7tjbOciJbg0Mw1SRMhlazBe4FG1Ko-f5mIFCW6Y7zGKHGZjdUZQKXclfye1FzegA/exec';
const CHECKOUT = 'https://checkout.razorpay.com/v1/checkout.js';
const TEST_EMAILS = ['ambroseselva001@gmail.com', 'techtycoondigitalsolutions@gmail.com'];
const WA_COMMUNITY_URL = 'https://chat.whatsapp.com/G4HL4rpiKCgDvXgNn2gWXx';

function getAttribution() {
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'];
  const params = new URLSearchParams(window.location.search);
  const out = {};
  for (const k of keys) {
    const val = params.get(k) || sessionStorage.getItem(k) || '';
    if (val) out[k] = val;
  }
  return out;
}

async function postAppsScript(body) {
  const res = await fetch(APPS_SCRIPT_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(25000),
  });
  const data = await res.json();
  if (!res.ok || data.success === false) {
    throw new Error(data.error || 'Could not process request');
  }
  return data;
}

let loading;
const loadCheckout = () => (loading ??= new Promise((done, fail) => {
  if (window.Razorpay) { done(); return; }
  const s = document.createElement('script');
  s.src = CHECKOUT; s.onload = done;
  s.onerror = () => { loading = undefined; s.remove(); fail(new Error('Razorpay did not load')); };
  document.head.append(s);
}));

let lastOrderMeta = null;

// Resolves with Razorpay's response, or null if the person closes the window.
export async function pay({ plan: planId, ...person }) {
  const planObj = findPlan(planId) || { id: 'live', price: 99, name: 'Live Hands-on Class' };
  const email = String(person.email || '').trim().toLowerCase();
  const isTest = TEST_EMAILS.includes(email);
  const amountInr = isTest ? 1 : planObj.price;
  const isResources = planObj.id === 'resources';
  const leadId = 'lead_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 9);
  const attr = getAttribution();

  const checkoutPromise = loadCheckout();
  const order = await postAppsScript({
    leadId,
    ...attr,
    utm: attr,
    userAgent: navigator.userAgent || '',
    trackId: 'ai_agent',
    sheetTab: 'ai_agent',
    userType: 'Build Your First AI Agent',
    pageUrl: window.location.href,
    name: person.name,
    email,
    phone: `+91${person.mobile}`,
    countryCode: '+91',
    isInternational: false,
    language: 'Online Session (Live)',
    batch: isResources ? 'Build Your First AI Agent + Resources (₹499)' : 'Build Your First AI Agent (Live Online)',
    hasPdfMaterial: isResources ? 'YES' : 'NO',
    course: isResources ? 'Build Your First AI Agent + Resources' : 'Build Your First AI Agent',
    amount: amountInr,
    sessionDate: 'To Be Announced',
    sessionTime: 'To Be Announced',
    preferredSlot: 'Upcoming Batch (AI-Agent Batch-101)',
  });

  if (!order.orderId || !order.keyId) {
    throw new Error(order.error || 'Could not create Razorpay order');
  }

  lastOrderMeta = {
    name: person.name,
    email,
    phone: `+91${person.mobile}`,
    planName: planObj.name,
    amountInr,
    orderId: order.orderId,
  };

  if (typeof window.fbq === 'function') {
    const leadEvId = String(order.leadId || order.orderId || leadId);
    if (!sessionStorage.getItem(`lead_tracked_${leadEvId}`)) {
      sessionStorage.setItem(`lead_tracked_${leadEvId}`, '1');
      try {
        window.fbq('track', 'Lead', {
          content_name: 'Build Your First AI Agent',
          content_category: 'AI Agent Workshop',
          value: amountInr,
          currency: 'INR',
        }, { eventID: leadEvId });
      } catch (_) {}
    }
    try {
      window.fbq('track', 'InitiateCheckout', {
        content_name: 'Build Your First AI Agent',
        value: amountInr,
        currency: 'INR',
      });
    } catch (_) {}
  }

  await checkoutPromise;
  return new Promise((done) => {
    new window.Razorpay({
      key: order.keyId,
      order_id: order.orderId,
      amount: amountInr * 100,
      currency: 'INR',
      name: site.legalName,
      description: planObj.name,
      prefill: { name: person.name, email, contact: `+91${person.mobile}` },
      notes: {
        product_key: 'ai_masterclass',
        track_id: 'ai_agent',
        sheet_tab: 'ai_agent',
        page_url: window.location.href,
      },
      theme: { color: '#1976d2' },
      handler: done,
      modal: { confirm_close: true, ondismiss: () => done(null) },
    }).open();
  });
}

export async function verify(response) {
  const meta = lastOrderMeta || { planName: 'Live Hands-on Class', amountInr: 99 };
  const paymentId = String(response?.razorpay_payment_id || '').trim();
  const orderId = String(response?.razorpay_order_id || meta.orderId || '').trim();
  const signature = String(response?.razorpay_signature || '').trim();

  await postAppsScript({
    action: 'payment_success',
    paymentSuccess: true,
    trackId: 'ai_agent',
    sheetTab: 'ai_agent',
    pageUrl: window.location.href,
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
    razorpay_signature: signature,
    amount: meta.amountInr,
    name: meta.name,
    email: meta.email,
    phone: meta.phone,
  });

  if (typeof window.fbq === 'function' && paymentId && !sessionStorage.getItem(`purchase_tracked_${paymentId}`)) {
    sessionStorage.setItem(`purchase_tracked_${paymentId}`, '1');
    try {
      window.fbq('track', 'Purchase', {
        content_name: 'Build Your First AI Agent',
        value: meta.amountInr,
        currency: 'INR',
      }, { eventID: paymentId });
    } catch (_) {}
  }

  return {
    plan_name: meta.planName,
    amount: meta.amountInr,
    payment_id: paymentId,
    order_id: orderId,
    whatsapp_url: WA_COMMUNITY_URL,
    thank_you_url: `/thank-you?paymentId=${encodeURIComponent(paymentId)}&orderId=${encodeURIComponent(orderId)}&track=ai_agent`,
  };
}
