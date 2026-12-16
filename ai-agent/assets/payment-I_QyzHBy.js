const APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycby0fX7tjbOciJbg0Mw1SRMhlazBe4FG1Ko-f5mIFCW6Y7zGKHGZjdUZQKXclfye1FzegA/exec";
const RAZORPAY_CHECKOUT_JS = "https://checkout.razorpay.com/v1/checkout.js";
const RAZORPAY_PUBLIC_KEY = "rzp_live_U4RK9N1R7VClgw";
const LEGAL_NAME = "Tech Tycoon Digital Solution LLP";
const TEST_EMAILS = [
  "ambroseselva001@gmail.com",
  "techtycoondigitalsolutions@gmail.com",
];

const PLANS = {
  live: {
    amount: 99,
    planName: "Live Hands-on Class",
    hasPdfMaterial: "NO",
  },
  resources: {
    amount: 499,
    planName: "Live Class + Resources",
    hasPdfMaterial: "YES",
  },
};

let razorpayScriptPromise;
let lastOrderMeta = null;

function loadRazorpay() {
  if (typeof window !== "undefined" && window.Razorpay) {
    return Promise.resolve();
  }
  if (!razorpayScriptPromise) {
    razorpayScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = RAZORPAY_CHECKOUT_JS;
      script.onload = resolve;
      script.onerror = () => {
        razorpayScriptPromise = undefined;
        script.remove();
        reject(new Error("Razorpay checkout failed to load"));
      };
      document.head.append(script);
    });
  }
  return razorpayScriptPromise;
}

async function postToAppsScript(payload) {
  const response = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(25000),
  });
  const data = await response.json();
  if (!response.ok || !data || !data.success) {
    throw new Error((data && data.error) || "Payment request failed");
  }
  return data;
}

export async function pay({ plan, name, mobile, email }) {
  const planCfg = PLANS[plan] || PLANS.live;
  const cleanMobile = String(mobile || "").replace(/\D/g, "").slice(-10);
  const cleanEmail = String(email || "").trim().toLowerCase();
  const cleanName = String(name || "").trim();
  const isTestEmail = TEST_EMAILS.includes(cleanEmail);
  const effectiveAmount = isTestEmail ? 1 : planCfg.amount;
  const courseName =
    planCfg.hasPdfMaterial === "YES"
      ? "Build Your First AI Agent + Resources"
      : "Build Your First AI Agent";

  lastOrderMeta = {
    name: cleanName,
    email: cleanEmail,
    mobile: cleanMobile,
    amount: effectiveAmount,
    planName: planCfg.planName,
    hasPdfMaterial: planCfg.hasPdfMaterial,
    courseName,
  };

  const orderData = await postToAppsScript({
    trackId: "ai_agent",
    sheetTab: "ai_agent",
    pageUrl: typeof window !== "undefined" ? window.location.href : "https://course.techtycoon.in/ai-agent/",
    userType: "Build Your First AI Agent",
    course: courseName,
    batch:
      `Build Your First AI Agent (Live Online)` +
      (planCfg.hasPdfMaterial === "YES" ? " + Resources (₹499)" : ""),
    name: cleanName,
    email: cleanEmail,
    phone: `+91${cleanMobile}`,
    countryCode: "+91",
    isInternational: false,
    language: "English",
    preferredSlot: "Upcoming Batch",
    sessionDate: "To Be Announced",
    sessionTime: "To Be Announced",
    hasPdfMaterial: planCfg.hasPdfMaterial,
    baseAmount: effectiveAmount,
    gstAmount: 0,
    noGst: true,
    amount: effectiveAmount,
    seats: 1,
  });

  if (!orderData.orderId) {
    throw new Error("Missing Razorpay order details");
  }

  if (typeof window !== "undefined" && typeof window.fbq === "function") {
    try {
      window.fbq(
        "trackSingle",
        "1077721348415196",
        "Lead",
        {
          content_name: "Build Your First AI Agent",
          content_category: "AI Session",
          value: effectiveAmount,
          currency: "INR",
        },
        { eventID: orderData.leadId || orderData.orderId }
      );
    } catch (_) {}
  }

  await loadRazorpay();

  return new Promise((resolve) => {
    const rzp = new window.Razorpay({
      key: orderData.keyId || RAZORPAY_PUBLIC_KEY,
      order_id: orderData.orderId,
      amount: effectiveAmount * 100,
      currency: "INR",
      name: LEGAL_NAME,
      description: planCfg.planName,
      prefill: {
        name: cleanName,
        email: cleanEmail,
        contact: `+91${cleanMobile}`,
      },
      theme: { color: "#1976d2" },
      handler: (res) => resolve(res),
      modal: {
        confirm_close: true,
        ondismiss: () => resolve(null),
      },
    });
    rzp.open();
  });
}

export async function verify(paymentResponse) {
  const meta = lastOrderMeta || {
    name: "",
    email: "",
    mobile: "",
    amount: 99,
    planName: "Live Hands-on Class",
    hasPdfMaterial: "NO",
    courseName: "Build Your First AI Agent",
  };

  const verifyData = await postToAppsScript({
    paymentSuccess: true,
    razorpay_order_id: paymentResponse.razorpay_order_id,
    razorpay_payment_id: paymentResponse.razorpay_payment_id,
    razorpay_signature: paymentResponse.razorpay_signature,
    trackId: "ai_agent",
    sheetTab: "ai_agent",
    pageUrl: typeof window !== "undefined" ? window.location.href : "https://course.techtycoon.in/ai-agent/",
    isInternational: false,
    email: meta.email,
    name: meta.name,
    phone: meta.mobile ? `+91${meta.mobile}` : "",
    language: "English",
    userType: "Build Your First AI Agent",
    preferredSlot: "Upcoming Batch",
    sessionDate: "To Be Announced",
    sessionTime: "To Be Announced",
    baseAmount: meta.amount,
    gstAmount: 0,
    noGst: true,
    amount: meta.amount,
    hasPdfMaterial: meta.hasPdfMaterial,
    course: meta.courseName,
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
    `&course=${encodeURIComponent(meta.courseName)}` +
    `&amount=${encodeURIComponent(paidAmount)}` +
    `&name=${encodeURIComponent(meta.name)}` +
    `&email=${encodeURIComponent(meta.email)}` +
    `&phone=${encodeURIComponent(meta.mobile ? `+91${meta.mobile}` : "")}`;

  setTimeout(() => {
    window.location.href = thankYouUrl;
  }, 600);

  return {
    plan_name: meta.planName,
    amount: paidAmount,
    payment_id: paymentId,
  };
}
