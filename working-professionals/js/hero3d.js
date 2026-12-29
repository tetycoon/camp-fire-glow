/* =========================================================
   Hero 3D layer: a cartoon office professional relaxing while
   three robot assistants do the work around him.

   - Built from primitives with toon shading (no model downloads),
     so the first frame renders as soon as three.js is parsed.
   - Sits between the chat window and the white cards: it never
     covers card text and takes no pointer events.
   - 1 world unit = 1% of the hero visual's width, so every anchor
     below is a percentage of that box and survives any resize.
   - Pauses off-screen and in background tabs; reduced motion gets
     one still frame. FPS is exposed on window.__wpFps.
   ========================================================= */
import * as THREE from "./vendor/three.module.min.js";

const hv = document.getElementById("hero-visual");
const layer = hv && hv.querySelector(".hv3d");
const canvas = layer && layer.querySelector("canvas");

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const coarse = window.matchMedia("(pointer: coarse)").matches;

function supportsWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch (e) { return false; }
}

if (layer && canvas && supportsWebGL()) {
  try { start(); } catch (err) { console.error("[wp] hero3d failed:", err); layer.remove(); }
} else if (layer) {
  layer.remove();
}

function start() {
  /* ---------- Renderer ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  const maxDpr = coarse ? 1.5 : 1.75;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 1, 2000);

  scene.add(new THREE.HemisphereLight(0xdcebff, 0x1b2a55, 1.25));
  const key = new THREE.DirectionalLight(0xffffff, 2.3);
  key.position.set(-40, 80, 120);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x7cc4ff, 1.6);
  rim.position.set(60, 40, -80);
  scene.add(rim);

  /* ---------- Toon materials & shared helpers ---------- */
  const tones = new Uint8Array([90, 165, 225, 255]);
  const gradientMap = new THREE.DataTexture(tones, tones.length, 1, THREE.RedFormat);
  gradientMap.minFilter = gradientMap.magFilter = THREE.NearestFilter;
  gradientMap.needsUpdate = true;

  const matCache = {};
  const toon = (hex) => matCache[hex] || (matCache[hex] = new THREE.MeshToonMaterial({ color: hex, gradientMap }));
  const glow = (hex) => new THREE.MeshBasicMaterial({ color: hex });

  // Rounded box: push a segmented box's vertices onto a rounded shell.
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
  // A limb hanging down from its pivot (local -Y), so rotating the pivot swings it.
  function limb(parent, r, len, mat, x, y, z) {
    const pivot = group(parent, x, y, z);
    mesh(capsule(r, len), mat, 0, -len / 2, 0, pivot);
    return pivot;
  }

  // Soft radial sprite for glows and contact shadows.
  const glowTex = (() => {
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
  function glowSprite(hex, size, opacity = 0.9, parent, x = 0, y = 0, z = 0) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: hex, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.scale.set(size, size, 1);
    s.position.set(x, y, z);
    if (parent) parent.add(s);
    return s;
  }

  /* ---------- Palette ---------- */
  const C = {
    skin: 0xb9784c, skinShade: 0xa0653d, hair: 0x1c1410, shirt: 0x8ec5ff, tie: 0x1f45d8,
    pants: 0x26375f, shoe: 0x3a2418, chair: 0x1a2650, chairDark: 0x111a3a, ottoman: 0x2f6bff,
    laptop: 0xd3dbea, white: 0xf3f6ff, robotBlue: 0x3d8bff, visor: 0x0b1530, eye: 0x7cf4ff,
    paper: 0xffffff, board: 0xc58b4e, ok: 0x18b47b, red: 0xff5d6e, gold: 0xffc94d,
  };

  /* =========================================================
     The professional
     ========================================================= */
  function buildProfessional() {
    const root = new THREE.Group();
    const S = 1; // model units are already in "% of hv width"

    // Chair: star base, stem, seat, reclined backrest
    const chair = group(root);
    mesh(new THREE.CylinderGeometry(4.6, 4.6, 0.7, 20), toon(C.chairDark), 0, 0.6, 0, chair);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      mesh(sphere(0.75, 12, 8), toon(C.chairDark), Math.cos(a) * 4.2, 0.5, Math.sin(a) * 4.2, chair);
    }
    mesh(new THREE.CylinderGeometry(0.7, 0.7, 5, 12), toon(0x8a96b8), 0, 3.4, 0, chair);
    mesh(roundedBox(12, 2.2, 10.5, 1), toon(C.chair), 0, 6.6, 0.4, chair);
    const back = group(chair, 0, 7.2, -4.6);
    back.rotation.x = -0.42;
    mesh(roundedBox(11.4, 13, 2, 1), toon(C.chair), 0, 6.4, 0, back);
    mesh(roundedBox(8, 3, 2.2, 1), toon(0x22336a), 0, 13.6, 0.3, back); // headrest

    // Ottoman the feet rest on
    const ott = group(root, 0, 0, 17);
    mesh(roundedBox(9, 6.5, 7.5, 2), toon(C.ottoman), 0, 3.25, 0, ott);
    mesh(roundedBox(9.2, 1.2, 7.7, 0.6), toon(0x1f45d8), 0, 6.2, 0, ott);

    // Body: pelvis, then a reclined torso pivoting at the hips
    const hips = group(root, 0, 8.6, 0.2);
    mesh(roundedBox(7.2, 2.8, 6, 1.4), toon(C.pants), 0, 0, 0, hips);

    const torso = group(hips, 0, 0.6, -0.6);
    torso.rotation.x = -0.38;
    mesh(roundedBox(7.6, 9, 5.4, 2.4), toon(C.shirt), 0, 4.6, 0, torso);
    mesh(roundedBox(1.1, 5.6, 0.5, 0.25), toon(C.tie), 0, 5.2, 2.75, torso);
    mesh(new THREE.ConeGeometry(0.75, 0.9, 4), toon(C.tie), 0, 8.2, 2.75, torso).rotation.z = Math.PI;
    mesh(roundedBox(4.2, 1.2, 4.8, 0.5), toon(C.white), 0, 9, 0.2, torso); // collar
    mesh(new THREE.CylinderGeometry(1.25, 1.4, 1.6, 14), toon(C.skinShade), 0, 9.9, 0, torso); // neck

    // Head
    const head = group(torso, 0, 13.2, 0.2);
    mesh(sphere(3.7, 32, 24), toon(C.skin), 0, 0, 0, head);
    const hair = mesh(new THREE.SphereGeometry(3.86, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), toon(C.hair), 0, 0.15, -0.15, head);
    hair.rotation.x = -0.28;
    mesh(sphere(1.6, 16, 12), toon(C.hair), 1.4, 2.7, 1.6, head).scale.set(1.5, 0.6, 1); // swoop
    mesh(sphere(0.85, 14, 10), toon(C.skin), -3.65, -0.2, 0, head); // ears
    mesh(sphere(0.85, 14, 10), toon(C.skin), 3.65, -0.2, 0, head);
    const eyes = [];
    for (const sx of [-1, 1]) {
      const eye = group(head, sx * 1.3, 0.35, 3.25);
      mesh(sphere(0.56, 16, 12), toon(0x15100c), 0, 0, 0, eye).scale.set(1, 1.15, 0.6);
      mesh(sphere(0.19, 8, 6), glow(0xffffff), 0.18, 0.24, 0.3, eye);
      eyes.push(eye);
      const brow = mesh(capsule(0.2, 0.9), toon(C.hair), sx * 1.35, 1.55, 3.15, head);
      brow.rotation.z = Math.PI / 2 + sx * 0.18;
      const cheek = mesh(sphere(0.65, 12, 8), new THREE.MeshBasicMaterial({ color: 0xff8a8a, transparent: true, opacity: 0.35 }), sx * 2.15, -0.95, 2.95, head);
      cheek.scale.set(1, 0.6, 0.4);
    }
    mesh(sphere(0.6, 14, 10), toon(C.skinShade), 0, -0.4, 3.6, head); // nose
    const smile = mesh(new THREE.TorusGeometry(1.15, 0.24, 8, 24, Math.PI), toon(0x5a2216), 0, -1.15, 3.2, head);
    smile.rotation.z = Math.PI;
    smile.rotation.x = 0.2;
    mesh(new THREE.CircleGeometry(1.05, 20, Math.PI, Math.PI), glow(0xffffff), 0, -1.2, 3.25, head).rotation.x = 0.2; // teeth

    // Right arm (screen left): hand tucked behind the head
    const armR = limb(torso, 1.05, 3.6, toon(C.shirt), -4.2, 8.2, 0);
    armR.rotation.set(-0.2, 0, -2.5);
    const foreR = limb(armR, 0.9, 3.4, toon(C.shirt), 0, -4.6, 0);
    foreR.rotation.set(0, 0, 2.55);
    mesh(sphere(1, 14, 10), toon(C.skin), 0, -4.4, 0, foreR);

    // Left arm: resting on the laptop, tapping
    const armL = limb(torso, 1.05, 3.6, toon(C.shirt), 4.2, 8, 0.4);
    armL.rotation.set(-0.9, 0, 0.25);
    const foreL = limb(armL, 0.9, 3.4, toon(C.shirt), 0, -4.6, 0);
    foreL.rotation.set(-1.15, 0, -0.35);
    const handL = mesh(sphere(1, 14, 10), toon(C.skin), 0, -4.4, 0, foreL);

    // Legs stretched out onto the ottoman
    const legs = [];
    for (const sx of [-1, 1]) {
      const thigh = limb(hips, 1.45, 6.2, toon(C.pants), sx * 1.9, 0, 0.8);
      thigh.rotation.x = -1.42;
      const shin = limb(thigh, 1.3, 5.8, toon(C.pants), 0, -7.6, 0);
      shin.rotation.x = 0.25;
      const foot = group(shin, 0, -7.4, 0);
      mesh(roundedBox(2.4, 1.7, 3.6, 0.8), toon(C.shoe), 0, 0, 1, foot);
      legs.push(foot);
    }

    // Laptop on the lap
    const laptop = group(hips, 0, 2.3, 5.2);
    laptop.rotation.x = -0.12;
    mesh(roundedBox(8, 0.55, 5.6, 0.25), toon(C.laptop), 0, 0, 0, laptop);
    const lid = group(laptop, 0, 0.25, -2.7);
    lid.rotation.x = -0.32;
    mesh(roundedBox(8, 5.6, 0.4, 0.25), toon(C.laptop), 0, 2.8, 0, lid);
    const screen = mesh(new THREE.PlaneGeometry(7, 4.6), glow(0x5aa2ff), 0, 2.8, 0.22, lid);
    for (let i = 0; i < 3; i++) mesh(new THREE.PlaneGeometry(i === 0 ? 4.4 : 5.6 - i, 0.42), glow(0xeaf4ff), -0.4 - i * 0.3, 3.9 - i * 0.95, 0.24, lid);
    glowSprite(0x3d8bff, 10, 0.55, lid, 0, 2.8, 1.2);

    root.scale.setScalar(S);
    return { root, head, torso, eyes, legs, handL, foreL, screen };
  }

  /* =========================================================
     Robot assistant
     ========================================================= */
  function buildRobot(kind) {
    const root = new THREE.Group();
    const body = group(root);
    const white = toon(C.white), blue = toon(C.robotBlue);

    // Hover jet + glow under the body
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
      const e = mesh(capsule(0.55, 0.7), glow(C.eye), sx * 1.45, 0.1, 3.45, head);
      eyes.push(e);
      mesh(new THREE.CylinderGeometry(1, 1, 0.8, 16), blue, sx * 4.3, 0, 0, head).rotation.z = Math.PI / 2;
    }
    const mouth = mesh(new THREE.TorusGeometry(0.75, 0.16, 6, 16, Math.PI), glow(C.eye), 0, -1.2, 3.45, head);
    mouth.rotation.z = Math.PI;
    mesh(new THREE.CylinderGeometry(0.18, 0.18, 2, 8), toon(0x9aa7c7), 0, 4.1, 0, head);
    const bulb = mesh(sphere(0.75, 14, 10), glow(0x7cf4ff), 0, 5.3, 0, head);
    const bulbGlow = glowSprite(0x7cf4ff, 4, 0.8, head, 0, 5.3, 0);

    // Arms hang from the shoulders (robot's left = +X)
    const armL = limb(body, 0.85, 2.8, white, 3.6, 1.4, 0);
    mesh(sphere(1.05, 14, 10), blue, 0, -3.8, 0, armL);
    const armR = limb(body, 0.85, 2.8, white, -3.6, 1.4, 0);
    mesh(sphere(1.05, 14, 10), blue, 0, -3.8, 0, armR);

    const prop = group(body, 0, -1.2, 4.6);
    let screenMat = null;
    const bars = [];
    if (kind === "email") {
      // Mini laptop with an envelope on screen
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
      // Clipboard with a summary and a green tick
      prop.position.set(1.4, -0.2, 4);
      prop.rotation.set(-0.15, -0.2, -0.12);
      mesh(roundedBox(5, 6.4, 0.4, 0.4), toon(C.board), 0, 0, 0, prop);
      mesh(new THREE.PlaneGeometry(4.2, 5.4), glow(C.paper), 0, -0.25, 0.22, prop);
      mesh(roundedBox(2, 0.8, 0.6, 0.3), toon(0x8a96b8), 0, 3, 0.2, prop);
      for (let i = 0; i < 3; i++) mesh(new THREE.PlaneGeometry(2.4, 0.34), glow(0xb8c6e2), 0.5, 1.4 - i * 1.2, 0.24, prop);
      for (let i = 0; i < 3; i++) mesh(new THREE.CircleGeometry(0.36, 12), glow(C.ok), -1.4, 1.4 - i * 1.2, 0.25, prop);
    } else {
      // Presentation board with growing bars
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

    return { root, body, head, eyes, mouth, armL, armR, prop, jet, bulb, bulbGlow, heart, screenMat, bars, kind };
  }

  /* =========================================================
     Floating icons that orbit the scene
     ========================================================= */
  function buildIcon(type) {
    const g = new THREE.Group();
    if (type === "mail") {
      mesh(roundedBox(6, 4, 0.8, 0.5), toon(0xffffff), 0, 0, 0, g);
      const v = mesh(new THREE.CircleGeometry(2.4, 3), toon(0x3d8bff), 0, 0.6, 0.45, g);
      v.rotation.z = -Math.PI / 2; v.scale.set(0.75, 1.25, 1);
    } else if (type === "calendar") {
      mesh(roundedBox(5, 5, 0.8, 0.6), toon(0xffffff), 0, 0, 0, g);
      mesh(roundedBox(5, 1.5, 0.9, 0.5), toon(C.red), 0, 1.8, 0.05, g);
      for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) mesh(new THREE.PlaneGeometry(0.9, 0.7), glow(r === 1 && c === 1 ? 0x3d8bff : 0xc9d6ef), -1.3 + c * 1.3, 0.1 - r * 1.2, 0.45, g);
    } else if (type === "doc") {
      mesh(roundedBox(4.2, 5.4, 0.6, 0.4), toon(0xffffff), 0, 0, 0, g);
      for (let i = 0; i < 4; i++) mesh(new THREE.PlaneGeometry(i === 3 ? 1.8 : 2.8, 0.34), glow(i === 0 ? 0x3d8bff : 0xc0cde6), i === 3 ? -0.5 : 0, 1.6 - i * 1, 0.32, g);
    } else if (type === "slide") {
      mesh(roundedBox(6.4, 4.2, 0.6, 0.4), toon(0xffffff), 0, 0, 0, g);
      mesh(new THREE.PlaneGeometry(2.4, 2.4), glow(0x7cc4ff), -1.4, -0.1, 0.32, g);
      mesh(new THREE.PlaneGeometry(2, 0.4), glow(0x2f6bff), 1.5, 0.8, 0.32, g);
      mesh(new THREE.PlaneGeometry(2, 0.4), glow(0xc0cde6), 1.5, -0.1, 0.32, g);
    } else {
      // check badge coin
      mesh(new THREE.CylinderGeometry(2, 2, 0.7, 24), toon(C.ok), 0, 0, 0, g).rotation.x = Math.PI / 2;
      const a = mesh(capsule(0.32, 0.9), glow(0xffffff), -0.55, -0.1, 0.4, g); a.rotation.z = 0.8;
      const b = mesh(capsule(0.32, 1.9), glow(0xffffff), 0.45, 0.35, 0.4, g); b.rotation.z = -0.6;
    }
    return g;
  }

  /* ---------- Assemble ---------- */
  const pro = buildProfessional();
  scene.add(pro.root);
  const robots = [buildRobot("email"), buildRobot("meeting"), buildRobot("chart")];
  robots.forEach((r) => scene.add(r.root));
  const icons = ["mail", "calendar", "doc", "slide", "check", "check"].map((t, i) => {
    const g = buildIcon(t);
    scene.add(g);
    return { g, phase: (i / 6) * Math.PI * 2, spin: 0.6 + (i % 3) * 0.25 };
  });

  // Where things sit, as % of the hero visual (x from left, y from top),
  // plus a size factor. Chosen to fall in the gaps between the cards.
  const isNarrow = () => hv.clientWidth < 420;
  const anchors = {
    // Sits on top of the AI Assistant window, between the Email and Meeting cards,
    // so every line of the chat stays readable at every width.
    pro: { x: 47, y: 19.6, s: 1.0, ry: 0.78 },
    robots: [
      { x: 8, y: 47, s: 1.15, ry: 0.35, bx: 9, by: 28 },    // email robot, left gap under the email card
      { x: 92, y: 49, s: 1.15, ry: -0.35, bx: 91, by: 30 }, // meeting robot, right gap under the meeting card
      { x: 16, y: 95, s: 1.1, ry: 0.25, bx: 16, by: 108 },  // chart robot, under the report card
    ],
    // Icons circle the outside of the visual, so they never pass over the chat text
    orbit: { x: 50, y: 49, rx: 53, ry: 50, rz: 6 },
  };
  const badgeEls = Array.prototype.slice.call(layer.querySelectorAll(".hv3d-badge"));

  /* ---------- Layout: map hv percentages to world space ---------- */
  let viewW = 100, viewH = 100, cx0 = 0, cy0 = 0, hvRect = null, cRect = null;
  function toWorld(xPct, yPct, out = new THREE.Vector3()) {
    // hv % -> canvas px -> world (z = 0 plane), 1 unit = 1% of hv width
    const px = (hvRect.width * xPct) / 100 + (hvRect.left - cRect.left);
    const py = (hvRect.height * yPct) / 100 + (hvRect.top - cRect.top);
    const u = hvRect.width / 100;
    return out.set(px / u - cx0, cy0 - py / u, 0);
  }
  function layout() {
    hvRect = hv.getBoundingClientRect();
    cRect = canvas.getBoundingClientRect();
    if (!hvRect.width || !cRect.width) return;
    const w = Math.round(cRect.width), h = Math.round(cRect.height);
    renderer.setSize(w, h, false);
    const u = hvRect.width / 100;
    viewW = cRect.width / u; viewH = cRect.height / u;
    cx0 = viewW / 2; cy0 = viewH / 2;
    camera.aspect = w / h;
    camera.position.set(0, 0, viewH / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    camera.near = camera.position.z * 0.3; camera.far = camera.position.z * 3;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();

    const narrow = isNarrow();
    toWorld(anchors.pro.x, anchors.pro.y, pro.root.position);
    pro.base = pro.root.position.clone();
    pro.root.rotation.y = anchors.pro.ry;
    pro.size = anchors.pro.s * (narrow ? 1.05 : 1);
    robots.forEach((r, i) => {
      const a = anchors.robots[i];
      toWorld(a.x, a.y, r.root.position);
      r.base = r.root.position.clone();
      r.size = a.s * (narrow ? 1.05 : 1);
      r.ry = a.ry;
    });
    // Badges float just above each robot's head (DOM, so the text stays crisp)
    badgeEls.forEach((el, i) => {
      const a = anchors.robots[i];
      el.style.left = ((hvRect.left - cRect.left + (hvRect.width * a.bx) / 100) / cRect.width) * 100 + "%";
      el.style.top = ((hvRect.top - cRect.top + (hvRect.height * a.by) / 100) / cRect.height) * 100 + "%";
    });
    measureButton();
  }

  // The REGISTER button, in world space, so robots can point at it.
  const cta = document.querySelector(".hero-cta .btn");
  const ctaWorld = new THREE.Vector3(-200, 0, 0);
  function measureButton() {
    if (!cta || !hvRect) return;
    const b = cta.getBoundingClientRect();
    const h = hv.getBoundingClientRect(); // fresh: the page may have scrolled
    const xPct = ((b.left + b.width / 2 - h.left) / h.width) * 100;
    const yPct = ((b.top + b.height / 2 - h.top) / h.height) * 100;
    toWorld(xPct, yPct, ctaWorld);
  }

  /* ---------- Animation ---------- */
  const tmp = new THREE.Vector3();
  const easeOutBack = (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const smooth = (a, b, x) => { const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const damp = (cur, target, k, dt) => cur + (target - cur) * (1 - Math.exp(-k * dt));

  const CYCLE = 10; // seconds per robot attention cycle
  robots.forEach((r, i) => { r.offset = i * 3.3; r.look = 0; r.point = 0; r.wave = 0; });

  function intro(t, delay) { return t < delay ? 0 : t > delay + 0.9 ? 1 : easeOutBack((t - delay) / 0.9); }

  function update(t, dt) {
    /* Professional: breathing, a little foot wiggle, looks at the visitor now and then */
    const ps = Math.max(0.001, intro(t, 0.05)) * pro.size;
    pro.root.scale.setScalar(ps);
    pro.root.position.copy(pro.base);
    pro.torso.rotation.x = -0.38 + Math.sin(t * 1.6) * 0.02;
    const lookPhase = (t % 8) / 8;
    const lookAtViewer = smooth(0.55, 0.62, lookPhase) * (1 - smooth(0.88, 0.95, lookPhase));
    pro.head.rotation.y = THREE.MathUtils.lerp(0.15, -0.62, lookAtViewer) + Math.sin(t * 0.7) * 0.04;
    pro.head.rotation.z = Math.sin(t * 1.1) * 0.05;
    pro.head.rotation.x = 0.12 + Math.sin(t * 1.6) * 0.03;
    pro.legs.forEach((f, i) => { f.rotation.x = Math.sin(t * 3 + i * 1.7) * 0.18; });
    pro.foreL.rotation.x = -1.15 + Math.max(0, Math.sin(t * 9)) * 0.08;
    const blinkP = (t + 0.4) % 4.2;
    const blink = blinkP < 0.12 ? 0.15 : 1;
    pro.eyes.forEach((e) => { e.scale.y = blink; });
    pro.screen.material.color.setHSL(0.6, 0.9, 0.62 + Math.sin(t * 2) * 0.04);

    /* Robots: work, then turn to the visitor, wave, and point at REGISTER */
    robots.forEach((r, i) => {
      const s = Math.max(0.001, intro(t, 0.25 + i * 0.15)) * r.size;
      r.root.scale.setScalar(s);
      r.root.position.copy(r.base);
      r.root.position.y += Math.sin(t * 2 + i * 2.1) * 1.1;
      r.root.position.x += Math.sin(t * 0.9 + i) * 0.5;

      const ph = ((t + r.offset) % CYCLE) / CYCLE; // 0..1
      const attention = smooth(0.62, 0.68, ph) * (1 - smooth(0.94, 0.99, ph));
      const waving = smooth(0.66, 0.7, ph) * (1 - smooth(0.78, 0.81, ph));
      const pointing = smooth(0.79, 0.83, ph) * (1 - smooth(0.94, 0.98, ph));
      r.look = damp(r.look, attention, 10, dt);

      r.body.rotation.y = THREE.MathUtils.lerp(r.ry, 0, r.look);
      r.body.rotation.z = Math.sin(t * 2 + i) * 0.04;
      r.head.rotation.y = Math.sin(t * 1.3 + i) * 0.15 * (1 - r.look);
      r.head.rotation.x = THREE.MathUtils.lerp(r.kind === "email" ? 0.18 : 0.05, -0.05, r.look);
      r.head.rotation.z = Math.sin(t * 1.7 + i * 2) * 0.05;

      // Which side is the button on (for this robot)?
      tmp.copy(ctaWorld).sub(r.root.position);
      const towardLeft = tmp.x < 0;
      const pointArm = towardLeft ? r.armR : r.armL;
      const otherArm = towardLeft ? r.armL : r.armR;
      // Rotation that makes a down-hanging arm aim along (dx, dy)
      const len = Math.hypot(tmp.x, tmp.y) || 1;
      const aim = Math.atan2(tmp.x / len, -tmp.y / len);

      // Working poses per robot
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
        r.bars.forEach((b, k) => {
          const grow = 0.35 + 0.65 * smooth(0, 1, ((t * 0.5 + k * 0.15) % 2.2) / 1.2);
          b.scale.y = (1.2 + k * 0.7) * grow;
        });
      }
      const waveZ = Math.sin(t * 14) * 0.35;
      const pz = towardLeft ? -1 : 1;
      const armTarget = (arm, work) => {
        let x = work.x, z = work.z;
        if (arm === pointArm) {
          // wave: arm up beside the head; point: aim at the button
          const waveRot = pz * (2.6 + waveZ);
          x = THREE.MathUtils.lerp(x, 0, Math.max(waving, pointing));
          z = THREE.MathUtils.lerp(z, waveRot, waving);
          z = THREE.MathUtils.lerp(z, aim, pointing);
        } else {
          x = THREE.MathUtils.lerp(x, 0, r.look);
          z = THREE.MathUtils.lerp(z, -pz * 0.3, r.look);
        }
        arm.rotation.x = damp(arm.rotation.x, x, 14, dt);
        arm.rotation.z = damp(arm.rotation.z, z, 14, dt);
      };
      armTarget(r.armL, workL);
      armTarget(r.armR, workR);
      r.prop.visible = r.look < 0.5 || r.kind !== "chart";
      r.prop.scale.setScalar(THREE.MathUtils.lerp(1, 0.75, r.look));

      const eb = (t * 1.0 + i * 1.3) % 3.6 < 0.12 ? 0.2 : 1;
      r.eyes.forEach((e) => { e.scale.y = eb * (1 + r.look * 0.25); });
      r.mouth.scale.set(1 + r.look * 0.4, 1 + r.look * 0.4, 1);
      const pulse = 0.65 + Math.sin(t * 4 + i) * 0.25;
      r.bulbGlow.material.opacity = pulse;
      r.jet.material.opacity = 0.55 + Math.random() * 0.35;
      r.jet.scale.setScalar(6 + Math.sin(t * 20 + i) * 0.8);
      r.heart.scale.setScalar(1 + Math.sin(t * 5 + i) * 0.15);
    });

    /* Badges: "Email done ✓" etc pop in one after another */
    if (!reduced) {
      const bp = (t % 9) / 9;
      badgeEls.forEach((el, i) => {
        const on = bp > 0.08 + i * 0.12 && bp < 0.55 + i * 0.12;
        if (el._on !== on) { el._on = on; el.classList.toggle("on", on); }
      });
    }

    /* Icons orbit around the whole visual */
    const o = anchors.orbit;
    toWorld(o.x, o.y, tmp);
    icons.forEach((ic, k) => {
      const a = t * 0.32 + ic.phase;
      const s = Math.max(0.001, intro(t, 0.5 + k * 0.08)) * 0.9;
      ic.g.position.set(tmp.x + Math.cos(a) * o.rx, tmp.y + Math.sin(a) * o.ry + Math.sin(t * 1.5 + k) * 1.2, 8 + Math.sin(a * 2) * o.rz);
      ic.g.rotation.y = Math.sin(t * ic.spin + k) * 0.5;
      ic.g.rotation.z = Math.sin(t * 0.8 + k) * 0.12;
      ic.g.scale.setScalar(s);
    });
  }

  /* ---------- Loop, visibility, FPS ---------- */
  let running = false, visible = true, raf = 0, last = 0, t0 = performance.now();
  const fps = { frames: 0, since: performance.now(), samples: [] };
  window.__wpFps = { avg: 0, min: 0, last: 0, samples: fps.samples };
  const fpsEl = /[?&]fps=1/.test(location.search) ? Object.assign(document.createElement("div"), { className: "hv3d-fps" }) : null;
  if (fpsEl) document.body.appendChild(fpsEl);

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    update((now - t0) / 1000, dt);
    renderer.render(scene, camera);
    fps.frames++;
    if (now - fps.since >= 1000) {
      const f = Math.round((fps.frames * 1000) / (now - fps.since));
      fps.samples.push(f);
      if (fps.samples.length > 30) fps.samples.shift();
      const s = fps.samples.slice(1); // first second includes shader warm-up
      window.__wpFps.last = f;
      window.__wpFps.avg = s.length ? Math.round(s.reduce((a, b) => a + b, 0) / s.length) : f;
      window.__wpFps.min = s.length ? Math.min.apply(null, s) : f;
      if (fpsEl) fpsEl.textContent = f + " fps";
      fps.frames = 0; fps.since = now;
    }
  }
  function play() {
    if (running || reduced) return;
    running = true; last = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function pause() {
    running = false;
    cancelAnimationFrame(raf);
    fps.frames = 0; fps.since = performance.now();
  }
  const sync = () => (visible && !document.hidden ? play() : pause());

  layout();
  if (window.ResizeObserver) new ResizeObserver(() => { layout(); if (!running) renderStill(); }).observe(hv);
  window.addEventListener("resize", layout, { passive: true });
  window.addEventListener("scroll", measureButton, { passive: true });

  function renderStill() { update(reduced ? 6.4 : (performance.now() - t0) / 1000, 0.016); renderer.render(scene, camera); }

  // Compile shaders and draw a frame right away: no blank canvas.
  renderer.compile(scene, camera);
  renderStill();
  layer.classList.add("ready");
  window.__wpFirstFrame = Math.round(performance.now());
  if (reduced) badgeEls.forEach((el) => el.classList.add("on"));

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((e) => { visible = e[0].isIntersecting; sync(); }, { rootMargin: "80px" }).observe(layer);
  }
  document.addEventListener("visibilitychange", sync);
  sync();
}
