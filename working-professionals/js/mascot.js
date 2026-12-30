/* =========================================================
   Register mascot: a small SVG robot sitting on the Register
   buttons (hero + mobile sticky bar). Plain script, no library.

   6-second story loop:
     0.00 hidden behind the button edge
     0.25 peeks up, looks left / right / at the visitor
     1.30 hops up onto the edge (anticipation crouch + spring)
     1.70 waves hello
     2.30 points down at the button with both hands, bouncing
     3.30 taps the button twice (button squash + ripple + shine)
     4.40 happy spin-jump with a sparkle burst
     5.00 sits on the edge swinging its legs
          (after 15 s without a click: holds a "₹99 only" sign;
           every 4th loop: yawns and stretches instead)
     5.60 ducks back behind the edge
   Speech bubble: "Start for just ₹99!" -> "3 hours only!" -> "No coding needed!"

   Reactions: cursor near the hero button = excited bounce, eyes
   follow, "Click me!"; hover / tap on a button = jump + confetti.
   Idle life: blinking, antenna bob, head tilt toward the cursor
   (desktop) or the device tilt (mobile).

   The sticky-bar robot stays calm (sits, blinks, swings legs) while
   the hero button is on screen, and runs the full story once the
   hero button has scrolled away. Loops pause off-screen and in
   hidden tabs; reduced motion keeps the static sitting robot.
   ========================================================= */
