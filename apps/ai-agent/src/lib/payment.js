// Razorpay Checkout via Google Apps Script (creates order, verifies signature & logs to ai_agent sheet tab).
import { site } from '../site.config.js';
import { findPlan, plans } from '../registration.js';

const CHECKOUT = 'https://checkout.razorpay.com/v1/checkout.js';
const TEST_EMAILS = [
  'ambroseselva001@gmail.com',
  'techtycoondigitalsolutions@gmail.com',
];

let loading;
let lastOrderMeta = null;

const loadCheckout = () => (loading ??= new Promise((done, fail) => {
  if (typeof window !== 'undefined' && window.Razorpay) {
    done();
    return;
  }
  const s = document.createElement('script');
  s.src = CHECKOUT;
  s.onload = done;
  s.onerror = () => { loading = undefined; s.remove(); fail(new Error('Razorpay did not load')); };
  document.head.append(s);
}));

async function postToAppsScript(payload) {
  const res = await fetch(site.appsScriptUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(25000),
  });
  const data = await res.json();
  if (!res.ok || !data || !data.success) {
    throw new Error((data && data.error) || 'Payment request failed');
  }
  return data;
}

// Resolves with Razorpay's response, or null if the person closes the window.
export async function pay({ plan, name, mobile, email, occupation }) {
  const selectedPlan = findPlan(plan) || plans[0];
  const hasPdfMaterial = selectedPlan.id === 'resources' ? 'YES' : 'NO';
  const cleanMobile = String(mobile || '').replace(/\D/g, '').slice(-10);
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(name || '').trim();
  const cleanOccupation = String(occupation || '').trim();
  const isTestEmail = TEST_EMAILS.includes(cleanEmail);
  const effectiveAmount = isTestEmail ? 1 : selectedPlan.price;
  const planName = selectedPlan.name;
  const courseName =
    hasPdfMaterial === 'YES'
      ? 'Build Your First AI Agent + PDF Material'
      : 'Build Your First AI Agent';
  const userTypeLabel = cleanOccupation
    ? `${cleanOccupation} — ${courseName}`
    : courseName;

  lastOrderMeta = {
    name: cleanName,
    email: cleanEmail,
    mobile: cleanMobile,
    occupation: cleanOccupation,
    userType: userTypeLabel,
    amount: effectiveAmount,
    planName,
    hasPdfMaterial,
    courseName,
  };

  const order = await postToAppsScript({
    trackId: 'ai_agent',
    sheetTab: 'ai_agent',
    pageUrl: typeof window !== 'undefined' ? window.location.href : site.canonicalUrl,
    userType: userTypeLabel,
    profession: cleanOccupation,
    course: courseName,
    batch:
      hasPdfMaterial === 'YES'
        ? 'AI Agents LIVE Masterclass (Online) + PDF Material (₹499)'
        : 'AI Agents LIVE Masterclass (Online)',
    name: cleanName,
    email: cleanEmail,
    phone: `+91${cleanMobile}`,
    countryCode: '+91',
    isInternational: false,
    language: 'English',
    preferredSlot: 'Upcoming Batch',
    sessionDate: 'To Be Announced',
    sessionTime: 'To Be Announced',
    hasPdfMaterial,
    baseAmount: effectiveAmount,
    gstAmount: 0,
    noGst: true,
    amount: effectiveAmount,
    seats: 1,
  });

  if (!order.orderId) {
    throw new Error('Missing Razorpay order details');
  }

  await loadCheckout();

  return new Promise((done) => {
    new window.Razorpay({
      key: order.keyId || site.razorpayPublicKeyFallback,
      order_id: order.orderId,
      amount: effectiveAmount * 100,
      currency: 'INR',
      name: site.legalName,
      description: planName,
      prefill: { name: cleanName, email: cleanEmail, contact: `+91${cleanMobile}` },
      theme: { color: '#1976d2' },
      handler: done,
      modal: { confirm_close: true, ondismiss: () => done(null) },
    }).open();
  });
}

export async function verify(paymentResponse) {
  const meta = lastOrderMeta || {
    name: '',
    email: '',
    mobile: '',
    occupation: '',
    userType: 'Build Your First AI Agent',
    amount: 99,
    planName: 'AI Agents LIVE Masterclass',
  };

  const verifyData = await postToAppsScript({
    paymentSuccess: true,
    razorpay_order_id: paymentResponse.razorpay_order_id,
    razorpay_payment_id: paymentResponse.razorpay_payment_id,
    razorpay_signature: paymentResponse.razorpay_signature,
    trackId: 'ai_agent',
    sheetTab: 'ai_agent',
    pageUrl: typeof window !== 'undefined' ? window.location.href : site.canonicalUrl,
    isInternational: false,
    email: meta.email,
    name: meta.name,
    phone: meta.mobile ? `+91${meta.mobile}` : '',
    language: 'English',
    userType: meta.userType,
    profession: meta.occupation,
    preferredSlot: 'Upcoming Batch',
    sessionDate: 'To Be Announced',
    sessionTime: 'To Be Announced',
    baseAmount: meta.amount,
    gstAmount: 0,
    noGst: true,
    amount: meta.amount,
    hasPdfMaterial: meta.hasPdfMaterial || 'NO',
    course: meta.courseName || 'Build Your First AI Agent',
  });

  const paidAmount = Number(verifyData.amount) || meta.amount;
  const paymentId = paymentResponse.razorpay_payment_id;
  const orderId = paymentResponse.razorpay_order_id;

  if (verifyData.invoiceToken) {
    try {
      sessionStorage.setItem(`inv_tok_${paymentId}`, verifyData.invoiceToken);
    } catch (_) {}
    try {
      localStorage.setItem(`inv_tok_${paymentId}`, verifyData.invoiceToken);
    } catch (_) {}
  }

  const thankYouUrl =
    `/thank-you?paymentId=${encodeURIComponent(paymentId)}` +
    `&orderId=${encodeURIComponent(orderId)}` +
    `&track=ai_agent` +
    `&course=${encodeURIComponent(meta.courseName || 'Build Your First AI Agent')}`;

  setTimeout(() => {
    window.location.href = thankYouUrl;
  }, 800);

  return {
    plan_name: meta.planName,
    amount: paidAmount,
    payment_id: paymentId,
  };
}
