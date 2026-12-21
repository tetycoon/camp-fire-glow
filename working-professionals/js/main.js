/* =========================================================
   EDIT YOUR SESSION DETAILS HERE
   Leave a value as "" to keep the placeholder text in the HTML.
   ========================================================= */
const CONFIG = {
  mode: "",           // e.g. "Live online on Zoom" or "In person, Pune"

  // WhatsApp enquiry (country code + number, digits only)
  whatsappNumber: "917558133039",
  whatsappMessage: "Hi, I am interested in joining the AI-Powered Career Development Session. Please share the details.",

  // Google Apps Script web app URL that saves registrations to your Google Sheet ("ai_working_professional").
  registrationEndpoint: "https://script.google.com/macros/s/AKfycby0fX7tjbOciJbg0Mw1SRMhlazBe4FG1Ko-f5mIFCW6Y7zGKHGZjdUZQKXclfye1FzegA/exec",
  razorpayFallbackKey: "rzp_live_T2CbVONQc6qrqj",
  whatsappCommunity: "https://chat.whatsapp.com/CWsR7KiGTxfKWB54Vb2K3N",

  // Packages shown in the form. Prices are display only here; the Google Apps Script
  // sets the real amount from the package key, so keep both in sync.
  packages: {
    session: { name: "Session Only", price: 99 },
    bundle: { name: "Session + Document", price: 499 }
  },

  // One Razorpay Payment Page / Payment Link per package (fixed amount on each page).
  paymentUrls: {
    session: "",   // ₹99 page,  e.g. https://pages.razorpay.com/ai-session-99
    bundle: ""     // ₹499 page, e.g. https://pages.razorpay.com/ai-session-499
  }
};
const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");

document.documentElement.classList.add("js");

