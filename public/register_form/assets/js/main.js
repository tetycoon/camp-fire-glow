/* Tech Tycoon Academy - registration form */
(function () {
  "use strict";

  /* ------------------------------------------------------------------
     SET THIS BEFORE GOING LIVE
     Web app URL (e.g. a Google Apps Script) that saves the registration
     and starts the Razorpay payment. Both calls are POSTs of JSON text.

     1. Register. Receives { action: "register", name, email, phone, category,
        courses: [], toolkit, whatsappConsent, amount, currency, page,
        submittedAt, utm_source, utm_medium, utm_campaign, gclid, fbclid }
        Must answer { success: true, keyId, orderId, amount }, amount in rupees.
        The server must work out the amount itself and never trust ours:
        99 for any category except "General" (which has no fee of its own),
        plus 99 for each course,
        plus 499 with the toolkit.
     2. After payment. Receives the same data with action: "payment_success",
        plus razorpay_payment_id, razorpay_order_id and razorpay_signature.
        Must check the signature, then answer { success: true }.
     Either may answer { success: false, error: "message for the customer" }.

     While it is empty the form only runs in preview, on this computer.
     ------------------------------------------------------------------ */
  var ENDPOINT = "https://script.google.com/macros/s/AKfycby0fX7tjbOciJbg0Mw1SRMhlazBe4FG1Ko-f5mIFCW6Y7zGKHGZjdUZQKXclfye1FzegA/exec";
  var PRICE = 99;          // rupees, incl. GST: registration for every profession except General
  var TOOLKIT_PRICE = 400; // added to the total for each resource toolkit ticked
                           // each course adds its data-price in index.html
  var TIMEOUT_MS = 25000;

  var COUNTRIES = [
    ["India", "91", "IN"], ["Australia", "61", "AU"], ["Bahrain", "973", "BH"], ["Canada", "1", "CA"], ["France", "33", "FR"],
    ["Germany", "49", "DE"], ["Kuwait", "965", "KW"], ["Malaysia", "60", "MY"], ["Nepal", "977", "NP"], ["New Zealand", "64", "NZ"],
    ["Oman", "968", "OM"], ["Qatar", "974", "QA"], ["Saudi Arabia", "966", "SA"], ["Singapore", "65", "SG"], ["South Africa", "27", "ZA"],
    ["Sri Lanka", "94", "LK"], ["United Arab Emirates", "971", "AE"], ["United Kingdom", "44", "GB"], ["United States", "1", "US"]
  ];

  function $(id) { return document.getElementById(id); }

  var card = $("card"), form = $("regForm"), done = $("done"), alertBox = $("alert"), submitBtn = $("submit");
  var code = $("code"), phone = $("phone"), toolkit = $("toolkit"), filmmakingToolkit = $("filmmakingToolkit"), agentToolkit = $("agentToolkit"), cyberToolkit = $("cyberToolkit");
  var busy = false;

  COUNTRIES.forEach(function (c) { code.add(new Option(c[0] + " (+" + c[1] + ")", c[2])); });

  /* ---------- reading the form ---------- */
  function dial() { return COUNTRIES.filter(function (c) { return c[2] === code.value; })[0][1]; }
  var courses = Array.prototype.slice.call(form.querySelectorAll('[name="course"]'));
  function chosen() { return $("category").value ? courses.filter(function (c) { return c.checked; }) : []; }
  function isGeneral() { return $("category").value === "General"; }
  function hasCourse(name) { return chosen().some(function (c) { return c.value === name; }); }
  function syncToolkits() {
    var showMain = Boolean($("category").value) && !isGeneral();
    $("toolkitBox").hidden = !showMain;
    if (!showMain && toolkit.checked) toolkit.checked = false;

    var courseKits = [
      { name: "AI Filmmaking", box: "filmmakingToolkitBox", input: filmmakingToolkit },
      { name: "AI Agent", box: "agentToolkitBox", input: agentToolkit },
      { name: "AI Cyber Security", box: "cyberToolkitBox", input: cyberToolkit }
    ];
    courseKits.forEach(function (k) {
      var on = hasCourse(k.name);
      $(k.box).hidden = !on;
      if (!on && k.input.checked) k.input.checked = false;
    });
  }
  // Everything being paid for, as [name, rupees]. The total and the breakdown both come from this.
  function bill() {
    var rows = [], picks = chosen();
    if (!isGeneral()) rows.push([$("category").value || "Registration", PRICE]);
    if (picks.length) rows.push([
      picks.length === 1 ? picks[0].value : picks.length + " courses",
      picks.reduce(function (sum, c) { return sum + Number(c.dataset.price); }, 0)
    ]);
    if ($("category").value && !isGeneral() && toolkit.checked) rows.push(["Resource Toolkit", TOOLKIT_PRICE]);
    if (hasCourse("AI Filmmaking") && filmmakingToolkit.checked) rows.push(["AI Filmmaking Toolkit", TOOLKIT_PRICE]);
    if (hasCourse("AI Agent") && agentToolkit.checked) rows.push(["AI Agent Toolkit", TOOLKIT_PRICE]);
    if (hasCourse("AI Cyber Security") && cyberToolkit.checked) rows.push(["AI Cyber Security Toolkit", TOOLKIT_PRICE]);
    return rows;
  }
  function price() { return bill().reduce(function (sum, row) { return sum + row[1]; }, 0); }
  function clean(v) { return v.trim().replace(/\s+/g, " "); }

  // Returns the national digits, or "" if the number can't be right.
  function phoneDigits() {
    var d = phone.value.replace(/\D/g, "");
    if (dial() === "91") {
      d = d.replace(/^(?:0|91)(?=[6-9]\d{9}$)/, "");
      return /^[6-9]\d{9}$/.test(d) ? d : "";
    }
    d = d.replace(/^0+/, "");
    return d.length >= 6 && d.length + dial().length <= 15 ? d : "";
  }

  // A pasted or autofilled "+971 50..." sets the country code by itself.
  function splitCountryCode() {
    var v = phone.value.trim().replace(/^00/, "+");
    if (v.charAt(0) !== "+") return;
    var d = v.replace(/\D/g, "");
    var hit = COUNTRIES.filter(function (c) { return d.indexOf(c[1]) === 0 && d.length >= c[1].length + 6; })
      .sort(function (a, b) { return b[1].length - a[1].length; })[0];
    if (!hit) return;
    if (dial() !== hit[1]) code.value = hit[2];
    phone.value = d.slice(hit[1].length);
    showCode();
  }

  function showCode() {
    $("codeText").textContent = "+" + dial();
    // Flag emoji. Windows has none and shows the two letters instead.
    $("codeFlag").textContent = String.fromCodePoint.apply(null, code.value.split("").map(function (l) { return l.charCodeAt(0) + 127397; }));
  }

  function showBill() {
    var rows = bill();
    $("bill").hidden = !rows.length || !($("category").value || toolkit.checked);
    $("bill").replaceChildren.apply($("bill"), rows.concat([["Total", price()]]).map(function (row, i) {
      var div = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
      if (i === rows.length) div.className = "total";
      dt.textContent = row[0];
      dd.textContent = "₹" + row[1];
      div.append(dt, dd);
      return div;
    }));
  }

  function showPrice() {
    showBill();
    var el = $("price"), text = "₹" + price();
    if (el.textContent === text) return;
    el.textContent = text;
    replay(el, "bump");
  }

  function replay(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth; // restarts the animation
    el.classList.add(cls);
  }

  /* ---------- rules: each returns an error message, or "" ---------- */
  var RULES = {
    Name: { input: $("name"), test: function () {
      var v = clean($("name").value);
      if (v.length < 2) return "Enter your full name.";
      return /^[\p{L}\p{M} .'’-]+$/u.test(v) ? "" : "Use letters only.";
    } },
    Email: { input: $("email"), test: function () {
      var v = $("email").value.trim();
      if (!v) return "Enter your email.";
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Enter a valid email.";
    } },
    Phone: { input: phone, test: function () {
      if (!phone.value.trim()) return "Enter your WhatsApp number.";
      if (phoneDigits()) return "";
      return phone.value.trim().charAt(0) === "+" ? "Choose your country code first."
        : dial() === "91" ? "Enter a valid 10-digit mobile number." : "Enter a valid mobile number.";
    } },
    Category: { input: $("profession"), test: function () {
      if (isGeneral() && !chosen().length) return "Choose at least 1 course.";
      return $("category").value ? "" : "Choose your profession."; } }
  };
  var KEYS = Object.keys(RULES);

  function show(key, msg) {
    var err = $("err" + key), input = RULES[key].input;
    if (err.textContent !== msg) err.textContent = msg;
    $("box" + key).classList.toggle("is-bad", !!msg);
    if (input) input.setAttribute("aria-invalid", String(!!msg));
  }

  // Clears errors as they are fixed; never adds one while the person is typing.
  function check() {
    var left = KEYS.filter(function (k) {
      if (RULES[k].test()) return true;
      show(k, "");
      return false;
    });
    form.classList.toggle("ready", !left.length);
  }

  form.addEventListener("input", check);
  form.addEventListener("change", function (e) {
    if (e.target === code) showCode();
    if (e.target === toolkit || e.target === filmmakingToolkit || e.target === agentToolkit || e.target === cyberToolkit || e.target.name === "course") {
      syncToolkits();
      showPrice();
    }
    if (e.target === phone) splitCountryCode();
    check();
  });
  // Point out a mistake once the person leaves a field, but never for one left empty.
  ["Name", "Email", "Phone"].forEach(function (k) {
    RULES[k].input.addEventListener("blur", function () {
      if (k === "Phone") { splitCountryCode(); check(); }
      if (this.value.trim()) show(k, RULES[k].test());
    });
  });

  /* ---------- profession menu ---------- */
  var btn = $("profession"), menu = $("menu"), sub, hideTimer, touch = false;

  var PROFESSION_SESSIONS = {
    "Entrepreneur": { title: "AI-BGM Live Session", sub: "(Entrepreneur)" },
    "Business Owner": { title: "AI-BGM Live Session", sub: "(Business Owner)" },
    "Working Professional": { title: "AI Live Session for Working Professionals", sub: "" },
    "Student": { title: "AI Powered Career Growth Guidance", sub: "" }
  };

  function showProfession() {
    var v = $("category").value;
    $("professionText").textContent = v || "Choose your profession";
    btn.classList.toggle("chosen", !!v);
    $("bgmHighlight").hidden = !v || isGeneral();
    if (v && !isGeneral()) {
      var info = PROFESSION_SESSIONS[v] || { title: "AI-BGM Live Session", sub: "(" + v + ")" };
      $("bgmTitle").textContent = info.title;
      $("bgmTrack").textContent = info.sub;
      $("bgmTrack").hidden = !info.sub;
      $("kitTitleText").textContent = "I also want a resource toolkit for (" + info.title + ")";
    } else {
      $("kitTitleText").textContent = "I also want a resource toolkit";
    }
    $("courses").hidden = !v;
    $("coursesTitle").textContent = isGeneral()
      ? "Select at least 1 live course (required):"
      : "Want more general live courses?";
    if (isGeneral() && !chosen().length) show("Category", "Choose at least 1 course.");
    syncToolkits();
  }

  function choose(name) {
    $("category").value = name;
    showProfession();
    showPrice();
    check();
  }

  function item(text, role, checked) {
    var b = document.createElement("button");
    b.type = "button";
    b.tabIndex = -1;
    b.setAttribute("role", role);
    b.setAttribute("aria-checked", String(checked));
    b.append(text);
    return b;
  }

  function fillMenu() {
    menu.textContent = "";
    Array.prototype.forEach.call($("category").options, function (o) {
      if (!o.value) return;
      var b = item(o.value, "menuitemradio", o.selected), general = o.value === "General";
      b.className = general ? "prof has-sub" : "prof";
      if (general) b.append(btn.nextElementSibling.cloneNode(true));
      b.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hover(general); });
      b.addEventListener("focus", function () { if (!touch) hover(general); });
      b.addEventListener("click", function () {
        // A finger can't hover, so its first tap on General opens the courses.
        if (general && touch && !menu.classList.contains("open")) return hover(true);
        choose(o.value);
        closeMenu(true);
      });
      menu.append(b);
    });
    sub = document.createElement("div");
    sub.className = "courses-menu";
    sub.setAttribute("role", "group");
    sub.setAttribute("aria-label", "General courses");
    sub.addEventListener("pointerenter", function () { clearTimeout(hideTimer); });
    courses.forEach(function (c) {
      var b = item(c.value, "menuitemcheckbox", c.checked && isGeneral());
      b.prepend(c.parentNode.querySelector("svg").cloneNode(true));
      b.addEventListener("focus", function () { clearTimeout(hideTimer); });
      b.addEventListener("click", function () {
        var on = b.getAttribute("aria-checked") !== "true";
        choose("General");
        c.checked = on;
        showPrice();
        check();
        closeMenu(true);
      });
      sub.append(b);
    });
    menu.append(sub);
  }

  // Opens General's courses, or closes them after a moment so the mouse can travel across.
  function hover(on) {
    clearTimeout(hideTimer);
    if (on) menu.classList.add("open");
    else hideTimer = setTimeout(function () { menu.classList.remove("open"); }, 220);
  }

  function openMenu() {
    fillMenu();
    menu.classList.remove("open");
    menu.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    // Below the field if it fits, else above it, else wherever the whole menu stays on screen.
    var r = btn.getBoundingClientRect(), s = r.width / btn.offsetWidth, rows = innerWidth <= 480 ? 8 : 5;
    var h = (rows * menu.querySelector("button").offsetHeight + 12) * s, max = innerHeight - 8;
    var top = r.bottom + 5 + h <= max ? r.bottom + 5 : r.top - 5 - h >= 8 ? r.top - 5 - h : Math.max(8, max - h);
    menu.style.top = (top - r.top) / s + "px";
    menu.style.maxHeight = (max - top) / s + "px";
  }

  function closeMenu(refocus) {
    if (menu.hidden) return;
    clearTimeout(hideTimer);
    menu.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    if (refocus) btn.focus();
  }

  btn.addEventListener("click", function () { if (menu.hidden) openMenu(); else closeMenu(); });
  document.addEventListener("pointerdown", function (e) {
    touch = e.pointerType !== "mouse";
    if (!e.target.closest(".select")) closeMenu();
  }, true);
  addEventListener("resize", function () { closeMenu(); });
  $("boxCategory").addEventListener("keydown", function (e) {
    touch = false;
    if (e.key === "Tab") return closeMenu();
    if (e.key === "Escape") return closeMenu(true);
    if (!/^Arrow/.test(e.key)) return;
    e.preventDefault();
    if (menu.hidden) openMenu();
    var items = Array.prototype.slice.call(menu.querySelectorAll(menu.classList.contains("open") ? "button" : ".prof"));
    var at = items.indexOf(document.activeElement), general = menu.querySelector(".has-sub");
    if (e.key === "ArrowLeft") return general.focus();
    if (e.key === "ArrowRight") { if (document.activeElement === general) sub.firstChild.focus(); return; }
    var next = e.key === "ArrowDown" ? at + 1 : at < 0 ? items.length - 1 : at - 1;
    items[(next + items.length) % items.length].focus();
  });

  /* ---------- sending and payment ---------- */
  function tracking() {
    var q = new URLSearchParams(location.search), out = {};
    ["utm_source", "utm_medium", "utm_campaign", "gclid", "fbclid"].forEach(function (k) { out[k] = q.get(k) || ""; });
    return out;
  }

  function isLocal() {
    return location.protocol === "file:" || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  }

  async function post(data) {
    var ctl = new AbortController();
    var timer = setTimeout(function () { ctl.abort(); }, TIMEOUT_MS);
    var json;
    try {
      var res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" }, // avoids a CORS preflight, which Apps Script can't answer
        body: JSON.stringify(data),
        signal: ctl.signal
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      json = await res.json();
    } catch (e) {
      console.error("Registration form:", e);
      throw new Error("We couldn't reach the registration server. Check your connection and try again.");
    } finally {
      clearTimeout(timer);
    }
    if (!json || json.success !== true) throw new Error((json && json.error) || "We couldn't start your registration. Please try again.");
    return json;
  }

  function loadRazorpay() {
    return new Promise(function (resolve, reject) {
      if (window.Razorpay) return resolve();
      var s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = resolve;
      s.onerror = function () { s.remove(); reject(new Error("The payment window couldn't load. Check your connection and try again.")); };
      document.head.appendChild(s);
    });
  }

  // Opens Razorpay and resolves with its response once paid.
  function pay(order, data) {
    return new Promise(function (resolve, reject) {
      var options = {
        key: order.keyId,
        amount: data.amount * 100, // paise
        currency: "INR",
        name: "Tech Tycoon Academy",
        description: "3-Hour Live Interactive Masterclass" + (data.toolkit ? " + Resource Toolkit" : "") + data.courses.map(function (c) { return " + " + c; }).join(""),
        prefill: { name: data.name, email: data.email, contact: data.phone },
        theme: { color: "#2563EB" },
        handler: resolve,
        modal: { ondismiss: function () { reject(new Error("Payment was cancelled. You can try again whenever you're ready.")); } }
      };
      if (order.orderId) options.order_id = order.orderId;
      new window.Razorpay(options).open();
    });
  }

  // state: "paid", "unconfirmed" (paid, but the server didn't confirm it) or "preview"
  async function register(data) {
    if (!ENDPOINT) {
      if (isLocal()) {
        await new Promise(function (r) { setTimeout(r, 900); });
        return { state: "preview" };
      }
      console.error("Registration form: set ENDPOINT in assets/js/main.js. Nothing was saved.");
      throw new Error("Registration isn't available right now. Please try again later.");
    }
    await loadRazorpay();
    var order = await post(Object.assign({}, data, { action: "register" }));
    if (!order.keyId || Number(order.amount) !== data.amount) {
      console.error("Registration form: the server must return keyId and amount " + data.amount + ".");
      throw new Error("We couldn't confirm the price, so nothing was charged. Please try again later.");
    }
    var paid = await pay(order, data);
    setBusy(true, "Confirming payment…");
    // From here the money has been taken, so never invite a second payment.
    try {
      var confirmRes = await post(Object.assign({}, data, {
        action: "payment_success",
        razorpay_payment_id: paid.razorpay_payment_id,
        razorpay_order_id: paid.razorpay_order_id || order.orderId || "",
        razorpay_signature: paid.razorpay_signature || ""
      }));
      return {
        state: "paid",
        orderId: paid.razorpay_order_id || order.orderId || "",
        communities: (confirmRes && confirmRes.communities) || []
      };
    } catch (_) {
      return { state: "unconfirmed", id: paid.razorpay_payment_id };
    }
  }

  function setBusy(on, text) {
    busy = on;
    form.classList.toggle("busy", on);
    submitBtn.setAttribute("aria-disabled", String(on));
    $("busyText").textContent = on ? text : "";
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (busy) return;
    alertBox.textContent = "";
    splitCountryCode();
    check();

    var bad = KEYS.filter(function (k) { var m = RULES[k].test(); show(k, m); return m; });
    if (bad.length) {
      bad.forEach(function (k) { replay($("box" + k), "shake"); });
      RULES[bad[0]].input.focus();
      return;
    }
    if (form.elements.website.value) return; // spam trap filled in: a bot

    var data = Object.assign({
      name: clean($("name").value),
      email: $("email").value.trim().toLowerCase(),
      phone: "+" + dial() + phoneDigits(),
      category: $("category").value,
      courses: chosen().map(function (c) { return c.value; }),
      toolkit: Boolean($("category").value) && !isGeneral() && toolkit.checked,
      filmmakingToolkit: hasCourse("AI Filmmaking") && filmmakingToolkit.checked,
      agentToolkit: hasCourse("AI Agent") && agentToolkit.checked,
      cyberToolkit: hasCourse("AI Cyber Security") && cyberToolkit.checked,
      whatsappConsent: $("agree").checked,
      amount: price(),
      currency: "INR",
      page: location.origin + location.pathname,
      submittedAt: new Date().toISOString()
    }, tracking());

    setBusy(true, "Opening payment…");
    try {
      finish(data, await register(data));
    } catch (err) {
      alertBox.textContent = err.message;
    } finally {
      setBusy(false);
    }
  });

  var FALLBACK_COMMUNITIES = {
    "Entrepreneur": { key: "ai_business", name: "AI for Business", link: "https://chat.whatsapp.com/EIxqrADitiiI9qkCGrBy4r" },
    "Business Owner": { key: "ai_business", name: "AI for Business", link: "https://chat.whatsapp.com/EIxqrADitiiI9qkCGrBy4r" },
    "Working Professional": { key: "ai_working_professional", name: "AI Working Professional", link: "https://chat.whatsapp.com/CWsR7KiGTxfKWB54Vb2K3N" },
    "Student": { key: "ai_student", name: "AI Student", link: "https://chat.whatsapp.com/HPqr7vLS3Ot2XckWiRtk6k" },
    "AI Filmmaking": { key: "ai_filmmaking", name: "AI Filmmaking", link: "https://chat.whatsapp.com/IAK1ChP77r94gLpKTv4LOG" },
    "AI Agent": { key: "ai_agent", name: "AI Agent", link: "https://chat.whatsapp.com/G4HL4rpiKCgDvXgNn2gWXx" },
    "AI Cyber Security": { key: "ai_cybersecurity", name: "AI Cyber Security", link: "https://chat.whatsapp.com/F24zl5bKzSnJklHj8KDdAr" }
  };

  function resolveFallbackCommunities(data) {
    var list = [];
    if (FALLBACK_COMMUNITIES[data.category]) list.push(FALLBACK_COMMUNITIES[data.category]);
    (data.courses || []).forEach(function (c) {
      if (FALLBACK_COMMUNITIES[c]) list.push(FALLBACK_COMMUNITIES[c]);
    });
    return list;
  }

  /* ---------- confirmation ---------- */
  function finish(data, result) {
    if (result.state === "unconfirmed") {
      $("doneTitle").textContent = "Payment received";
      $("doneText").textContent = "We're still confirming your registration, so please don't pay again. Keep this payment ID: " + result.id;
    } else {
      $("doneTitle").textContent = "You're registered, " + data.name.split(" ")[0] + "!";
      $("doneText").textContent = data.whatsappConsent
        ? "Join your WhatsApp communities below — we'll also send updates to " + data.phone + "."
        : "Your place in the live masterclass is booked. Join your WhatsApp communities below!";
    }
    var box = $("communities");
    var comms = (result.communities && result.communities.length) ? result.communities : resolveFallbackCommunities(data);
    box.replaceChildren.apply(box, comms.map(function (c) {
      var a = document.createElement("a");
      a.className = "pay";
      a.style.textDecoration = "none";
      a.target = "_blank";
      a.rel = "noopener";
      a.href = (ENDPOINT && result.orderId && c.key)
        ? ENDPOINT + "?action=whatsapp&track=" + encodeURIComponent(c.key) + "&orderId=" + encodeURIComponent(result.orderId)
        : c.link;
      a.textContent = "Join " + c.name + " WhatsApp Community";
      return a;
    }));
    box.hidden = !comms.length || result.state === "unconfirmed";
    $("preview").hidden = result.state !== "preview";
    form.hidden = true;
    done.hidden = false;
    $("doneTitle").focus();
  }

  /* ---------- close and reopen ---------- */
  $("close").addEventListener("click", function () {
    if (busy) return;
    card.hidden = true;
    $("reopen").hidden = false;
    $("reopen").focus();
  });
  $("reopen").addEventListener("click", function () {
    if (!done.hidden) { // the last registration is finished: start a fresh one
      form.reset();
      done.hidden = true;
      form.hidden = false;
      refresh();
    }
    this.hidden = true;
    card.hidden = false;
    $("name").focus();
  });

  /* ---------- fit the screen: the page never scrolls ---------- */
  var main = document.querySelector("main"), root = document.documentElement.style;
  var seenW = 0, seenH = 0;

  // True while a phone keyboard may be covering part of the screen.
  function typing() {
    return matchMedia("(pointer: coarse)").matches && /^(text|email|tel)$/.test((document.activeElement || {}).type || "");
  }

  function fit() {
    if (innerWidth <= 480) {
      root.setProperty("--k", 1);
      root.setProperty("--s", 1);
      root.removeProperty("--h");
      return;
    }
    // Don't squeeze the form when only the keyboard made the screen shorter.
    if (!(typing() && innerWidth === seenW && innerHeight < seenH)) {
      seenW = innerWidth;
      seenH = innerHeight;
    }
    root.setProperty("--h", seenH + "px");

    // Does the form fit with this much spacing (--k) and at this scale (--s)?
    function fits(k, s) {
      root.setProperty("--k", k);
      root.setProperty("--s", s);
      var p = getComputedStyle(main);
      return card.offsetHeight * s <= seenH - parseFloat(p.paddingTop) - parseFloat(p.paddingBottom);
    }
    // Finds the largest value from 0 to 1 that fits.
    function largest(test) {
      var lo = 0, hi = 1;
      for (var i = 0; i < 8; i++) {
        var mid = (lo + hi) / 2;
        if (test(mid)) lo = mid; else hi = mid;
      }
      test(lo);
    }
    if (card.hidden || fits(1, 1)) return;
    if (fits(0, 1)) largest(function (k) { return fits(k, 1); });
    else largest(function (s) { return s > .2 && fits(0, s); });
  }

  addEventListener("resize", fit);
  form.addEventListener("focusout", function () {
    setTimeout(function () { if (!typing()) { if (innerWidth > 480) scrollTo(0, 0); fit(); } }, 150);
  });
  new ResizeObserver(fit).observe(card); // fonts loading, messages, confirmation

  function refresh() { showCode(); showProfession(); showPrice(); check(); }
  addEventListener("pageshow", refresh); // the browser may restore earlier answers
  refresh();
  fit();
})();
