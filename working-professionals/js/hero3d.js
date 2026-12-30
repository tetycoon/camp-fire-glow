/* =========================================================
   Hero stage: a 6-second story loop.
     0.0  overwhelmed desk: paper pile, 23 unread, frantic typing
     1.1  robot assistants fly in and take the papers
     2.0  tasks tick complete: email, meeting summary, report, slides
     3.4  the professional leans back, feet up on the desk
     4.4  a robot turns, points at REGISTER: "Your AI-Powered Career Starts Here!"

   - 3D characters are three.js primitives with toon shading (no model
     downloads), so the first frame renders as soon as three.js parses.
   - The HTML shows a poster still of the 4.8 s frame (assets/hero-poster.webp)
     and the finished cards; the loop starts on that same frame, so the
     canvas takes over with no jump and no blank or frozen frame.
   - The glass task cards are HTML (crisp text) moved by damped springs;
     they also run without WebGL, over the poster.
   - Pauses off-screen and in background tabs; reduced motion keeps the
     still finished state. FPS is exposed on window.__wpFps (?fps=1 shows it).
   ========================================================= */
import * as THREE from "./vendor/three.module.min.js";

const stage = document.getElementById("hero-visual");
const canvas = stage && stage.querySelector(".stage-canvas");
const hero = stage && stage.closest(".hero");

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = window.matchMedia("(pointer: coarse)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const posterMode = /[?&]poster=1/.test(location.search);

const LOOP = 6;        // seconds per story loop
const START = 4.8;     // the loop starts on the poster frame (robot pointing, cards done)

// Story timings (seconds into the loop)
const CARDS = [
  { sel: ".tc-inbox", on: 0.25, off: 1.75, ok: null },
  { sel: ".tc-email", on: 2.0, off: 5.6, ok: 2.22 },
  { sel: ".tc-meet", on: 2.45, off: 5.7, ok: 2.68 },
  { sel: ".tc-report", on: 2.9, off: 5.8, ok: 3.12 },
  { sel: ".tc-slides", on: 3.35, off: 5.9, ok: 3.58 },
];
const BUBBLE = [4.45, 5.8];
const BURST_AT = 4.5;  // confetti near REGISTER, every third loop

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeOutBack = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const inRange = (t, a, b) => t >= a && t < b;

function supportsWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch (e) { return false; }
}

if (stage) {
  let world = null;
  if (canvas && supportsWebGL()) {
    try { world = buildWorld(); } catch (err) { console.error("[wp] hero 3D failed:", err); world = null; }
  }
  try { run(world); } catch (err) { console.error("[wp] hero story failed:", err); }
}

/* =========================================================
   Story driver: one rAF loop for the 3D scene, the cards,
   the bubble, parallax and the occasional confetti.
   ========================================================= */
