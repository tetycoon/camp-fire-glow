/* =========================================================
   Page interactions: header, scroll reveal, demo tabs,
   hero parallax, sticky CTA. Lightweight, no dependencies.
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

  /* ---------- Hero visual: gentle pointer parallax (desktop only) ---------- */
  safe("parallax", function () {
    var hv = document.getElementById("hero-visual");
    if (!hv || reduced || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    var layers = Array.prototype.slice.call(hv.querySelectorAll("[data-depth]"));
    var hero = hv.closest(".hero");
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    var tick = function () {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      layers.forEach(function (el) {
        var d = parseFloat(el.dataset.depth) || 0;
        el.style.transform = "translate3d(" + (cx * d * 10).toFixed(2) + "px," + (cy * d * 10).toFixed(2) + "px,0)";
      });
      raf = Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    var kick = function () { if (!raf) raf = requestAnimationFrame(tick); };
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
      kick();
    });
    hero.addEventListener("pointerleave", function () { tx = 0; ty = 0; kick(); });
  });

  /* ---------- Sticky mobile CTA: after the hero, hidden near the form ---------- */
  safe("sticky", function () {
    var bar = document.getElementById("sticky-cta");
    var hero = document.querySelector(".hero");
    var form = document.getElementById("register");
    if (!bar || !hero || !form || !("IntersectionObserver" in window)) return;
    var pastHero = false, formVisible = false;
    var update = function () {
      var show = pastHero && !formVisible;
      bar.classList.toggle("show", show);
      bar.setAttribute("aria-hidden", String(!show));
      bar.querySelector("a").tabIndex = show ? 0 : -1;
    };
    new IntersectionObserver(function (e) { pastHero = !e[0].isIntersecting; update(); }).observe(hero);
    new IntersectionObserver(function (e) { formVisible = e[0].isIntersecting; update(); }, { threshold: 0.05 }).observe(form);
    update();
  });
})();
