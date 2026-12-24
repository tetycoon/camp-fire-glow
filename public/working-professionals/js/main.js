/* =========================================================
   EDIT YOUR SESSION DETAILS HERE
   ========================================================= */
const CONFIG = {
  // WhatsApp enquiry (country code + number, digits only)
  whatsappNumber: "917558133039",
  whatsappMessage: "Hi, I am interested in joining the AI for Working Professionals session. Please share the details.",

  // Google Apps Script web app that saves registrations to the Google Sheet ("ai_working_professional")
  // and creates the Razorpay order. Keep the prices below in sync with it.
  registrationEndpoint: "https://script.google.com/macros/s/AKfycby0fX7tjbOciJbg0Mw1SRMhlazBe4FG1Ko-f5mIFCW6Y7zGKHGZjdUZQKXclfye1FzegA/exec",
  razorpayFallbackKey: "rzp_live_T2CbVONQc6qrqj",

  // Prices include 18% GST for Indian numbers.
  packages: {
    session: { name: "Session Only", price: 99 },
    bundle: { name: "Session + Resource Toolkit", price: 499 }
  }
};
const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");

/* ---------- Small page bits ---------- */
const waLink = (text = CONFIG.whatsappMessage) =>
  `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
document.querySelectorAll("[data-wa]").forEach((a) => { a.href = waLink(); });

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

/* ---------- Keep UTM / click ids for the whole visit ---------- */
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid"];
(() => {
  const params = new URLSearchParams(location.search);
  UTM_KEYS.forEach((k) => {
    const v = params.get(k);
    if (v) { try { sessionStorage.setItem(k, v); } catch (_) {} }
  });
})();

/* =========================================================
   REGISTRATION POPUP  →  Google Sheet + Razorpay order  →  checkout
   → server-side signature verification  →  /thank-you
   ========================================================= */
const dialog = document.getElementById("reg-dialog");
const regForm = document.getElementById("reg-form");

if (dialog && regForm) {
  const canModal = typeof dialog.showModal === "function";
  const alertBox = regForm.querySelector(".form-alert");
  const submitBtn = regForm.querySelector(".reg-submit");
  const submitLabel = submitBtn.querySelector(".btn-label");
  const regView = document.getElementById("reg-view");
  const doneBox = document.getElementById("reg-done");
  const toolkit = document.getElementById("f-toolkit");
  const bump = document.getElementById("bump");
  const consent = document.getElementById("f-consent");
  let attempted = false;
  let lastTrigger = null;
  let busy = false;

  /* ---- country code picker ---- */
  const COUNTRIES = (window.TT_COUNTRIES || [["+91", "India", "IN", "🇮🇳"]]).map(([code, name, iso, flag]) => ({ code, name, iso, flag }));
  let country = COUNTRIES.find((c) => c.code === "+91") || COUNTRIES[0];
  const cc = document.getElementById("cc");
  const ccBtn = document.getElementById("cc-btn");
  const ccPanel = document.getElementById("cc-panel");
  const ccSearch = document.getElementById("cc-search");
  const ccList = document.getElementById("cc-list");
  const ccFlag = document.getElementById("cc-flag");
  const ccCode = document.getElementById("cc-code");
  const isIndia = () => country.code === "+91";

  const items = COUNTRIES.map((c, i) => {
    const li = document.createElement("li");
    li.setAttribute("role", "option");
    li.id = `cc-opt-${i}`;
    li.dataset.i = i;
    const f = document.createElement("span"); f.textContent = c.flag;
    const n = document.createElement("span"); n.className = "n"; n.textContent = c.name;
    const k = document.createElement("span"); k.className = "c"; k.textContent = c.code;
    li.append(f, n, k);
    ccList.appendChild(li);
    return li;
  });
  const emptyLi = document.createElement("li");
  emptyLi.className = "empty"; emptyLi.textContent = "No results found"; emptyLi.hidden = true;
  ccList.appendChild(emptyLi);

  const visibleItems = () => items.filter((li) => !li.hidden);
  let activeIdx = -1;
  const setActive = (li) => {
    items.forEach((x) => x.classList.remove("is-active"));
    if (li) { li.classList.add("is-active"); li.scrollIntoView({ block: "nearest" }); ccSearch.setAttribute("aria-activedescendant", li.id); }
    activeIdx = li ? visibleItems().indexOf(li) : -1;
  };
  const filterCountries = () => {
    const q = ccSearch.value.trim().toLowerCase();
    items.forEach((li, i) => {
      const c = COUNTRIES[i];
      li.hidden = !!q && !(c.name.toLowerCase().includes(q) || c.code.includes(q) || c.iso.toLowerCase().includes(q));
    });
    emptyLi.hidden = visibleItems().length > 0;
    setActive(null);
  };
  const openCc = () => {
    ccPanel.hidden = false;
    ccBtn.setAttribute("aria-expanded", "true");
    ccSearch.value = "";
    filterCountries();
    items.forEach((li, i) => li.setAttribute("aria-selected", String(COUNTRIES[i] === country)));
    const sel = items[COUNTRIES.indexOf(country)];
    if (sel) sel.scrollIntoView({ block: "nearest" });
    setTimeout(() => ccSearch.focus(), 30);
  };
  const closeCc = (focusBtn) => {
    if (ccPanel.hidden) return;
    ccPanel.hidden = true;
    ccBtn.setAttribute("aria-expanded", "false");
    if (focusBtn) ccBtn.focus();
  };
  const pickCountry = (c) => {
    country = c;
    ccFlag.textContent = c.flag;
    ccCode.textContent = c.code;
    ccBtn.setAttribute("aria-label", `Country code: ${c.name} ${c.code}`);
    closeCc(false);
    regForm.elements.whatsapp.focus();
    if (regForm.elements.whatsapp.getAttribute("aria-invalid")) checkField("whatsapp");
    renderPrice();
  };
  ccBtn.addEventListener("click", () => (ccPanel.hidden ? openCc() : closeCc(true)));
  ccSearch.addEventListener("input", filterCountries);
  ccSearch.addEventListener("keydown", (e) => {
    const vis = visibleItems();
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!vis.length) return;
      const next = e.key === "ArrowDown" ? Math.min(vis.length - 1, activeIdx + 1) : Math.max(0, activeIdx - 1);
      setActive(vis[next]);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const li = vis[activeIdx] || (vis.length === 1 ? vis[0] : null);
      if (li) pickCountry(COUNTRIES[+li.dataset.i]);
    }
  });
  ccList.addEventListener("click", (e) => {
    const li = e.target.closest("li[data-i]");
    if (li) pickCountry(COUNTRIES[+li.dataset.i]);
  });
  dialog.addEventListener("click", (e) => { if (!cc.contains(e.target)) closeCc(false); });

  /* ---- price / package ---- */
  const pkgKey = () => (toolkit.checked ? "bundle" : "session");
  const SUBMIT_TEXT = () => {
    const price = CONFIG.packages[pkgKey()].price;
    return `Proceed to Payment — ${inr(price)}${isIndia() ? " (Incl. 18% GST)" : ""}`;
  };
  const renderPrice = () => {
    bump.classList.toggle("is-on", toolkit.checked);
    if (!busy) submitLabel.textContent = SUBMIT_TEXT();
  };
  toolkit.addEventListener("change", renderPrice);
  renderPrice();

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
    alertBox.scrollIntoView({ block: "nearest" });
  };
  const hideAlert = () => { alertBox.hidden = true; };

  const setLoading = (on, label) => {
    busy = on;
    submitBtn.classList.toggle("loading", on);
    submitBtn.disabled = on;
    submitLabel.textContent = on ? label : SUBMIT_TEXT();
  };

  /* ---- open / close ---- */
  const openReg = (trigger) => {
    lastTrigger = trigger || null;
    if (!canModal) { dialog.setAttribute("open", ""); dialog.scrollIntoView(); return; }
    if (!dialog.open) dialog.showModal();
    document.body.classList.add("modal-open");
    if (window.TTMeta && doneBox.hidden) {
      window.TTMeta.trackInitiateCheckout({
        contentId: "working_professionals",
        contentName: `Working Professional Session (${CONFIG.packages[pkgKey()].name})`,
        contentCategory: "AI Session Checkout",
        value: CONFIG.packages[pkgKey()].price,
        currency: "INR",
        numItems: 1
      });
    }
    // Focus the first field on desktop only; on phones it would pop the keyboard over the form.
    if (window.matchMedia("(min-width: 721px)").matches && doneBox.hidden) regForm.elements.name.focus();
  };
  const closeReg = () => { closeCc(false); if (dialog.open) dialog.close(); };

  document.querySelectorAll("[data-cta]").forEach((a) => {
    a.addEventListener("click", (e) => { e.preventDefault(); openReg(a); });
  });
  dialog.querySelector("[data-close]").addEventListener("click", closeReg);
  dialog.addEventListener("click", (e) => { if (e.target === dialog) closeReg(); }); // backdrop
  dialog.addEventListener("cancel", (e) => {
    // Escape closes the country list first, then the popup.
    if (!ccPanel.hidden) { e.preventDefault(); closeCc(true); }
  });
  dialog.addEventListener("close", () => {
    document.body.classList.remove("modal-open");
    if (lastTrigger && lastTrigger.tabIndex !== -1 && !busy) lastTrigger.focus();
  });

  const reopen = () => {
    if (canModal && !dialog.open) { dialog.showModal(); document.body.classList.add("modal-open"); }
  };

  const detailsMessage = (d, extra = "") =>
    `Hi, I would like to register for the AI for Working Professionals session.\n\n` +
    `Package: ${CONFIG.packages[d.package].name} (${inr(CONFIG.packages[d.package].price)})\n` +
    `Name: ${d.name}\nWhatsApp: ${d.whatsapp}\nEmail: ${d.email}` + extra;

  /* ---- validation ---- */
  const phoneDigits = (v) => {
    let d = v.replace(/\D/g, "");
    if (isIndia()) {
      if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
      if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
    }
    return d;
  };
  const rules = {
    name: (v) => v.trim().length >= 2 || "Please enter your full name.",
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Enter a valid email address.",
    whatsapp: (v) => {
      const d = phoneDigits(v);
      if (isIndia()) return /^[6-9]\d{9}$/.test(d) || "Enter a valid 10-digit Indian mobile number.";
      return (d.length >= 7 && d.length <= 15) || "Enter a valid WhatsApp number.";
    }
  };
  const errorIds = { name: "f-name-err", email: "f-email-err", whatsapp: "f-wa-err" };

  function checkField(name) {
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
  }
  const checkConsent = () => {
    const err = document.getElementById("f-consent-err");
    err.textContent = consent.checked ? "" : "Please agree to receive the session link on WhatsApp.";
    return consent.checked;
  };

  Object.keys(rules).forEach((name) => {
    const input = regForm.elements[name];
    input.addEventListener("blur", () => { if (attempted || input.value) checkField(name); });
    input.addEventListener("input", () => { if (input.getAttribute("aria-invalid")) checkField(name); });
  });
  regForm.elements.whatsapp.addEventListener("input", (e) => {
    const clean = e.target.value.replace(/[^\d\s]/g, "");
    if (clean !== e.target.value) e.target.value = clean;
  });
  consent.addEventListener("change", () => { if (attempted) checkConsent(); });

  /* ---- Razorpay script (requested in <head>; wait for it, else add a fresh tag) ---- */
  const loadRazorpayScript = () => new Promise((resolve) => {
    if (window.Razorpay) { resolve(true); return; }
    const inject = () => {
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = () => resolve(Boolean(window.Razorpay));
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    };
    if (document.querySelector('script[src*="checkout.razorpay.com"]')) {
      setTimeout(() => { if (window.Razorpay) resolve(true); else inject(); }, 1500);
    } else {
      inject();
    }
  });

  /* ---- submit ---- */
  // Emails listed here pay ₹1 instead of the full price (for testing the live payment flow).
  // Add your own test addresses, e.g. ["you@example.com"].
  const TEST_EMAILS = [];

  regForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    attempted = true;
    hideAlert();
    closeCc(false);
    if (regForm.elements.website.value) return; // spam bot

    const invalid = Object.keys(rules).filter((n) => !checkField(n));
    const consentOk = checkConsent();
    if (invalid.length) { regForm.elements[invalid[0]].focus(); return; }
    if (!consentOk) { consent.focus(); return; }

    const params = new URLSearchParams(location.search);
    const data = {
      package: pkgKey(),
      name: regForm.elements.name.value.trim(),
      whatsapp: country.code + phoneDigits(regForm.elements.whatsapp.value),
      email: regForm.elements.email.value.trim().toLowerCase()
    };

    const pkg = CONFIG.packages[data.package];
    const isBundle = data.package === "bundle";
    const international = !isIndia();
    const isTestEmail = TEST_EMAILS.includes(data.email);
    const finalAmount = isTestEmail ? 1 : pkg.price;
    // GST applies to Indian buyers only; prices are GST-inclusive.
    const baseAmount = isTestEmail || international ? finalAmount : Math.round((finalAmount / 1.18) * 100) / 100;
    const gstAmount = isTestEmail || international ? 0 : Math.round((finalAmount - baseAmount) * 100) / 100;
    const courseName = isBundle
      ? "AI Secrets Revealed Masterclass (AI for Working Professionals) + Resource Toolkit"
      : "AI Secrets Revealed Masterclass (AI for Working Professionals)";
    const clientLeadId = "lead_" + Date.now().toString(36) + "_" + Math.random().toString(36).substring(2, 9);

    const utm = {};
    UTM_KEYS.forEach((k) => {
      let v = params.get(k) || "";
      if (!v) { try { v = sessionStorage.getItem(k) || ""; } catch (_) {} }
      utm[k] = v;
    });

    setLoading(true, "Initiating Secure Checkout…");
    try {
      const rzpLoaded = await loadRazorpayScript();
      if (!rzpLoaded) throw new Error("We couldn't load the payment gateway. Please check your connection and try again, or");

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
        countryCode: country.code,
        isInternational: international,
        language: "Online Session (Live)",
        batch: pkg.name,
        preferredSlot: "Upcoming Batch (Date Announced in WhatsApp)",
        hasPdfMaterial: isBundle ? "YES" : "NO",
        course: courseName,
        baseAmount,
        gstAmount,
        amount: finalAmount,
        sessionDate: "To Be Announced",
        sessionTime: "To Be Announced",
        companyName: "",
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
        throw new Error(json.error || "Your registration could not be saved. Please try again, or");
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
        prefill: { name: data.name, email: data.email, contact: data.whatsapp },
        notes: {
          product_key: "ai_masterclass",
          track: "AI for Working Professionals",
          track_id: "professionals",
          course: courseName,
          hasPdfMaterial: isBundle ? "YES" : "NO",
          role: "N/A",
          company: "N/A"
        },
        theme: { color: "#2563eb" },
        handler: async (response) => {
          reopen();
          const paymentId = String(response?.razorpay_payment_id || "").trim();
          const orderId = String(response?.razorpay_order_id || json.orderId || "").trim();
          const signature = String(response?.razorpay_signature || "").trim();
          if (!paymentId || !orderId || !signature) {
            setLoading(false);
            showAlert("Payment verification failed: the payment details from Razorpay were incomplete. Please", {
              type: "error",
              linkText: "message us on WhatsApp",
              linkHref: waLink(detailsMessage(data, paymentId ? `\nPayment ID: ${paymentId}` : ""))
            });
            return;
          }

          setLoading(true, "Verifying Payment…");
          try {
            const verifyRes = await fetch(CONFIG.registrationEndpoint, {
              method: "POST",
              headers: { "Content-Type": "text/plain;charset=utf-8" },
              body: JSON.stringify({
                paymentSuccess: true,
                razorpay_order_id: orderId,
                razorpay_payment_id: paymentId,
                razorpay_signature: signature,
                isInternational: international,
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
                companyName: "",
                gstin: "",
                leadSource: "Direct",
                hasPdfMaterial: isBundle ? "YES" : "NO",
                course: courseName
              })
            });
            const verifyData = await verifyRes.json();
            if (!verifyData || !verifyData.success) {
              throw new Error(verifyData?.error || "We couldn't verify your payment.");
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

            // Verified: show the confirmation, then go to the shared thank-you page.
            regView.hidden = true;
            doneBox.hidden = false;
            doneBox.focus();
            const thankYouUrl = `/thank-you?paymentId=${encodeURIComponent(paymentId)}&orderId=${encodeURIComponent(orderId)}&track=professionals`;
            setTimeout(() => { window.location.href = thankYouUrl; }, 900);
          } catch (verifyErr) {
            setLoading(false);
            showAlert(`${verifyErr?.message || "We couldn't verify your payment."} If money was deducted, it is safe. Please contact +91 7558133039 or`, {
              type: "error",
              linkText: "message us on WhatsApp",
              linkHref: waLink(detailsMessage(data, `\nPayment ID: ${paymentId}\nOrder ID: ${orderId}`))
            });
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            reopen();
            showAlert("Payment was not completed. Click Proceed to Payment to try again.");
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", () => {
        reopen();
        showAlert("Payment failed. Please try again or contact +91 7558133039.", { type: "error" });
      });
      // The popup sits in the browser's top layer, above Razorpay's window, so close it while paying.
      if (dialog.open) dialog.close();
      rzp.open();
    } catch (err) {
      setLoading(false);
      reopen();
      showAlert(err?.message || "We couldn't start payment. Please check your connection and try again, or", {
        type: "error",
        linkText: "register on WhatsApp",
        linkHref: waLink(detailsMessage(data))
      });
    }
  });
}