function run(world) {
  const cards = CARDS.map((c) => {
    const el = stage.querySelector(c.sel);
    const depth = el ? parseFloat(el.dataset.depth) || 1 : 1;
    const startOn = inRange(START, c.on, c.off);
    return { ...c, el, depth, x: startOn ? 1 : 0, v: 0, okOn: startOn && c.ok !== null, shake: false };
  }).filter((c) => c.el);
  const bubble = stage.querySelector(".stage-bubble");
  const burstBox = document.querySelector(".hero-cta .cta-burst");

  /* ---------- Parallax input: pointer (desktop), tilt (phones), scroll ---------- */
  const par = { tx: 0, ty: 0, x: 0, y: 0, scroll: 0 };
  if (hero && finePointer && !reduced) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      par.tx = (e.clientX - r.left) / r.width - 0.5;
      par.ty = (e.clientY - r.top) / r.height - 0.5;
    }, { passive: true });
    hero.addEventListener("pointerleave", () => { par.tx = 0; par.ty = 0; }, { passive: true });
  }
  if (coarse && !reduced && "DeviceOrientationEvent" in window) {
    let base = null;
    window.addEventListener("deviceorientation", (e) => {
      if (e.gamma == null || e.beta == null) return;
      if (!base) base = { g: e.gamma, b: e.beta };
      par.tx = Math.max(-0.5, Math.min(0.5, (e.gamma - base.g) / 40));
      par.ty = Math.max(-0.5, Math.min(0.5, (e.beta - base.b) / 50));
    }, { passive: true });
  }
  const onScroll = () => { par.scroll = Math.min(window.scrollY, 900); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Magnetic REGISTER button (fine pointers only) ---------- */
  const magnet = document.querySelector(".hero-cta .btn-magnetic");
  if (magnet && finePointer && !reduced) {
    const zone = magnet.parentElement;
    zone.addEventListener("pointermove", (e) => {
      const r = magnet.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      magnet.style.translate = `${(dx * 0.18).toFixed(1)}px ${(dy * 0.3).toFixed(1)}px`;
    }, { passive: true });
    zone.addEventListener("pointerleave", () => { magnet.style.translate = ""; }, { passive: true });
  }

  function burst() {
    if (!burstBox) return;
    burstBox.textContent = "";
    const colors = ["#7cc4ff", "#3d8bff", "#ffc94d", "#4ade80", "#ff7a85", "#ffffff"];
    const b = document.createElement("b");
    b.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>';
    burstBox.appendChild(b);
    for (let i = 0; i < 14; i++) {
      const p = document.createElement("i");
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1;
      const d = 50 + Math.random() * 60;
      p.style.setProperty("--c", colors[i % colors.length]);
      p.style.setProperty("--x", (Math.cos(a) * d * 1.6).toFixed(0) + "px");
      p.style.setProperty("--y", (Math.sin(a) * d).toFixed(0) + "px");
      p.style.setProperty("--r", ((Math.random() - 0.5) * 720).toFixed(0) + "deg");
      p.style.animationDelay = (Math.random() * 0.08).toFixed(2) + "s";
      burstBox.appendChild(p);
    }
    setTimeout(() => { burstBox.textContent = ""; }, 1300);
  }

  /* ---------- Per-frame update ---------- */
  const K = 300, C = 17; // spring stiffness / damping (slightly bouncy)
  let lastLoop = -1, lastT = START;

  function frame(t, loopIndex, dt) {
    // parallax easing
    const ease = 1 - Math.exp(-6 * dt);
    par.x += (par.tx - par.x) * ease;
    par.y += (par.ty - par.y) * ease;

    // cards: spring toward on/off, tick when the task completes
    for (const c of cards) {
      const target = inRange(t, c.on, c.off) ? 1 : 0;
      for (let s = 0; s < 2; s++) {
        const h = dt / 2;
        c.v += (K * (target - c.x) - C * c.v) * h;
        c.x += c.v * h;
      }
      const x = c.x;
      const px = par.x * c.depth * 14;
      const py = par.y * c.depth * 10 - par.scroll * c.depth * 0.05 + (1 - x) * 16;
      c.el.style.opacity = clamp01(x * 1.6).toFixed(3);
      c.el.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) scale(${(0.55 + 0.45 * x).toFixed(3)})`;
      if (c.ok !== null) {
        const ok = inRange(t, c.ok, c.off);
        if (ok !== c.okOn) { c.okOn = ok; c.el.classList.toggle("ok", ok); }
      } else {
        const sh = inRange(t, 0.55, 1.6);
        if (sh !== c.shake) { c.shake = sh; c.el.classList.toggle("shake", sh); }
      }
    }

    // bubble from the pointing robot
    if (bubble) {
      const on = inRange(t, BUBBLE[0], BUBBLE[1]);
      if (on !== bubble._on) { bubble._on = on; bubble.classList.toggle("on", on); }
      if (on && world) {
        const p = world.bubbleAnchor();
        if (p) {
          const w = stage.clientWidth, bw = bubble.offsetWidth;
          // anchor is the bubble's bottom-right corner (tail points at the robot's head)
          const left = Math.max(4, Math.min(w - bw - 4, p.x - bw));
          bubble.style.left = left + "px";
          bubble.style.top = Math.max(4, p.y - bubble.offsetHeight) + "px";
        }
      }
    }

    // confetti near REGISTER every third loop, when the robot points
    if (!document.querySelector(".mascot-hero") && loopIndex % 3 === 1 && lastT < BURST_AT && t >= BURST_AT && loopIndex !== lastLoop) { lastLoop = loopIndex; burst(); }
    lastT = t;

    if (world) world.update(t, dt, par);
  }

  /* ---------- Loop, visibility, FPS ---------- */
  const fps = { frames: 0, since: performance.now(), samples: [] };
  window.__wpFps = { avg: 0, min: 0, last: 0, samples: fps.samples };
  const fpsEl = /[?&]fps=1/.test(location.search) ? Object.assign(document.createElement("div"), { className: "hv3d-fps" }) : null;
  if (fpsEl) document.body.appendChild(fpsEl);

  let running = false, visible = true, raf = 0, last = 0, clock = 0;
  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    clock += dt;
    const abs = START + clock;
    frame(abs % LOOP, Math.floor(abs / LOOP), dt);
    if (world) world.render();
    fps.frames++;
    if (now - fps.since >= 1000) {
      const f = Math.round((fps.frames * 1000) / (now - fps.since));
      fps.samples.push(f);
      if (fps.samples.length > 30) fps.samples.shift();
      const s = fps.samples.slice(1);
      window.__wpFps.last = f;
      window.__wpFps.avg = s.length ? Math.round(s.reduce((a, b) => a + b, 0) / s.length) : f;
      window.__wpFps.min = s.length ? Math.min.apply(null, s) : f;
      if (fpsEl) fpsEl.textContent = f + " fps";
      fps.frames = 0; fps.since = now;
    }
  }
  const play = () => { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(tick); };
  const pause = () => { running = false; cancelAnimationFrame(raf); fps.frames = 0; fps.since = performance.now(); };
  const sync = () => (visible && !document.hidden ? play() : pause());

  // First frame right away, on the poster frame: no blank or frozen canvas.
  if (world) {
    world.resize();
    world.settle();
    world.render();
    stage.classList.add("is-live");
    window.__wpFirstFrame = Math.round(performance.now());
    if (window.ResizeObserver) new ResizeObserver(() => { world.resize(); if (!running) world.render(); }).observe(stage);
    window.addEventListener("scroll", world.measureCta, { passive: true });
    window.addEventListener("resize", world.measureCta, { passive: true });
  }
  if (posterMode && world) { window.__wpPoster = world.poster; return; }
  // ?debug=1: window.__wpSeek(t) freezes the story at t seconds (for review screenshots)
  if (/[?&]debug=1/.test(location.search)) {
    window.__wpSeek = (t) => {
      pause(); visible = false;
      stage.classList.add("is-story");
      for (let i = 0; i < 60; i++) frame(t, 1, 0.05);
      if (world) world.render();
    };
  }
  if (reduced) return; // still, finished state (poster + done cards)

  stage.classList.add("is-story");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((e) => { visible = e[0].isIntersecting; sync(); }, { rootMargin: "60px" }).observe(stage);
  }
  document.addEventListener("visibilitychange", sync);
  sync();
}

/* =========================================================
   3D world
   ========================================================= */
function buildWorld() {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.35 : 1.75));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const rig = new THREE.Group(); // parallax tilt
  scene.add(rig);
  const camera = new THREE.PerspectiveCamera(30, 1.25, 40, 600);
  camera.position.set(0, 10, 160);
  camera.lookAt(0, -1, 0);

  scene.add(new THREE.HemisphereLight(0xdcebff, 0x1b2a55, 1.3));
  const key = new THREE.DirectionalLight(0xffffff, 2.3);
  key.position.set(-40, 80, 120);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x7cc4ff, 1.6);
  rim.position.set(60, 40, -80);
  scene.add(rim);

  /* ---------- Toon materials & helpers ---------- */
  const tones = new Uint8Array([90, 165, 225, 255]);
  const gradientMap = new THREE.DataTexture(tones, tones.length, 1, THREE.RedFormat);
  gradientMap.minFilter = gradientMap.magFilter = THREE.NearestFilter;
  gradientMap.needsUpdate = true;
  const matCache = {};
  const toon = (hex) => matCache[hex] || (matCache[hex] = new THREE.MeshToonMaterial({ color: hex, gradientMap }));
  const glow = (hex) => new THREE.MeshBasicMaterial({ color: hex });

  const rbCache = {};
  function roundedBox(w, h, d, r) {
    const k = [w, h, d, r].join("|");
    if (rbCache[k]) return rbCache[k];
    r = Math.min(r, w / 2, h / 2, d / 2);
    const g = new THREE.BoxGeometry(w, h, d, 6, 6, 6);
    const p = g.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
    const ix = w / 2 - r, iy = h / 2 - r, iz = d / 2 - r;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      c.set(THREE.MathUtils.clamp(v.x, -ix, ix), THREE.MathUtils.clamp(v.y, -iy, iy), THREE.MathUtils.clamp(v.z, -iz, iz));
      v.sub(c);
      if (v.lengthSq() > 0) v.normalize().multiplyScalar(r);
      v.add(c);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return (rbCache[k] = g);
  }
  const sphere = (r, ws = 24, hs = 16) => new THREE.SphereGeometry(r, ws, hs);
  const capsule = (r, len) => new THREE.CapsuleGeometry(r, len, 6, 14);
  function mesh(geo, mat, x = 0, y = 0, z = 0, parent) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    if (parent) parent.add(m);
    return m;
  }
  function group(parent, x = 0, y = 0, z = 0) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    if (parent) parent.add(g);
    return g;
  }
  function limb(parent, r, len, mat, x, y, z) {
    const pivot = group(parent, x, y, z);
    mesh(capsule(r, len), mat, 0, -len / 2, 0, pivot);
    return pivot;
  }
  const radialTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, "rgba(255,255,255,1)");
    grd.addColorStop(0.35, "rgba(255,255,255,.45)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  function glowSprite(hex, size, opacity, parent, x = 0, y = 0, z = 0) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTex, color: hex, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.scale.set(size, size, 1);
    s.position.set(x, y, z);
    if (parent) parent.add(s);
    return s;
  }
  function floorShadow(parent, w, d, x, y, z, opacity = 0.45) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: radialTex, color: 0x020615, transparent: true, opacity, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    m.scale.set(w, d, 1);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }

  const C = {
    skin: 0xb9784c, skinShade: 0xa0653d, hair: 0x1c1410, shirt: 0x8ec5ff, tie: 0x1f45d8,
    pants: 0x26375f, shoe: 0x3a2418, chair: 0x1a2650, chairDark: 0x111a3a,
    laptop: 0xd3dbea, white: 0xf3f6ff, robotBlue: 0x3d8bff, visor: 0x0b1530, eye: 0x7cf4ff,
    paper: 0xffffff, board: 0xc58b4e, ok: 0x18b47b, desk: 0xe6ecf8, deskEdge: 0xb9c6e2, mug: 0xff7a85,
  };

  /* =========================================================
     The professional, his chair and desk (one group, so the desk
     always sits where his feet land)
     ========================================================= */
  function buildProfessional() {
    const root = new THREE.Group();

    const chair = group(root);
    mesh(new THREE.CylinderGeometry(4.6, 4.6, 0.7, 20), toon(C.chairDark), 0, 0.6, 0, chair);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      mesh(sphere(0.75, 12, 8), toon(C.chairDark), Math.cos(a) * 4.2, 0.5, Math.sin(a) * 4.2, chair);
    }
    mesh(new THREE.CylinderGeometry(0.7, 0.7, 5, 12), toon(0x8a96b8), 0, 3.4, 0, chair);
    mesh(roundedBox(12, 2.2, 10.5, 1), toon(C.chair), 0, 6.6, 0.4, chair);
    const back = group(chair, 0, 7.2, -4.6);
    mesh(roundedBox(11.4, 13, 2, 1), toon(C.chair), 0, 6.4, 0, back);
    mesh(roundedBox(8, 3, 2.2, 1), toon(0x22336a), 0, 13.6, 0.3, back);

    // Desk in front of him: feet land on it when he relaxes
    const desk = group(root, 0, 0, 19.5);
    mesh(roundedBox(22, 1.1, 12, 0.45), toon(C.desk), 0, 8.75, 0, desk);
    mesh(roundedBox(22.2, 0.5, 12.2, 0.25), toon(C.deskEdge), 0, 8.1, 0, desk);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) mesh(new THREE.CylinderGeometry(0.45, 0.45, 8, 10), toon(0x8a96b8), sx * 10, 4, sz * 5, desk);
    // coffee mug
    const mug = group(desk, -7.5, 9.3, 2.5);
    mesh(new THREE.CylinderGeometry(1.1, 1, 2.2, 16), toon(C.mug), 0, 1.1, 0, mug);
    mesh(new THREE.TorusGeometry(0.6, 0.18, 8, 14), toon(C.mug), 1.15, 1.2, 0, mug).rotation.y = Math.PI / 2;
    // paper pile (grows when he is overwhelmed, flies off to the robots)
    const pile = [];
    for (let i = 0; i < 14; i++) {
      const sheet = mesh(roundedBox(5.2, 0.32, 6.6, 0.08), toon(i % 4 === 3 ? 0xffe7a8 : C.paper), 5.5 + (Math.sin(i * 7.3) * 0.5), 9.45 + i * 0.36, 1 + Math.cos(i * 3.1) * 0.5, desk);
      sheet.rotation.y = Math.sin(i * 2.7) * 0.25;
      sheet.userData.ry = sheet.rotation.y;
      pile.push(sheet);
    }

    const hips = group(root, 0, 8.6, 0.2);
    mesh(roundedBox(7.2, 2.8, 6, 1.4), toon(C.pants), 0, 0, 0, hips);
    const torso = group(hips, 0, 0.6, -0.6);
    mesh(roundedBox(7.6, 9, 5.4, 2.4), toon(C.shirt), 0, 4.6, 0, torso);
    mesh(roundedBox(1.1, 5.6, 0.5, 0.25), toon(C.tie), 0, 5.2, 2.75, torso);
    mesh(new THREE.ConeGeometry(0.75, 0.9, 4), toon(C.tie), 0, 8.2, 2.75, torso).rotation.z = Math.PI;
    mesh(roundedBox(4.2, 1.2, 4.8, 0.5), toon(C.white), 0, 9, 0.2, torso);
    mesh(new THREE.CylinderGeometry(1.25, 1.4, 1.6, 14), toon(C.skinShade), 0, 9.9, 0, torso);

    const head = group(torso, 0, 13.2, 0.2);
    mesh(sphere(3.7, 32, 24), toon(C.skin), 0, 0, 0, head);
    const hair = mesh(new THREE.SphereGeometry(3.86, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), toon(C.hair), 0, 0.15, -0.15, head);
    hair.rotation.x = -0.28;
    mesh(sphere(1.6, 16, 12), toon(C.hair), 1.4, 2.7, 1.6, head).scale.set(1.5, 0.6, 1);
    mesh(sphere(0.85, 14, 10), toon(C.skin), -3.65, -0.2, 0, head);
    mesh(sphere(0.85, 14, 10), toon(C.skin), 3.65, -0.2, 0, head);
    const eyes = [], brows = [];
    for (const sx of [-1, 1]) {
      const eye = group(head, sx * 1.3, 0.35, 3.25);
      mesh(sphere(0.56, 16, 12), toon(0x15100c), 0, 0, 0, eye).scale.set(1, 1.15, 0.6);
      mesh(sphere(0.19, 8, 6), glow(0xffffff), 0.18, 0.24, 0.3, eye);
      eyes.push(eye);
      const brow = mesh(capsule(0.2, 0.9), toon(C.hair), sx * 1.35, 1.55, 3.15, head);
      brow.userData.sx = sx;
      brows.push(brow);
      const cheek = mesh(sphere(0.65, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff8a8a, transparent: true, opacity: 0.35 }), sx * 2.15, -0.95, 2.95, head);
      cheek.scale.set(1, 0.6, 0.4);
    }
    mesh(sphere(0.6, 14, 10), toon(C.skinShade), 0, -0.4, 3.6, head);
    const mouth = group(head, 0, -1.2, 3.2);
    mouth.rotation.x = 0.2;
    const smile = mesh(new THREE.TorusGeometry(1.15, 0.24, 8, 24, Math.PI), toon(0x5a2216), 0, 0.05, 0, mouth);
    smile.rotation.z = Math.PI;
    const teeth = mesh(new THREE.CircleGeometry(1.05, 20, Math.PI, Math.PI), glow(0xffffff), 0, 0, 0.05, mouth);
    // sweat drop while overwhelmed
    const sweat = mesh(sphere(0.55, 12, 10), new THREE.MeshToonMaterial({ color: 0x9fdcff, gradientMap, transparent: true, opacity: 0.95 }), 3.2, 1.8, 1.8, head);
    sweat.scale.set(0.8, 1.2, 0.8);

    // Arms are posed by two-bone IK (see reach()) so the hands always land on the laptop
    const hand = (fore, sx) => {
      mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.5, 14), toon(C.white), 0, -3.75, 0, fore); // shirt cuff
      const h = group(fore, 0, -4.55, 0);
      mesh(sphere(0.95, 14, 10), toon(C.skin), 0, 0, 0, h).scale.set(1.05, 1.15, 0.72);         // palm + curled fingers
      mesh(sphere(0.42, 10, 8), toon(C.skin), sx * 0.78, 0.35, 0.32, h).scale.set(0.8, 1.25, 0.8); // thumb
      return h;
    };
    const armR = limb(torso, 1.05, 3.6, toon(C.shirt), -4.2, 8.2, 0);
    const foreR = limb(armR, 0.9, 3.4, toon(C.shirt), 0, -4.6, 0);
    hand(foreR, 1);
    const armL = limb(torso, 1.05, 3.6, toon(C.shirt), 4.2, 8.2, 0);
    const foreL = limb(armL, 0.9, 3.4, toon(C.shirt), 0, -4.6, 0);
    hand(foreL, -1);

    const thighs = [], shins = [];
    for (const sx of [-1, 1]) {
      const thigh = limb(hips, 1.45, 6.2, toon(C.pants), sx * 1.9, 0, 0.8);
      const shin = limb(thigh, 1.3, 5.8, toon(C.pants), 0, -7.6, 0);
      const foot = group(shin, 0, -7.4, 0);
      mesh(roundedBox(2.4, 1.7, 3.6, 0.8), toon(C.shoe), 0, 0, 1, foot);
      thighs.push(thigh); shins.push(shin);
    }

    // Laptop: rests on his thighs, hinge on the far edge, screen facing him
    const laptop = group(hips, 0, 1.9, 5.4);
    mesh(roundedBox(7.6, 0.5, 5.2, 0.22), toon(C.laptop), 0, 0, 0, laptop);
    mesh(roundedBox(6.4, 0.08, 2.4, 0.04), toon(0x9aa7c4), 0, 0.27, 0.55, laptop);  // keyboard
    mesh(roundedBox(2.2, 0.06, 1.2, 0.04), toon(0xb7c2da), 0, 0.27, -1.6, laptop);  // trackpad
    const lid = group(laptop, 0, 0.22, 2.55);
    lid.rotation.x = 0.28;
    mesh(roundedBox(7.6, 5.2, 0.36, 0.22), toon(C.laptop), 0, 2.6, 0, lid);
    const screen = mesh(new THREE.PlaneGeometry(6.8, 4.4), glow(0x5aa2ff), 0, 2.6, -0.2, lid);
    screen.rotation.y = Math.PI;
    for (let i = 0; i < 3; i++) { const ln = mesh(new THREE.PlaneGeometry(i === 0 ? 4.2 : 5.4 - i, 0.4), glow(0xeaf4ff), 0.4 + i * 0.3, 3.7 - i * 0.9, -0.22, lid); ln.rotation.y = Math.PI; }
    mesh(new THREE.CircleGeometry(0.7, 20), glow(0x9cc8ff), 0, 2.7, 0.2, lid);       // logo on the back
    const screenGlow = glowSprite(0x3d8bff, 11, 0.45, lid, 0, 2.6, -1.6);           // lights his face
    // IK targets (laptop space): on the keys, and gripping the two side edges
    const keyR = group(laptop, 1.5, 0.75, 0.2), keyL = group(laptop, -1.5, 0.75, 0.2);
    const gripR = group(laptop, 3.85, 0.15, -0.6), gripL = group(laptop, -3.85, 0.15, -0.6);
    // Note: x is mirrored because the rig faces +z (his right hand is at -x)
    const ik = { R: { tA: keyL, tB: gripL }, L: { tA: keyR, tB: gripR } };

    floorShadow(root, 18, 14, 0, 0.05, 2, 0.5);
    floorShadow(root, 26, 16, 0, 0.05, 19.5, 0.4);

    return { root, back, torso, head, eyes, brows, smile, teeth, sweat, armR, foreR, armL, foreL, thighs, shins, screen, screenGlow, pile, desk, laptop, lid, ik };
  }

  // Joint angles: A = overwhelmed (hunched, typing, feet down), B = relaxed (leaning back, feet up,
  // laptop held on his lap). Arms are not listed: the IK puts the hands on the laptop.
  const POSE_A = {
    back: -0.16, torso: 0.14, headX: 0.34,
    laptop: [0, 1.95, 5.2, -0.06], lid: 0.22,
    thigh: -1.5, shin: 1.45, smile: -0.75, brow: 0.38,
  };
  const POSE_B = {
    back: -0.42, torso: -0.3, headX: 0.12,
    laptop: [0, 3.3, 4.4, 0.18], lid: 0.12,
    thigh: -1.8, shin: 0.14, smile: 1, brow: -0.16,
  };

  /* ---------- Robot assistant ---------- */
  function buildRobot(kind) {
    const root = new THREE.Group();
    const body = group(root);
    const white = toon(C.white), blue = toon(C.robotBlue);
    mesh(new THREE.ConeGeometry(1.6, 2, 18), blue, 0, -4.4, 0, body).rotation.x = Math.PI;
    const jet = glowSprite(0x7cf4ff, 7, 0.9, body, 0, -6, 0);
    mesh(roundedBox(6.4, 6.4, 5.4, 2.4), white, 0, 0, 0, body);
    mesh(roundedBox(3.6, 2.6, 0.6, 1), toon(0xdbe8ff), 0, -0.2, 2.7, body);
    const heart = mesh(sphere(0.6, 12, 8), glow(0x3d8bff), 0, -0.2, 3.05, body);
    const head = group(body, 0, 6.2, 0);
    mesh(roundedBox(8.2, 6.4, 6.4, 2.7), white, 0, 0, 0, head);
    mesh(roundedBox(6.6, 4.2, 0.8, 1.6), toon(C.visor), 0, -0.2, 3, head);
    const eyes = [];
    for (const sx of [-1, 1]) {
      eyes.push(mesh(capsule(0.55, 0.7), glow(C.eye), sx * 1.45, 0.1, 3.45, head));
      mesh(new THREE.CylinderGeometry(1, 1, 0.8, 16), blue, sx * 4.3, 0, 0, head).rotation.z = Math.PI / 2;
    }
    const mouth = mesh(new THREE.TorusGeometry(0.75, 0.16, 6, 16, Math.PI), glow(C.eye), 0, -1.2, 3.45, head);
    mouth.rotation.z = Math.PI;
    mesh(new THREE.CylinderGeometry(0.18, 0.18, 2, 8), toon(0x9aa7c7), 0, 4.1, 0, head);
    mesh(sphere(0.75, 14, 10), glow(0x7cf4ff), 0, 5.3, 0, head);
    const bulbGlow = glowSprite(0x7cf4ff, 4, 0.8, head, 0, 5.3, 0);
    const armL = limb(body, 0.85, 2.8, white, 3.6, 1.4, 0);
    mesh(sphere(1.05, 14, 10), blue, 0, -3.8, 0, armL);
    const armR = limb(body, 0.85, 2.8, white, -3.6, 1.4, 0);
    mesh(sphere(1.05, 14, 10), blue, 0, -3.8, 0, armR);

    const prop = group(body, 0, -1.2, 4.6);
    let screenMat = null;
    const bars = [];
    if (kind === "email") {
      prop.position.set(0, -2.6, 4.2);
      mesh(roundedBox(6.6, 0.45, 4, 0.2), toon(C.laptop), 0, 0, 0, prop);
      const lid = group(prop, 0, 0.2, -1.9);
      lid.rotation.x = -0.25;
      mesh(roundedBox(6.6, 4.4, 0.35, 0.2), toon(C.laptop), 0, 2.2, 0, lid);
      screenMat = glow(0x3d8bff);
      mesh(new THREE.PlaneGeometry(5.8, 3.6), screenMat, 0, 2.2, 0.19, lid);
      mesh(new THREE.PlaneGeometry(3, 2), glow(0xffffff), 0, 2.2, 0.21, lid);
      const flap = mesh(new THREE.CircleGeometry(1.7, 3), glow(0xbcd6ff), 0, 2.85, 0.22, lid);
      flap.rotation.z = -Math.PI / 2; flap.scale.set(0.55, 0.9, 1);
    } else if (kind === "meeting") {
      prop.position.set(1.4, -0.2, 4);
      prop.rotation.set(-0.15, -0.2, -0.12);
      mesh(roundedBox(5, 6.4, 0.4, 0.4), toon(C.board), 0, 0, 0, prop);
      mesh(new THREE.PlaneGeometry(4.2, 5.4), glow(C.paper), 0, -0.25, 0.22, prop);
      mesh(roundedBox(2, 0.8, 0.6, 0.3), toon(0x8a96b8), 0, 3, 0.2, prop);
      for (let i = 0; i < 3; i++) mesh(new THREE.PlaneGeometry(2.4, 0.34), glow(0xb8c6e2), 0.5, 1.4 - i * 1.2, 0.24, prop);
      for (let i = 0; i < 3; i++) mesh(new THREE.CircleGeometry(0.36, 12), glow(C.ok), -1.4, 1.4 - i * 1.2, 0.25, prop);
    } else {
      prop.position.set(-1.2, 2.2, 3.6);
      prop.rotation.set(-0.08, 0.25, 0.06);
      mesh(new THREE.CylinderGeometry(0.22, 0.22, 7, 8), toon(0x8a96b8), 0, -3.4, -0.2, prop);
      mesh(roundedBox(7.6, 5.6, 0.4, 0.5), toon(C.white), 0, 0, 0, prop);
      mesh(new THREE.PlaneGeometry(6.6, 4.6), glow(0xeef5ff), 0, 0, 0.22, prop);
      const cols = [0x7cc4ff, 0x3d8bff, 0x2f6bff, 0x1f45d8];
      for (let i = 0; i < 4; i++) {
        const b = mesh(new THREE.PlaneGeometry(1, 1), glow(cols[i]), -2.4 + i * 1.6, -1.9, 0.24, prop);
        b.geometry = b.geometry.clone().translate(0, 0.5, 0);
        bars.push(b);
      }
      mesh(new THREE.PlaneGeometry(6.2, 0.14), glow(0x9aa7c7), 0, -1.95, 0.25, prop);
    }
    return { root, body, head, eyes, mouth, armL, armR, prop, jet, bulbGlow, heart, screenMat, bars, kind };
  }

  /* ---------- Assemble ---------- */
  const FLOOR = -33;
  const pro = buildProfessional();
  pro.root.position.set(-17, FLOOR, -6);
  pro.root.rotation.y = 0.95;
  pro.root.scale.setScalar(1.6);
  rig.add(pro.root);

  // Robots: home spot, where they fly in from / out to, and size.
  const robots = [
    { r: buildRobot("email"), home: [-25, 19, 8], from: [-80, 50, 10], ry: 0.4, s: 1.3, lead: true },
    { r: buildRobot("meeting"), home: [14, 25, 0], from: [40, 80, 0], ry: -0.3, s: 1.15 },
    { r: buildRobot("chart"), home: [38, -4, 8], from: [90, -30, 8], ry: -0.4, s: 1.22 },
  ];
  robots.forEach((o, i) => { o.r.root.scale.setScalar(o.s); rig.add(o.r.root); o.i = i; o.look = 0; });
  const lead = robots[0];

  // Papers that fly from the pile to the robots
  const flyers = robots.map(() => {
    const m = mesh(roundedBox(6, 0.36, 7.6, 0.1), toon(C.paper), 0, 0, 0, rig);
    m.visible = false;
    return m;
  });

  /* ---------- Pointing target: the REGISTER button on screen ---------- */
  const ctaEls = [document.querySelector(".hero-cta .btn")];
  const ctaWorld = new THREE.Vector3(-60, 40, 0);
  const ray = new THREE.Vector3();
  function measureCta() {
    const btn = ctaEls[0];
    if (!btn) return;
    const b = btn.getBoundingClientRect(), c = canvas.getBoundingClientRect();
    if (!c.width) return;
    const nx = ((b.left + b.width / 2 - c.left) / c.width) * 2 - 1;
    const ny = -((b.top + b.height / 2 - c.top) / c.height) * 2 + 1;
    ray.set(nx, ny, 0.5).unproject(camera).sub(camera.position).normalize();
    const z = lead.home[2];
    const d = (z - camera.position.z) / ray.z;
    ctaWorld.copy(camera.position).addScaledVector(ray, d);
  }

  function resize() {
    const w = Math.max(1, Math.round(canvas.clientWidth)), h = Math.max(1, Math.round(canvas.clientHeight));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    measureCta();
  }

  /* ---------- Animation ---------- */
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
  const lerpRot = (obj, a, b, w) => { obj.rotation.set(lerp(a[0], b[0], w), lerp(a[1], b[1], w), lerp(a[2], b[2], w)); };

  // Two-bone IK in the torso's space: shoulder -> elbow (L1) -> hand (L2), elbow bent toward the pole
  const DOWN = new THREE.Vector3(0, -1, 0), L1 = 4.6, L2 = 4.55;
  const ikT = new THREE.Vector3(), ikTB = new THREE.Vector3(), ikD = new THREE.Vector3(), ikN = new THREE.Vector3(), ikE = new THREE.Vector3(), ikV = new THREE.Vector3(), ikQ = new THREE.Quaternion();
  function reach(arm, fore, target, pole) {
    const S = arm.position;
    ikD.subVectors(target, S);
    const dist = Math.min(Math.max(ikD.length(), 0.5), L1 + L2 - 0.05);
    ikD.normalize();
    const cosA = clamp(( L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1);
    ikN.copy(pole).addScaledVector(ikD, -pole.dot(ikD)).normalize();
    ikE.copy(S).addScaledVector(ikD, L1 * cosA).addScaledVector(ikN, L1 * Math.sqrt(1 - cosA * cosA));
    arm.quaternion.setFromUnitVectors(DOWN, ikV.subVectors(ikE, S).normalize());
    ikT.copy(S).addScaledVector(ikD, dist);                                    // reachable hand point
    ikV.subVectors(ikT, ikE).normalize().applyQuaternion(ikQ.copy(arm.quaternion).invert());
    fore.quaternion.setFromUnitVectors(DOWN, ikV);
  }
  const poleR = new THREE.Vector3(-0.9, -1, -0.35), poleL = new THREE.Vector3(0.9, -1, -0.35);

  function update(t, dt, par) {
    rig.rotation.y = par.x * 0.16;
    rig.rotation.x = par.y * 0.06;

    /* Pose weight: 0 overwhelmed -> 1 relaxed */
    const w = t < 0.5 ? 1 - smooth(0, 0.5, t) : smooth(3.4, 4.3, t);
    const stress = 1 - w;
    const A = POSE_A, B = POSE_B;
    pro.back.rotation.x = lerp(A.back, B.back, w);
    pro.torso.rotation.x = lerp(A.torso, B.torso, w) + Math.sin(t * 1.6) * 0.02 + stress * Math.sin(t * 22) * 0.012;
    pro.head.rotation.x = lerp(A.headX, B.headX, w) + Math.sin(t * 1.6) * 0.02;
    pro.head.rotation.y = lerp(Math.sin(t * 7) * 0.16, -0.45 + Math.sin(t * 0.9) * 0.05, w);
    pro.head.rotation.z = lerp(Math.sin(t * 5) * 0.06, Math.sin(t * 1.1) * 0.05, w);
    // laptop: on the knees while typing, lifted onto the lap and tipped toward him when relaxed
    const la = A.laptop, lb = B.laptop;
    pro.laptop.position.set(lerp(la[0], lb[0], w), lerp(la[1], lb[1], w) + w * Math.sin(t * 1.6) * 0.08, lerp(la[2], lb[2], w));
    pro.laptop.rotation.x = lerp(la[3], lb[3], w);
    pro.lid.rotation.x = lerp(A.lid, B.lid, w);
    pro.thighs.forEach((th) => { th.rotation.x = lerp(A.thigh, B.thigh, w); });
    // hands: frantic typing on the keys -> calm grip on the side edges
    pro.root.updateMatrixWorld(true);
    const ikArm = (side, arm, fore, pole, phase) => {
      const k = pro.ik[side];
      k.tA.getWorldPosition(ikT);
      ikT.y += stress * Math.max(0, Math.sin(t * 26 + phase)) * 0.55;      // key taps (scaled by the rig below)
      k.tB.getWorldPosition(ikTB);
      ikT.lerp(ikTB, w);
      pro.torso.worldToLocal(ikT);
      reach(arm, fore, ikT, pole);
    };
    ikArm("R", pro.armR, pro.foreR, poleR, 0);
    ikArm("L", pro.armL, pro.foreL, poleL, 1.7);
    pro.thighs.forEach((th, i) => { th.rotation.x = lerp(A.thigh, B.thigh, w); });
    pro.shins.forEach((sh, i) => { sh.rotation.x = lerp(A.shin, B.shin, w) + w * Math.sin(t * 3 + i * 1.7) * 0.06; });
    pro.smile.parent.scale.set(1, lerp(A.smile, B.smile, w), 1);
    pro.teeth.visible = w > 0.6;
    pro.brows.forEach((b) => { b.rotation.z = Math.PI / 2 + b.userData.sx * lerp(A.brow, B.brow, w); });
    const blink = (t + 0.4) % 3 < 0.12 ? 0.15 : 1;
    pro.eyes.forEach((e) => { e.scale.y = blink; });
    pro.sweat.visible = stress > 0.5;
    pro.sweat.position.y = 1.8 - ((t * 1.4) % 1) * 2.2;
    pro.screenGlow.material.color.setHSL(stress > 0.5 ? 0.0 : 0.6, 0.9, 0.6);
    pro.screen.material.color.setHSL(stress > 0.5 ? 0.0 : 0.6, 0.85, 0.62 + (stress > 0.5 && Math.sin(t * 12) > 0 ? 0.06 : 0) + Math.sin(t * 2) * 0.03);

    /* Paper pile: grows at the start, wobbles, then flies off to the robots */
    const grow = smooth(0.05, 0.45, t), drain = smooth(1.35, 2.05, t);
    const count = Math.round(pro.pile.length * grow * (1 - drain));
    pro.pile.forEach((s, i) => {
      s.visible = i < count;
      s.rotation.y = s.userData.ry + (t < 1.4 ? Math.sin(t * 9 + i * 0.6) * 0.04 * (i / pro.pile.length) : 0);
      s.rotation.z = t < 1.4 ? Math.sin(t * 7 + i) * 0.015 * (i / 4) : 0;
    });

    /* Robots */
    robots.forEach((o) => {
      const r = o.r, i = o.i;
      const inP = easeOutBack(clamp01((t - (1.1 + i * 0.12)) / 0.7));
      const outP = smooth(5.62 + i * 0.05, 6, t);
      const present = t >= 1.1 + i * 0.12 && t < 6;
      r.root.visible = present && inP > 0.001;
      const bob = Math.sin(t * 2 + i * 2.1) * 1.1;
      tmp.set(...o.from);
      tmp2.set(...o.home);
      r.root.position.lerpVectors(tmp, tmp2, inP);
      if (outP > 0) { tmp.set(o.home[0], 70, o.home[2]); r.root.position.lerp(tmp, outP * outP); }
      r.root.position.y += bob;
      r.root.position.x += Math.sin(t * 0.9 + i) * 0.5;
      r.root.scale.setScalar(o.s * Math.max(0.001, Math.min(1, inP + 0.2)));

      // lead robot turns to the visitor and points at REGISTER
      const point = o.lead ? smooth(4.4, 4.7, t) * (1 - smooth(5.5, 5.72, t)) : 0;
      const wave = o.lead ? 0 : smooth(4.3, 4.5, t) * (1 - smooth(5.0, 5.3, t));
      const look = Math.max(point, wave);
      r.body.rotation.y = lerp(o.ry, 0, look);
      r.body.rotation.z = Math.sin(t * 2 + i) * 0.04;
      r.head.rotation.y = Math.sin(t * 1.3 + i) * 0.15 * (1 - look);
      r.head.rotation.x = lerp(r.kind === "email" ? 0.18 : 0.05, -0.08, look);

      tmp.copy(ctaWorld).sub(r.root.position);
      const towardLeft = tmp.x < 0;
      const pointArm = towardLeft ? r.armR : r.armL;
      const len = Math.hypot(tmp.x, tmp.y) || 1;
      const aim = Math.atan2(tmp.x / len, -tmp.y / len);

      let workL = { x: 0, z: 0.25 }, workR = { x: 0, z: -0.25 };
      if (r.kind === "email") {
        workL = { x: -1.25 + Math.sin(t * 14) * 0.12, z: 0.25 };
        workR = { x: -1.25 + Math.sin(t * 14 + 1.6) * 0.12, z: -0.25 };
        if (r.screenMat) r.screenMat.color.setHSL(0.6, 0.9, 0.55 + (Math.sin(t * 6) > 0.6 ? 0.08 : 0));
      } else if (r.kind === "meeting") {
        workL = { x: -1.1, z: 0.45 };
        workR = { x: -1.05 + Math.sin(t * 5) * 0.15, z: -0.6 };
      } else {
        workL = { x: -0.9, z: 0.15 };
        workR = { x: -1.45, z: -0.3 + Math.sin(t * 2.4) * 0.12 };
        const rise = smooth(2.9, 3.4, t);
        r.bars.forEach((b, k) => { b.scale.y = (1.2 + k * 0.7) * (0.25 + 0.75 * rise); });
      }
      const wz = Math.sin(t * 14) * 0.35;
      const side = towardLeft ? -1 : 1;
      const setArm = (arm, work, isPoint) => {
        let x = work.x, z = work.z;
        if (isPoint) {
          x = lerp(x, 0, Math.max(point, wave));
          z = lerp(z, side * (2.6 + wz), wave);
          z = lerp(z, aim, point);
        } else {
          x = lerp(x, 0, look);
          z = lerp(z, -side * 0.3, look);
        }
        const k = 1 - Math.exp(-16 * dt);
        arm.rotation.x += (x - arm.rotation.x) * k;
        arm.rotation.z += (z - arm.rotation.z) * k;
      };
      setArm(r.armL, workL, pointArm === r.armL);
      setArm(r.armR, workR, pointArm === r.armR);
      r.prop.visible = !(o.lead && point > 0.5);
      const eb = (t * 1.0 + i * 1.3) % 3.6 < 0.12 ? 0.2 : 1;
      r.eyes.forEach((e) => { e.scale.y = eb * (1 + look * 0.25); });
      r.mouth.scale.set(1 + look * 0.4, 1 + look * 0.4, 1);
      r.bulbGlow.material.opacity = 0.65 + Math.sin(t * 4 + i) * 0.25;
      r.jet.material.opacity = 0.55 + Math.random() * 0.35;
      r.jet.scale.setScalar(6 + Math.sin(t * 20 + i) * 0.8);
      r.heart.scale.setScalar(1 + Math.sin(t * 5 + i) * 0.15);
    });

    /* Papers fly from the pile to each robot */
    pro.root.updateMatrixWorld();
    const pileTop = tmp.set(5.5, 14, 1).applyMatrix4(pro.desk.matrixWorld);
    flyers.forEach((f, i) => {
      const p = clamp01((t - (1.4 + i * 0.18)) / 0.55);
      f.visible = p > 0 && p < 1;
      if (!f.visible) return;
      const r = robots[i].r.root.position;
      const e = p * p * (3 - 2 * p);
      f.position.set(lerp(pileTop.x, r.x, e), lerp(pileTop.y, r.y, e) + Math.sin(p * Math.PI) * 12, lerp(pileTop.z, r.z, e) + 4);
      f.rotation.set(p * 6, p * 3, Math.sin(p * 9) * 0.6);
    });
  }

  // Speech bubble anchor: just above-left of the lead robot's head, in stage px
  const headPos = new THREE.Vector3();
  function bubbleAnchor() {
    if (!lead.r.root.visible) return null;
    lead.r.head.getWorldPosition(headPos);
    headPos.x -= 3;
    headPos.y += 8;
    headPos.project(camera);
    const sr = stage.getBoundingClientRect(), cr = canvas.getBoundingClientRect();
    return { x: (headPos.x * 0.5 + 0.5) * cr.width + (cr.left - sr.left), y: (-headPos.y * 0.5 + 0.5) * cr.height + (cr.top - sr.top) };
  }

  // Poster still: the START frame at a fixed size, as webp with alpha
  function poster(w = 1000, h = 800) {
    renderer.setPixelRatio(1);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    settle();
    renderer.render(scene, camera);
    return canvas.toDataURL("image/webp", 0.9);
  }

  // Run the START frame until the eased arms reach their pose (first frame = poster frame)
  function settle() { for (let i = 0; i < 40; i++) update(START, 0.05, { x: 0, y: 0, scroll: 0 }); }

  renderer.compile(scene, camera);
  return { update, settle, render: () => renderer.render(scene, camera), resize, measureCta, bubbleAnchor, poster };
}
