/* =========================================================
   Page interactions: header, scroll reveal, demo tabs,
   sticky CTA. Lightweight, no dependencies. (Hero motion lives in hero3d.js.)
   Every feature is guarded so one failure never blocks the rest.
   ========================================================= */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var safe = function (name, fn) { try { fn(); } catch (err) { console.error("[wp] " + name + " failed:", err); } };

  /* ---------- Header background on scroll ---------- */
  safe("header", function () {
    var header = document.querySelector(".site-header");
    var onScroll = function () { header.classList.toggle("scrolled", window.scrollY > 12); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  });

  /* ---------- Scroll reveal ---------- */
  safe("reveal", function () {
    var els = document.querySelectorAll("[data-reveal]");
    if (reduced || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  });

  /* ---------- Demo tabs (WAI-ARIA tabs pattern) ---------- */
  safe("tabs", function () {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.dm-tabs [role="tab"]'));
    if (!tabs.length) return;
    var select = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        panel.hidden = !on;
        panel.classList.toggle("is-in", on);
      });
      if (focus) tab.focus();
    };
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(tab); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        else if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });
    select(tabs[0]);
  });

  /* ---------- Sticky mobile CTA: always on screen on phones (hidden by CSS on desktop) ---------- */
  safe("sticky", function () {
    var bar = document.getElementById("sticky-cta");
    if (!bar) return;
    bar.classList.add("show");
    bar.setAttribute("aria-hidden", "false");
  });
  /* ---------- Register buttons: particle burst on mouse hover ----------
     Particles live in one fixed, pointer-events:none layer, so the button
     stays fully clickable and the page never gains scroll width. */
  safe("burst", function () {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!Element.prototype.animate) return;
    var layer = document.createElement("div");
    layer.className = "pb-layer";
    layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);
    var COLORS = ["#ffffff", "#9fd4ff", "#3d8bff", "#7cf4ff", "#ffd166"];

    function burst(btn) {
      var r = btn.getBoundingClientRect();
      if (!r.width) return;
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var n = r.width > 200 ? 22 : 16;
      for (var i = 0; i < n; i++) {
        var a = (i / n) * Math.PI * 2 + Math.random() * 0.35;
        var ca = Math.cos(a), sa = Math.sin(a);
        // start on the button's edge (an ellipse fitted to the pill)
        var sx = cx + ca * r.width / 2, sy = cy + sa * r.height / 2;
        var dist = 36 + Math.random() * 42;
        var size = 5 + Math.random() * 5;
        var p = document.createElement("i");
        p.className = i % 4 === 0 ? "pb-spark" : "pb-dot";
        var c = COLORS[i % COLORS.length];
        p.style.cssText = "left:" + (sx - size / 2) + "px;top:" + (sy - size / 2) + "px;width:" + size + "px;height:" + size + "px;--c:" + c;
        layer.appendChild(p);
        var dx = ca * dist, dy = sa * dist * 0.8;
        var rot = p.className === "pb-spark" ? " rotate(" + Math.round(a * 57.3 + 90) + "deg)" : "";
        p.animate([
          { transform: "translate(0,0)" + rot + " scale(.6)", opacity: 0, easing: "cubic-bezier(.2,.8,.3,1)" },
          { transform: "translate(" + dx * 0.45 + "px," + dy * 0.45 + "px)" + rot + " scale(1.25)", opacity: 1, offset: 0.28, easing: "cubic-bezier(.25,.6,.4,1)" },
          { transform: "translate(" + dx * 0.8 + "px," + dy * 0.8 + "px)" + rot + " scale(.9)", opacity: .9, offset: 0.65, easing: "ease-in" },
          { transform: "translate(" + dx + "px," + (dy + 6) + "px)" + rot + " scale(.2)", opacity: 0 }
        ], { duration: 800 + Math.random() * 400, easing: "linear", delay: Math.random() * 70 }).onfinish = (function (el) { return function () { el.remove(); }; })(p);
      }
    }

    document.querySelectorAll('.btn-primary[href="#register"]').forEach(function (btn) {
      var last = 0;
      btn.addEventListener("pointerenter", function (e) {
        if (e.pointerType !== "mouse") return;           // hover only; taps go straight to the form
        var now = performance.now();
        if (now - last < 600) return;                    // no stacking when the mouse jiggles on the edge
        last = now;
        burst(btn);
      });
    });
  });
  /* ---------- Hero bubbles: ported from the AI Vision Board hero ----------
     Same sprite (white core -> cyan -> violet), count (W*H/32000, 18-46),
     radius (6-22px), rise speed, sideways drift and opacity twinkle.
     Two small changes: speeds are scaled by frame time so 120Hz screens
     move at the reference's 60fps pace, and a height-only resize (mobile
     address bar) keeps the bubbles instead of re-scattering them. */
  safe("bubbles", function () {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var hero = document.querySelector(".hero"), bg = hero && hero.querySelector(".hero-bg");
    if (!bg) return;
    var cv = document.createElement("canvas");
    cv.className = "hero-particles";
    cv.setAttribute("aria-hidden", "true");
    bg.appendChild(cv);
    var ctx = cv.getContext("2d");
    var sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    var sx = sprite.getContext("2d");
    var g = sx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.18, "rgba(165,243,252,.95)");
    g.addColorStop(0.45, "rgba(139,92,246,.35)");
    g.addColorStop(1, "rgba(139,92,246,0)");
    sx.fillStyle = g; sx.fillRect(0, 0, 64, 64);

    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5), pts = [];
    function spawn() {
      var n = Math.round(Math.min(46, Math.max(18, W * H / 32000)));
      pts = [];
      for (var i = 0; i < n; i++) pts.push({
        x: Math.random() * W, y: Math.random() * H, r: 6 + Math.random() * 16,
        vy: 0.12 + Math.random() * 0.35, vx: (Math.random() - 0.5) * 0.18,
        t: Math.random() * 6.28, ts: 0.008 + Math.random() * 0.02
      });
    }
    function size() {
      var w = hero.clientWidth, h = hero.clientHeight;
      var widthChanged = w !== W;
      if (!widthChanged && h !== H) pts.forEach(function (p) { p.y *= h / (H || h); });
      W = w; H = h;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (widthChanged) spawn();
    }
    size();
    var rT; window.addEventListener("resize", function () { clearTimeout(rT); rT = setTimeout(size, 150); });

    var on = false, last = 0;
    function step(now) {
      if (!on) return;
      var k = last ? Math.min((now - last) / 16.667, 3) : 1;   // frames at 60fps
      last = now;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.y -= p.vy * k; p.x += p.vx * k; p.t += p.ts * k;
        if (p.y < -p.r) { p.y = H + p.r; p.x = Math.random() * W; }
        ctx.globalAlpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(p.t));
        ctx.drawImage(sprite, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      }
      requestAnimationFrame(step);
    }
    var visible = true;
    function sync() {
      var want = visible && !document.hidden;
      if (want && !on) { on = true; last = 0; requestAnimationFrame(step); }
      else if (!want) on = false;
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; sync(); }, { threshold: 0 }).observe(hero);
    }
    document.addEventListener("visibilitychange", sync);
    sync();
  });
})();