/* ---------- Apply config ---------- */
const waLink = (text = CONFIG.whatsappMessage) =>
  `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;

document.querySelectorAll("[data-wa]").forEach((a) => { a.href = waLink(); });

document.querySelectorAll("[data-bind]").forEach((el) => {
  const value = CONFIG[el.dataset.bind];
  if (value) el.textContent = value;
});

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

/* ---------- Header: shadow on scroll + mobile menu ---------- */
const header = document.querySelector(".site-header");
const nav = document.getElementById("nav");
const toggle = document.querySelector(".menu-toggle");

const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

const setMenu = (open) => {
  nav.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
};
// Guarded: a missing menu must never stop the registration code below from running.
if (nav && toggle) {
  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
}

/* =========================================================
   REGISTRATION FORM  →  Google Sheet  →  ₹99 Razorpay payment
   Nothing here pretends to save or take payment: step 2 only
   appears after the Google Sheet endpoint confirms the save.
   ========================================================= */
const regDialog = document.getElementById("register");
const regForm = document.getElementById("reg-form");

if (regDialog && regForm) {
  const payStep = regDialog.querySelector('[data-step="2"]');
  const alertBox = regForm.querySelector(".form-alert");
  const submitBtn = regForm.querySelector(".reg-submit");
  const title = document.getElementById("reg-title");
  const dots = regDialog.querySelectorAll("[data-step-dot]");
  const canModal = typeof regDialog.showModal === "function";
  let lastTrigger = null;
  let attempted = false;

  /* ---- package selection ---- */
  const pkgFieldset = document.getElementById("f-pkg");
  const pkgErr = document.getElementById("f-pkg-err");
  const radios = [...regForm.querySelectorAll('input[name="package"]')];
  const totalEl = regForm.querySelector("[data-total]");
  const sumPkg = regDialog.querySelector("[data-sum-pkg]");
  const sumFee = regDialog.querySelector("[data-sum-fee]");
  const selectedPkg = () => radios.find((r) => r.checked)?.value || "";

  const renderPackage = () => {
    const key = selectedPkg();
    const pkg = CONFIG.packages[key];
    radios.forEach((r) => r.closest(".pkg-opt").classList.toggle("is-checked", r.checked));
    if (pkg) {
      totalEl.textContent = inr(pkg.price);
      totalEl.classList.remove("empty");
      sumPkg.textContent = `Package: ${pkg.name}`;
      sumFee.textContent = inr(pkg.price);
      pkgFieldset.removeAttribute("aria-invalid");
      pkgErr.textContent = "";
    } else {
      totalEl.textContent = "Choose a package";
      totalEl.classList.add("empty");
    }
  };
  radios.forEach((r) => r.addEventListener("change", renderPackage));
  renderPackage();

  const checkPackage = () => {
    if (selectedPkg()) return true;
    pkgFieldset.setAttribute("aria-invalid", "true");
    pkgFieldset.setAttribute("aria-describedby", "f-pkg-err");
    pkgErr.textContent = "Please choose a package.";
    return false;
  };

  /* ---- open / close ---- */
  const openReg = (trigger) => {
    if (!canModal) { document.getElementById("pricing")?.scrollIntoView(); return; }
    lastTrigger = trigger;
    const wanted = trigger?.dataset.package;
    if (wanted && payStep.hidden) {
      const r = radios.find((x) => x.value === wanted);
      if (r) { r.checked = true; renderPackage(); }
    }
    regDialog.showModal();
    document.body.classList.add("modal-open");
    if (window.TTMeta && payStep.hidden) {
      const sel = selectedPkg();
      const pkgObj = sel && CONFIG.packages[sel] ? CONFIG.packages[sel] : null;
      window.TTMeta.trackInitiateCheckout({
        contentId: "working_professionals",
        contentName: pkgObj ? `Working Professional Session (${pkgObj.name})` : "Working Professional Session",
        contentCategory: "AI Session Checkout",
        value: pkgObj ? pkgObj.price : 99,
        currency: "INR",
        numItems: 1
      });
    }
    if (!payStep.hidden) return;
    if (!CONFIG.registrationEndpoint) showNotConnected();
    // focus on desktop only; on phones this would pop the keyboard over the summary
    if (window.matchMedia("(min-width: 721px)").matches) {
      (selectedPkg() ? regForm.elements.name : radios[0]).focus();
    }
  };

  document.querySelectorAll("[data-cta]").forEach((a) => {
    a.addEventListener("click", (e) => { e.preventDefault(); openReg(a); });
  });
  regDialog.querySelector("[data-close]").addEventListener("click", () => regDialog.close());
  regDialog.addEventListener("click", (e) => { if (e.target === regDialog) regDialog.close(); }); // backdrop
  regDialog.addEventListener("close", () => {
    document.body.classList.remove("modal-open");
    if (lastTrigger && lastTrigger.tabIndex !== -1) lastTrigger.focus();
  });

  /* ---- alerts (built with DOM nodes, never innerHTML with user input) ---- */
  const showAlert = (text, { type = "warn", linkText, linkHref } = {}) => {
    alertBox.className = `form-alert${type === "error" ? " error" : ""}`;
    alertBox.replaceChildren(document.createTextNode(text));
    if (linkText) {
      const a = document.createElement("a");
      a.href = linkHref; a.target = "_blank"; a.rel = "noopener"; a.textContent = linkText;
      alertBox.append(" ", a);
    }
    alertBox.hidden = false;
  };
  const hideAlert = () => { alertBox.hidden = true; };

  const detailsMessage = (d, extra = "") => {
    const pkg = CONFIG.packages[d.package];
    return `Hi, I would like to register for the AI-Powered Career Development Session.\n\n` +
      (pkg ? `Package: ${pkg.name} (${inr(pkg.price)})\n` : "") +
      `Name: ${d.name}\nWhatsApp: ${d.whatsapp}\nEmail: ${d.email}\nJob role: ${d.role}` +
      (d.company ? `\nCompany: ${d.company}` : "") + extra;
  };

  function showNotConnected(data) {
    showAlert("Online registration isn't connected yet.", {
      linkText: data ? "Send these details on WhatsApp to register" : "Register on WhatsApp instead",
      linkHref: data ? waLink(detailsMessage(data)) : waLink()
    });
  }

  /* ---- validation ---- */
  const normalisePhone = (v) => {
    let d = v.replace(/\D/g, "");
    if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
    if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
    return d;
  };
  const rules = {
    name: (v) => v.trim().length >= 2 || "Please enter your full name.",
    whatsapp: (v) => /^[6-9]\d{9}$/.test(normalisePhone(v)) || "Enter a valid 10-digit Indian mobile number.",
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Enter a valid email address.",
    role: (v) => v.trim().length >= 2 || "Please enter your current job role."
  };
  const errorIds = { name: "f-name-err", whatsapp: "f-wa-err", email: "f-email-err", role: "f-role-err" };

  const checkField = (name) => {
    const input = regForm.elements[name];
    const result = rules[name](input.value);
    const err = document.getElementById(errorIds[name]);
    if (result === true) {
      input.removeAttribute("aria-invalid");
      input.removeAttribute("aria-describedby");
      err.textContent = "";
      return true;
    }
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", errorIds[name]);
    err.textContent = result;
    return false;
  };

  Object.keys(rules).forEach((name) => {
    const input = regForm.elements[name];
    input.addEventListener("blur", () => { if (attempted || input.value) checkField(name); });
    input.addEventListener("input", () => { if (input.getAttribute("aria-invalid")) checkField(name); });
  });

  /* ---- step 2: payment ---- */
  const showPayStep = (id, data, amount) => {
    const pkg = CONFIG.packages[data.package];
    regForm.hidden = true;
    payStep.hidden = false;
    title.textContent = "Complete your payment";
    dots[0].classList.replace("active", "done");
    dots[1].classList.add("active");
    payStep.querySelector(".reg-id").textContent = id;
    payStep.querySelector("[data-pay-pkg]").textContent = pkg.name;
    payStep.querySelector("[data-pay-amt]").textContent = inr(amount);
    sumPkg.textContent = `Package: ${pkg.name}`;
    sumFee.textContent = inr(amount);

    const payBtn = payStep.querySelector(".reg-pay-btn");
    const payLabel = payStep.querySelector("[data-pay-label]");
    const url = CONFIG.paymentUrls[data.package];
    if (url) {
      payBtn.href = url;
      payLabel.textContent = `Pay ${inr(amount)} securely`;
    } else {
      // Registration is saved, but no payment page is configured yet: hand off to WhatsApp honestly.
      payBtn.href = waLink(detailsMessage(data, `\nRegistration ID: ${id}\n\nPlease share the ${inr(amount)} payment link.`));
      payLabel.textContent = `Get the ${inr(amount)} payment link on WhatsApp`;
    }
    payBtn.focus();
    try { sessionStorage.setItem("tt-reg2", JSON.stringify({ id, data, amount })); } catch (_) {}
  };

  // If they already registered in this browser session, reopen at the payment step.
  try {
    const saved = JSON.parse(sessionStorage.getItem("tt-reg2") || "null");
    if (saved && saved.id && CONFIG.packages[saved.data?.package] && saved.amount) showPayStep(saved.id, saved.data, saved.amount);
  } catch (_) {}

  // "Start a new registration" — back to step 1 with a clean form
  regDialog.querySelector("[data-restart]").addEventListener("click", () => {
    try { sessionStorage.removeItem("tt-reg2"); } catch (_) {}
    regForm.reset();
    attempted = false;
    hideAlert();
    renderPackage();
    sumPkg.textContent = "3 hours · Live, hands-on · Choose a package below";
    sumFee.innerHTML = "<span>from</span>₹99";
    payStep.hidden = true;
    regForm.hidden = false;
    title.textContent = "Reserve your seat";
    dots[1].classList.remove("active");
    dots[0].classList.replace("done", "active");
    radios[0].focus();
  });

  /* ---- submit ---- */
  const TEST_EMAILS = ["ambroseselva001@gmail.com", "techtycoondigitalsolutions@gmail.com"];
  const loadRazorpayScript = () => new Promise((resolve) => {
    if (window.Razorpay) { resolve(true); return; }
    const existing = document.getElementById("razorpay-script");
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.id = "razorpay-script";
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

  regForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    attempted = true;
    hideAlert();
    if (regForm.elements.website.value) return; // spam bot

    const pkgOk = checkPackage();
    const invalid = Object.keys(rules).filter((n) => !checkField(n));
    if (!pkgOk) { radios[0].focus(); return; }
    if (invalid.length) { regForm.elements[invalid[0]].focus(); return; }

    const params = new URLSearchParams(location.search);
    const data = {
      package: selectedPkg(),
      name: regForm.elements.name.value.trim(),
      whatsapp: "+91" + normalisePhone(regForm.elements.whatsapp.value),
      email: regForm.elements.email.value.trim().toLowerCase(),
      role: regForm.elements.role.value.trim(),
      company: regForm.elements.company.value.trim()
    };

    if (!CONFIG.registrationEndpoint) { showNotConnected(data); return; }

    const pkg = CONFIG.packages[data.package];
    const isTestEmail = TEST_EMAILS.includes(data.email);
    const finalAmount = isTestEmail ? 1 : pkg.price;
    const isBundle = data.package === "bundle";
    const baseAmount = isTestEmail ? 1 : Math.round((finalAmount / 1.18) * 100) / 100;
    const gstAmount = isTestEmail ? 0 : Math.round((finalAmount - baseAmount) * 100) / 100;
    const courseName = isBundle
      ? "AI Secrets Revealed Masterclass (AI for Working Professionals) + Resource Toolkit"
      : "AI Secrets Revealed Masterclass (AI for Working Professionals)";
    const clientLeadId = "lead_" + Date.now().toString(36) + "_" + Math.random().toString(36).substring(2, 9);

    const utm = {
      utm_source: params.get("utm_source") || sessionStorage.getItem("utm_source") || "",
      utm_medium: params.get("utm_medium") || sessionStorage.getItem("utm_medium") || "",
      utm_campaign: params.get("utm_campaign") || sessionStorage.getItem("utm_campaign") || "",
      utm_content: params.get("utm_content") || sessionStorage.getItem("utm_content") || "",
      utm_term: params.get("utm_term") || sessionStorage.getItem("utm_term") || "",
      gclid: params.get("gclid") || sessionStorage.getItem("gclid") || "",
      fbclid: params.get("fbclid") || sessionStorage.getItem("fbclid") || ""
    };

    submitBtn.classList.add("loading");
    submitBtn.querySelector(".btn-label").textContent = "Initiating Checkout…";
    try {
      const rzpLoaded = await loadRazorpayScript();
      if (!rzpLoaded) {
        throw new Error("Failed to load Razorpay payment gateway. Please try again.");
      }

      const payload = {
        leadId: clientLeadId,
        ...utm,
        utm,
        userAgent: navigator.userAgent || "",
        userType: "AI for Working Professionals",
        trackId: "professionals",
        pageUrl: location.href,
        leadSource: "Direct",
        name: data.name,
        email: data.email,
        phone: data.whatsapp,
        countryCode: "+91",
        isInternational: false,
        language: "Online Session (Live)",
        batch: `${pkg.name}${data.role ? ` — ${data.role}` : ""}${data.company ? ` (${data.company})` : ""}`,
        preferredSlot: "Upcoming Batch (Date Announced in WhatsApp)",
        hasPdfMaterial: isBundle ? "YES" : "NO",
        course: courseName,
        baseAmount,
        gstAmount,
        amount: finalAmount,
        sessionDate: "To Be Announced",
        sessionTime: "To Be Announced",
        companyName: data.company,
        gstin: "",
        seats: 1
      };

      const res = await fetch(CONFIG.registrationEndpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (!res.ok || !json.success || !json.orderId) {
        throw new Error(json.error || "Registration could not be saved");
      }

      const registrationId = String(json.leadId || json.orderId || clientLeadId).trim();
      const leadKey = `lead_tracked_${registrationId}`;
      if (!sessionStorage.getItem(leadKey)) {
        if (window.TTMeta) {
          window.TTMeta.trackLead({
            eventId: registrationId,
            contentId: "working_professionals",
            contentName: "Working Professional Session",
            contentCategory: "AI Session Registration Form",
            value: finalAmount,
            currency: "INR",
            user: { name: data.name, email: data.email, phone: data.whatsapp }
          });
        } else if (typeof window.fbq === "function") {
          try { sessionStorage.setItem(leadKey, "true"); } catch (_) {}
          try {
            window.fbq("track", "Lead", {
              content_ids: ["working_professionals"],
              content_name: "Working Professional Session",
              content_category: "AI Session Registration Form",
              content_type: "product",
              value: finalAmount,
              currency: "INR"
            }, { eventID: registrationId });
          } catch (_) {}
        }
        if (typeof window.gtag === "function") {
          try {
            window.gtag("event", "generate_lead", {
              event_category: "Registration Form",
              event_label: courseName,
              transaction_id: registrationId
            });
          } catch (_) {}
        }
      }

      const options = {
        key: json.keyId || CONFIG.razorpayFallbackKey,
        order_id: json.orderId,
        amount: finalAmount * 100,
        currency: "INR",
        name: "TECH TYCOON DIGITAL SOLUTION LLP",
        description: `${courseName} (${pkg.name})`,
        prefill: {
          name: data.name,
          email: data.email,
          contact: data.whatsapp
        },
        notes: {
          product_key: "ai_masterclass",
          track: "AI for Working Professionals",
          track_id: "professionals",
          course: courseName,
          hasPdfMaterial: isBundle ? "YES" : "NO",
          role: data.role,
          company: data.company || "N/A"
        },
        theme: { color: "#0b2256" },
        handler: async (response) => {
          const paymentId = String(response?.razorpay_payment_id || "").trim();
          const orderId = String(response?.razorpay_order_id || json.orderId || "").trim();
          const signature = String(response?.razorpay_signature || "").trim();
          if (!paymentId || !orderId || !signature) {
            showAlert("Payment verification failed: Missing Razorpay signature or payment ID.", { type: "error" });
            return;
          }

          submitBtn.classList.add("loading");
          submitBtn.querySelector(".btn-label").textContent = "Verifying Payment…";
          try {
            const verifyRes = await fetch(CONFIG.registrationEndpoint, {
              method: "POST",
              headers: { "Content-Type": "text/plain;charset=utf-8" },
              body: JSON.stringify({
                paymentSuccess: true,
                razorpay_order_id: orderId,
                razorpay_payment_id: paymentId,
                razorpay_signature: signature,
                isInternational: false,
                email: data.email,
                name: data.name,
                language: "Online Session (Live)",
                userType: "AI for Working Professionals",
                trackId: "professionals",
                preferredSlot: "Upcoming Batch (Date Announced in WhatsApp)",
                sessionDate: "To Be Announced",
                sessionTime: "To Be Announced",
                baseAmount,
                gstAmount,
                amount: finalAmount,
                companyName: data.company,
                gstin: "",
                leadSource: "Direct",
                hasPdfMaterial: isBundle ? "YES" : "NO",
                course: courseName
              })
            });
            const verifyData = await verifyRes.json();
            if (!verifyData || !verifyData.success) {
              throw new Error(verifyData?.error || "Unable to verify payment signature.");
            }

            if (window.TTMeta) {
              window.TTMeta.trackPurchase({
                eventId: paymentId,
                contentId: "working_professionals",
                contentName: "Working Professional Session",
                contentCategory: "AI Session Purchase",
                value: Number(verifyData.amount) || finalAmount,
                currency: "INR",
                numItems: 1,
                user: { name: data.name, email: data.email, phone: data.whatsapp }
              });
            } else if (typeof window.fbq === "function") {
              try { sessionStorage.setItem(`purchase_tracked_${paymentId}`, "true"); } catch (_) {}
              try {
                window.fbq("track", "Purchase", {
                  content_ids: ["working_professionals"],
                  content_name: "Working Professional Session",
                  content_category: "AI Session Purchase",
                  content_type: "product",
                  currency: "INR",
                  value: Number(verifyData.amount) || finalAmount
                }, { eventID: paymentId });
              } catch (_) {}
            }

            if (verifyData.invoiceToken) {
              try { sessionStorage.setItem(`inv_tok_${paymentId}`, verifyData.invoiceToken); } catch (_) {}
              try { localStorage.setItem(`inv_tok_${paymentId}`, verifyData.invoiceToken); } catch (_) {}
            }

            const thankYouUrl = `/thank-you?paymentId=${encodeURIComponent(paymentId)}&orderId=${encodeURIComponent(orderId)}&track=professionals`;
            window.location.href = thankYouUrl;
          } catch (verifyErr) {
            if (!regDialog.open && canModal) regDialog.showModal();
            showAlert(verifyErr?.message || "Could not verify payment. Please contact +91 7558133039.", {
              type: "error",
              linkText: "Message us on WhatsApp",
              linkHref: waLink(detailsMessage(data, `\nPayment ID: ${paymentId}\nOrder ID: ${orderId}`))
            });
          } finally {
            submitBtn.classList.remove("loading");
            submitBtn.querySelector(".btn-label").textContent = "Register Now";
          }
        },
        modal: {
          ondismiss: () => {
            submitBtn.classList.remove("loading");
            submitBtn.querySelector(".btn-label").textContent = "Register Now";
            if (!regDialog.open && canModal) regDialog.showModal();
            showAlert("Payment was not completed. Click Register Now to try again.", { type: "warn" });
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", () => {
        if (!regDialog.open && canModal) regDialog.showModal();
        showAlert("Payment failed. Please try again or contact +91 7558133039.", { type: "error" });
      });
      if (regDialog.open) regDialog.close();
      rzp.open();
    } catch (err) {
      showAlert(err?.message || "We couldn't start payment. Please check your connection and try again, or", {
        type: "error",
        linkText: "register on WhatsApp",
        linkHref: waLink(detailsMessage(data))
      });
    } finally {
      submitBtn.classList.remove("loading");
      submitBtn.querySelector(".btn-label").textContent = "Register Now";
    }
  });
}