(function () {
  "use strict";
  var els = document.querySelectorAll(".mascot");
  if (!els.length) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var LOOP = 6;
  var LINES = ["Start for just ₹99!", "3 hours only!", "No coding needed!"];
  var HIDE_Y = 62, PEEK_Y = 26, STAND_Y = -14, SIT_Y = 4, LEG = 20;   // svg units; LEG = how far legs may hang in front of the edge

  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var smooth = function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  var bump = function (t, at, w) { var p = (t - at) / w; return p <= 0 || p >= 1 ? 0 : Math.sin(p * Math.PI); };

  /* ---------- shared input: cursor, device tilt, last click ---------- */
  var fine = window.matchMedia("(pointer: fine)").matches;
  var ptr = { x: 0, y: 0, has: false }, tilt = 0;
  window.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.has = true;
  }, { passive: true });
  document.addEventListener("pointerleave", function () { ptr.has = false; });
  window.addEventListener("deviceorientation", function (e) {
    if (e.gamma != null) tilt = clamp(e.gamma / 30, -1, 1);
  }, { passive: true });
  var lastClick = performance.now();
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest('a[href="#register"]')) lastClick = performance.now();
  }, true);

  /* ---------- effects layer (sparkles, confetti) ---------- */
  var layer = null;
  function fxLayer() {
    if (!layer) { layer = document.createElement("div"); layer.className = "m-layer"; layer.setAttribute("aria-hidden", "true"); document.body.appendChild(layer); }
    return layer;
  }
  function fling(el, x, y, dx, dy, rot, dur, delay) {
    el.style.left = x + "px"; el.style.top = y + "px";
    fxLayer().appendChild(el);
    el.animate([
      { transform: "translate(-50%,-50%) scale(.3) rotate(0deg)", opacity: 0, easing: "cubic-bezier(.2,.8,.3,1)" },
      { transform: "translate(calc(-50% + " + dx * 0.6 + "px), calc(-50% + " + dy * 0.6 + "px)) scale(1.1) rotate(" + rot * 0.6 + "deg)", opacity: 1, offset: 0.35, easing: "ease-in" },
      { transform: "translate(calc(-50% + " + dx + "px), calc(-50% + " + (dy + 28) + "px)) scale(.7) rotate(" + rot + "deg)", opacity: 0 }
    ], { duration: dur, delay: delay || 0, fill: "backwards" }).onfinish = function () { el.remove(); };
  }
  var STAR = ["#ffd166", "#7cf4ff", "#ffffff", "#9fd4ff"];
  function sparkles(x, y, n) {
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2 + Math.random() * 0.5, d = 26 + Math.random() * 26;
      var s = document.createElement("i"); s.className = "m-star"; s.style.setProperty("--c", STAR[i % STAR.length]);
      var k = 0.7 + Math.random() * 0.7; s.style.width = s.style.height = (8 * k).toFixed(1) + "px";
      fling(s, x, y, Math.cos(a) * d, Math.sin(a) * d - 10, 180, 700 + Math.random() * 300, Math.random() * 60);
    }
  }
  var CONF = ["#3d8bff", "#7cc4ff", "#ffc94d", "#4ade80", "#ff7a85", "#ffffff"];
  function confetti(x, y) {
    for (var i = 0; i < 14; i++) {
      var a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3, d = 34 + Math.random() * 46;
      var c;
      if (i % 4 === 0) { c = document.createElement("b"); c.className = "m-check"; c.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>'; }
      else { c = document.createElement("i"); c.className = "m-conf"; c.style.setProperty("--c", CONF[i % CONF.length]); }
      fling(c, x, y, Math.cos(a) * d * 1.3, Math.sin(a) * d, (Math.random() - 0.5) * 540, 900 + Math.random() * 400, Math.random() * 80);
    }
  }

  /* ---------- button press: squash + ripple + shine ---------- */
  function press(btn, xRatio) {
    var fx = btn.querySelector(".m-fx");
    if (!fx) { fx = document.createElement("span"); fx.className = "m-fx"; fx.setAttribute("aria-hidden", "true"); btn.appendChild(fx); }
    var r = document.createElement("i"); r.style.left = (xRatio * 100).toFixed(1) + "%"; fx.appendChild(r);
    r.animate([{ transform: "scale(.1)", opacity: 0.9 }, { transform: "scale(2.6)", opacity: 0 }], { duration: 520, easing: "cubic-bezier(.2,.7,.3,1)" }).onfinish = function () { r.remove(); };
    var sh = document.createElement("b"); fx.appendChild(sh);
    sh.animate([{ transform: "translateX(-110%)" }, { transform: "translateX(110%)" }], { duration: 560, easing: "cubic-bezier(.4,0,.2,1)" }).onfinish = function () { sh.remove(); };
    btn.animate([{ scale: "1" }, { scale: "1.025 0.92", offset: 0.3 }, { scale: "0.99 1.03", offset: 0.65 }, { scale: "1" }], { duration: 320, easing: "ease-out", composite: "replace" });
  }

  /* ---------- damped spring ---------- */
  function Spring(v, k, c) { this.x = v; this.v = 0; this.k = k; this.c = c; }
  // fixed 1/120 s sub-steps: stable even when a slow frame hands us a big dt
  Spring.prototype.step = function (target, dt) {
    var n = Math.max(1, Math.ceil(dt * 120)), h = dt / n;
    for (var i = 0; i < n; i++) {
      var a = this.k * (target - this.x) - this.c * this.v;
      this.v += a * h; this.x += this.v * h;
    }
    return this.x;
  };

  /* ---------- one robot ---------- */
  function Robot(el) {
    var q = function (s) { return el.querySelector(s); };
    this.el = el; this.btn = el.closest("a");
    this.role = el.getAttribute("data-role");
    this.root = q(".m-root"); this.head = q(".m-head"); this.ant = q(".m-ant"); this.bulb = q(".m-bulb");
    this.eyesG = q(".m-eyes"); this.eyes = el.querySelectorAll(".m-eye");
    this.smile = q(".m-smile"); this.yawn = q(".m-yawn");
    this.armL = q(".m-armL"); this.armR = q(".m-armR"); this.legL = q(".m-legL"); this.legR = q(".m-legR");
    this.sign = q(".m-sign"); this.heart = q(".m-heart");
    this.bubble = q(".m-bubble"); this.btxt = q(".m-btxt");
    this.t = 1.3;            // first frame = the static sitting robot hopping up to wave
    this.loop = 0;
    this.y = new Spring(0, 620, 30);       // body height (svg units)
    this.sq = new Spring(0, 380, 14);      // squash channel (cartoon impact)
    this.bub = new Spring(0, 420, 15);     // bubble scale
    this.ex = new Spring(0, 60, 14);       // excitement 0..1
    this.blinkAt = 1.2; this.text = ""; this.taps = {}; this.prevV = 0;
    this.visible = true; this.on = false; this.jumpH = 21;
    var self = this;
    // hover / tap on the button: jump + confetti
    this.btn.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") self.cheer(); });
    this.btn.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") self.cheer(); });
  }
  Robot.prototype.cheer = function () {
    var now = performance.now();
    if (this.lastCheer && now - this.lastCheer < 700) return;
    this.lastCheer = now;
    this.y.v -= 520; this.sq.v -= 9;
    this.cheerUntil = now + 650;
    var r = this.el.getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top + r.height * 0.45);
  };

  /* Pose for story time t (svg units / degrees) */
  Robot.prototype.pose = function (t, L, calm, signMode) {
    var P = { y: HIDE_Y, rot: 0, hr: 0, hy: 0, ex: 0, ey: 0, smile: 1, yawn: 0, aL: 26, aR: -26, lL: 0, lR: 0, sign: 0, flip: 1, line: -1 };
    if (calm) {                                     // sticky bar while the hero button is visible
      P.y = SIT_Y; P.lL = 22 * Math.sin(t * 6); P.lR = 22 * Math.sin(t * 6 + Math.PI);
      P.aL = 30; P.aR = -30; P.hr = 6 * Math.sin(t * 0.9);
      return P;
    }
    if (t < 0.25) { P.y = HIDE_Y; }
    else if (t < 1.3) {                             // peek + look around
      P.y = PEEK_Y + Math.sin(t * 9) * 0.6;
      P.ex = -2.6 * smooth(0.62, 0.74, t) + 5.2 * smooth(0.9, 1.0, t) - 2.6 * smooth(1.14, 1.22, t);
      P.hr = P.ex * 2.8; P.ey = 0.6;
    } else if (t < 1.7) {                           // crouch, then hop onto the edge
      P.y = t < 1.37 ? PEEK_Y + 6 : STAND_Y;
      P.aL = lerp(26, 60, smooth(1.37, 1.5, t)); P.aR = -P.aL;
    } else if (t < 2.3) {                           // wave hello
      P.y = STAND_Y; P.smile = 1.5; P.hr = 7;
      P.aR = -150 + 26 * Math.sin((t - 1.7) * Math.PI * 2 * 3.3);
      P.aL = 22;
    } else if (t < 3.3) {                           // point down at the button, bouncing
      var b = Math.abs(Math.sin((t - 2.3) * Math.PI * 3));
      P.y = STAND_Y - 7 * b; P.rot = -7; P.smile = 1.4;
      P.aL = 42 + 8 * b; P.aR = 58 + 8 * b;         // both hands toward the button text (left)
      P.ex = -1.6; P.ey = 1.6; P.hr = -5;
      P.line = 0;
    } else if (t < 4.4) {                           // two taps on the button
      var k = bump(t, 3.5, 0.16) + bump(t, 3.9, 0.16);
      P.y = STAND_Y + 4 * k; P.rot = -9 - 5 * k;
      P.aR = 40 - 34 * k; P.aL = 30 - 14 * k;
      P.ex = -1.2; P.ey = 2; P.hr = -6; P.smile = 1.2 + 0.4 * k;
      P.line = 1;
    } else if (t < 5.0) {                           // happy spin-jump
      var p = (t - 4.4) / 0.6;
      P.y = STAND_Y - this.jumpH * 4 * p * (1 - p);   // lower hop on small screens: stays clear of the text above
      P.flip = Math.cos(p * Math.PI * 2);
      P.aL = 150; P.aR = -150; P.smile = 1.8;
      P.line = 2;
    } else if (t < 5.6) {                           // sit and swing legs
      var s = t - 5.0;
      P.y = SIT_Y; P.lL = 28 * Math.sin(s * 11); P.lR = 28 * Math.sin(s * 11 + Math.PI);
      P.aL = 34; P.aR = -34; P.hr = 6 * Math.sin(s * 5);
      if (signMode) {                               // "₹99 only" sign, shaken gently
        P.aR = -168 + 7 * Math.sin(s * 22); P.sign = 1; P.smile = 1.4;
      } else if (L % 4 === 3) {                     // yawn + stretch
        var w = bump(t, 5.02, 0.55);
        P.yawn = w; P.aL = lerp(34, 165, w); P.aR = lerp(-34, -165, w); P.hr = 0; P.hy = -1.5 * w;
        P.line = -1;
      } else P.line = 2;
      if (signMode) P.line = -1;
    } else {                                        // duck back behind the edge
      P.y = t < 5.66 ? -3 : HIDE_Y;
    }
    return P;
  };

  Robot.prototype.frame = function (now, dt) {
    var calm = this.role === "sticky" && heroOnScreen;
    var signMode = now - lastClick > 15000;
    var r = null;

    // excitement: cursor near the hero button (fine pointers only)
    var exT = 0;
    if (this.role === "hero" && fine && ptr.has) {
      r = this.btn.getBoundingClientRect();
      var dx = Math.max(r.left - ptr.x, 0, ptr.x - r.right), dy = Math.max(r.top - ptr.y, 0, ptr.y - r.bottom);
      exT = Math.hypot(dx, dy) < 120 ? 1 : 0;
    }
    var E = clamp(this.ex.step(exT, dt), 0, 1);

    // story clock (frozen while excited; resumes on the bouncing-point beat)
    if (E < 0.5) {
      if (this.wasExcited) { this.t = 2.3; this.wasExcited = false; }
      if (!this.frozen) this.t += dt;
      if (this.t >= LOOP) { this.t -= LOOP; this.loop++; this.taps = {}; }
    } else this.wasExcited = true;
    var t = this.t;

    var P = this.pose(t, this.loop, calm, signMode);

    // excited pose blended on top
    if (E > 0.001) {
      var tb = now / 1000, b = Math.abs(Math.sin(tb * Math.PI * 2.6));
      var X = { y: STAND_Y - 8 * b, rot: -6, aL: 40 + 12 * b, aR: 58 + 12 * b, smile: 1.7 };
      P.y = lerp(P.y, X.y, E); P.rot = lerp(P.rot, X.rot, E); P.aL = lerp(P.aL, X.aL, E); P.aR = lerp(P.aR, X.aR, E);
      P.smile = lerp(P.smile, X.smile, E); P.flip = lerp(P.flip, 1, E); P.sign *= 1 - E; P.yawn *= 1 - E;
      if (E > 0.5) P.line = 3;
    }
    if (this.cheerUntil && now < this.cheerUntil) { P.smile = 1.9; P.aL = 150; P.aR = -150; }

    // look at the cursor (desktop) / follow device tilt (mobile)
    var lookX = 0, lookY = 0;
    if (fine && ptr.has) {
      r = r || this.el.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 3;
      lookX = clamp((ptr.x - cx) / 220, -1, 1); lookY = clamp((ptr.y - cy) / 220, -1, 1);
    } else if (!fine) lookX = tilt;
    var follow = (t > 0.6 && t < 1.3 && E < 0.5 && !calm) ? 0.25 : 1;   // keep its own look-around while peeking
    P.ex += lookX * 2.4 * follow; P.ey += lookY * 1.6 * follow; P.hr += lookX * 9 * follow;

    // springs: body height (+ cartoon squash from speed and impacts)
    var y = this.y.step(P.y, dt);
    var v = this.y.v;
    if (this.prevV > 140 && v <= 20 && y < 10) this.sq.v += Math.min(this.prevV, 520) * 0.012;   // landing thud
    if (this.prevV > -60 && v < -260) this.sq.v -= 2.4;                                         // take-off
    this.prevV = v;
    var sq = this.sq.step(0, dt);
    var stretch = clamp(Math.abs(v) * 0.0011, 0, 0.16);
    var sy = clamp(1 + stretch - sq * 0.22, 0.72, 1.25), sx = clamp(1 - stretch * 0.5 + sq * 0.16, 0.85, 1.22);

    // blinking
    if (t < this.lastT) this.blinkAt = Math.min(this.blinkAt, t + 0.6);
    var blink = 1;
    if (this.blinkClock === undefined) this.blinkClock = 0;
    this.blinkClock += dt;
    if (this.blinkClock > this.blinkAt) { this.blinkClock = -0.13; this.blinkAt = 2.4 + Math.random() * 2.2; }
    if (this.blinkClock < 0) blink = 0.12;
    if (P.yawn > 0.2) blink = Math.min(blink, 1 - P.yawn * 0.75);
    this.lastT = t;

    // clip: hide what is behind the button edge (legs may dangle 14 units in front)
    var extra = clamp(LEG + SIT_Y - y, 0, LEG);

    /* ---------- write the pose ---------- */
    var f = P.flip * sx;
    this.root.setAttribute("transform", "translate(30 55) rotate(" + P.rot.toFixed(2) + ") scale(" + f.toFixed(3) + " " + sy.toFixed(3) + ") translate(-30 " + (-55 + y).toFixed(2) + ")");
    this.head.setAttribute("transform", "translate(30 " + (38 + P.hy).toFixed(2) + ") rotate(" + P.hr.toFixed(2) + ")");
    var tt = now / 1000;
    this.ant.setAttribute("transform", "translate(0 -30) rotate(" + (Math.sin(tt * 4.2) * 9 - P.hr * 0.6 - v * 0.02).toFixed(2) + ")");
    this.bulb.style.opacity = (0.75 + 0.25 * Math.sin(tt * 5)).toFixed(2);
    this.eyesG.setAttribute("transform", "translate(" + clamp(P.ex, -3.4, 3.4).toFixed(2) + " " + clamp(P.ey, -2.2, 2.4).toFixed(2) + ")");
    var h = (7.6 * blink).toFixed(2), ey = (-20.6 + (7.6 - 7.6 * blink) / 2).toFixed(2);
    for (var i = 0; i < this.eyes.length; i++) { this.eyes[i].setAttribute("height", h); this.eyes[i].setAttribute("y", ey); }
    var sm = clamp(P.smile, -1, 2) * (1 - P.yawn);
    this.smile.setAttribute("d", "M-4.2 -10.6q4.2 " + (3.2 * sm).toFixed(2) + " 8.4 0");
    this.yawn.setAttribute("ry", (P.yawn * 3.2).toFixed(2));
    this.armL.setAttribute("transform", "translate(17.6 42) rotate(" + P.aL.toFixed(1) + ")");
    this.armR.setAttribute("transform", "translate(42.4 42) rotate(" + P.aR.toFixed(1) + ")");
    this.legL.setAttribute("transform", "translate(24 54) rotate(" + P.lL.toFixed(1) + ")");
    this.legR.setAttribute("transform", "translate(36 54) rotate(" + P.lR.toFixed(1) + ")");
    var showSign = P.sign > 0.5;
    if (showSign !== this.signOn) { this.sign.setAttribute("opacity", showSign ? "1" : "0"); this.sign.setAttribute("display", showSign ? "inline" : "none"); this.signOn = showSign; }
    if (P.sign > 0.5) this.sign.setAttribute("transform", "translate(0 10.8) rotate(" + (-P.aR + 4 * Math.sin(tt * 22)).toFixed(1) + ")");
    this.heart.style.opacity = (0.7 + 0.3 * Math.sin(tt * 6)).toFixed(2);
    var ms = this.ms;
    if (!ms) { ms = this.ms = parseFloat(getComputedStyle(this.el).getPropertyValue("--ms")) || 0.7; this.jumpH = ms < 0.7 ? 10 : 20; }
    var clipB = ((21 - extra) * ms).toFixed(1);
    if (clipB !== this.clipB) { this.el.style.clipPath = "inset(-160px -220px " + clipB + "px -220px)"; this.clipB = clipB; }

    // speech bubble: spring pop, re-pop on every text change
    var line = calm ? -1 : P.line;
    var txt = line === 3 ? "Click me!" : line >= 0 ? LINES[line] : "";
    if (txt && txt !== this.text) { this.btxt.textContent = txt; this.text = txt; this.bub.x = Math.min(this.bub.x, 0.55); this.bub.v += 7; }
    if (!txt) this.text = "";
    var bs = this.bub.step(txt ? 1 : 0, dt);
    this.bubble.style.scale = clamp(bs, 0, 1.3).toFixed(3);
    this.bubble.style.opacity = clamp(bs * 2.2, 0, 1).toFixed(2);

    // story events: taps press the button, spin bursts sparkles
    if (E < 0.5 && !calm) {
      var self = this;
      [3.58, 3.98].forEach(function (at) {
        if (t >= at && !self.taps[at] && t < at + 0.2) { self.taps[at] = 1; press(self.btn, self.tapX()); }
      });
      if (t >= 4.45 && !this.taps.s && t < 4.7) {
        this.taps.s = 1;
        var rr = this.el.getBoundingClientRect();
        sparkles(rr.left + rr.width / 2, rr.top + rr.height * 0.4, 10);
      }
    }
  };
  // where the robot's hand meets the button, as a fraction of its width
  Robot.prototype.tapX = function () {
    var b = this.btn.getBoundingClientRect(), r = this.el.getBoundingClientRect();
    return clamp((r.left + r.width * 0.25 - b.left) / b.width, 0.05, 0.95);
  };

  var robots = [];
  els.forEach(function (el) { robots.push(new Robot(el)); });

  /* ---------- run only what is on screen ---------- */
  var heroOnScreen = true, running = false, last = 0;
  function tick(now) {
    if (!running) return;
    var dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60;
    last = now;
    for (var i = 0; i < robots.length; i++) if (robots[i].visible) robots[i].frame(now, dt);
    window.__mascotFrames = (window.__mascotFrames || 0) + 1;
    requestAnimationFrame(tick);
  }
  function sync() {
    var any = !document.hidden && robots.some(function (r) { return r.visible; });
    if (any && !running) { running = true; last = 0; requestAnimationFrame(tick); }
    else if (!any) running = false;
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        robots.forEach(function (r) {
          if (r.btn === e.target) { r.visible = e.isIntersecting; if (r.role === "hero") heroOnScreen = e.isIntersecting; }
        });
      });
      sync();
    }, { threshold: 0, rootMargin: "120px 0px" });
    robots.forEach(function (r) { io.observe(r.btn); });
  }
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("resize", function () { robots.forEach(function (r) { r.ms = 0; r.clipB = ""; }); }, { passive: true });
  sync();

  // test hook: ?debug=1 lets a harness scrub the story
  if (/[?&]debug=1/.test(location.search)) {
    // freeze the story clock at t (springs keep running, so the pose settles there)
    window.__mascotSeek = function (t, loop, freeze) { robots.forEach(function (r) { r.t = t; r.frozen = freeze !== false; r.taps = {}; if (loop != null) r.loop = loop; }); };
    window.__mascotRobots = robots;
  }
})();
