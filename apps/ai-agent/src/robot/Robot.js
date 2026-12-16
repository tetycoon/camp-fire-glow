// The character, built from code so there is no model file to download.
import * as THREE from 'three';
import { Face } from './face.js';

const HEAD = new THREE.Vector3(1.1, 1, 1.02);
const GLOSS = 0.3;
const VISOR_X = 0.96, VISOR_Y = 0.86; // half-angles, radians

// Maps a flat face coordinate (angles from straight ahead) onto the head.
function onHead(ax, ay, lift = 0) {
  const a = Math.hypot(ax, ay), s = a ? Math.sin(a) / a : 1;
  const d = new THREE.Vector3(ax * s, ay * s, Math.cos(a));
  return d.clone().multiply(HEAD).addScaledVector(d, lift);
}

// Slightly squared ellipse: softer than a rectangle, less generic than a circle.
function outline(phi) {
  const n = 2.35, c = Math.cos(phi), s = Math.sin(phi);
  const r = 1 / (Math.abs(c) ** n + Math.abs(s) ** n) ** (1 / n);
  return [r * c, r * s];
}

function visorGeometry() {
  const rings = 24, segs = 72, pos = [], normal = [], uv = [], idx = [];
  for (let i = 0; i <= rings; i++) {
    const r = i / rings;
    const lift = 0.018 - 0.05 * Math.max(0, (r - 0.88) / 0.12) ** 2;
    for (let j = 0; j <= segs; j++) {
      const [x, y] = outline((j / segs) * Math.PI * 2);
      const p = onHead(r * x * VISOR_X, r * y * VISOR_Y, lift);
      pos.push(...p);
      normal.push(...p.divide(HEAD).divide(HEAD).normalize()); // exact, so reflections stay smooth
      uv.push(0.5 + (r * x * VISOR_X) / 2, 0.5 + (r * y * VISOR_Y) / 2);
    }
  }
  const w = segs + 1;
  for (let i = 0; i < rings; i++) for (let j = 0; j < segs; j++) {
    const a = i * w + j, b = a + w;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  g.setIndex(idx);
  return g;
}

const lathe = (pts, segs = 56) =>
  new THREE.LatheGeometry(new THREE.SplineCurve(pts.map((p) => new THREE.Vector2(...p))).getPoints(48), segs);

const damp = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));

// Named attitudes, in radians. armR/armL: 0 hangs down, 1.5 is level.
// reach: how far the arms stretch. level: upright, no swaying or looking around.
export const POSES = {
  idle:  { yaw: 0.2,   pitch: 0.02,  roll: -0.1,  armR: 1.5,  armL: 0.3,  eyes: 'happy' },
  read:  { yaw: -0.3,  pitch: 0.16,  roll: 0.06,  armR: 0.5,  armL: 0.5,  eyes: 'scan' },
  draft: { yaw: -0.1,  pitch: 0.14,  roll: -0.05, armR: 1.0,  armL: 1.0,  eyes: 'scan', type: true },
  wait:  { yaw: -0.22, pitch: 0.02,  roll: -0.14, armR: 0.35, armL: 1.55, eyes: 'wide' },
  done:  { yaw: 0.12,  pitch: -0.04, roll: -0.12, armR: 2.3,  armL: 0.6,  eyes: 'happy', wave: true },
  calm:  { yaw: 0,     pitch: 0.06,  roll: 0,     armR: 0.25, armL: 0.25, eyes: 'soft' },
  glide: { yaw: 0,     pitch: 0,     roll: 0,     armR: 0.35, armL: 0.35, eyes: 'happy', level: true },
  point: { yaw: 0,     pitch: 0.12,  roll: 0,     armR: 0.85, armL: 0.85, eyes: 'happy', level: true, reach: 0.55 },
};

export class Robot {
  constructor() {
    this.root = new THREE.Group();
    this.face = new Face();
    this.pose = { ...POSES.idle, reach: 0 };
    this.target = POSES.idle;
    this.look = { x: 0, y: 0 };
    this.hop = 0; this.waveUntil = 0; this.free = 1; this.t = 0;

    const shell = new THREE.MeshPhysicalMaterial({ color: 0xc3d0dd, roughness: 0.56, clearcoat: 0.14, clearcoatRoughness: 0.45 });
    const trim = new THREE.MeshStandardMaterial({ color: 0x8fb4d6, roughness: 0.6 });
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0x040b18, roughness: 0.5, clearcoat: GLOSS, clearcoatRoughness: 0.26, envMapIntensity: 0.3,
      emissive: 0xffffff, emissiveMap: this.face.texture, emissiveIntensity: 1.5,
    });
    const add = (parent, geo, mat, place) => {
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = true; m.receiveShadow = mat !== glass;
      place?.(m); parent.add(m);
      return m;
    };

    // Body
    this.body = new THREE.Group(); this.root.add(this.body);
    add(this.body, lathe([[0, 0.14], [0.3, 0.15], [0.43, 0.28], [0.465, 0.5], [0.45, 0.76], [0.37, 0.98], [0.2, 1.08], [0, 1.1]]), shell, (m) => { m.scale.z = 0.84; });
    for (const s of [-1, 1]) add(this.root, new THREE.CapsuleGeometry(0.165, 0.12, 10, 28), shell, (m) => m.position.set(s * 0.2, 0.2, 0));

    // Arms: paddles hinged at the shoulder
    this.arms = [-1, 1].map((s) => {
      const hinge = new THREE.Group(); hinge.position.set(s * 0.4, 0.84, 0.06); this.body.add(hinge);
      const paddle = lathe([[0, -0.74], [0.1, -0.71], [0.16, -0.58], [0.165, -0.38], [0.12, -0.14], [0.07, 0.02], [0, 0.05]], 32);
      add(hinge, paddle, shell, (m) => { m.scale.z = 0.62; });
      return hinge;
    });

    // Head
    this.skull = new THREE.Group(); this.skull.position.y = 1.9; this.body.add(this.skull);
    add(this.skull, new THREE.SphereGeometry(1, 72, 56), shell, (m) => m.scale.copy(HEAD));
    add(this.skull, visorGeometry(), glass);
    const rim = Array.from({ length: 72 }, (_, i) => {
      const [x, y] = outline((i / 72) * Math.PI * 2);
      return onHead(x * VISOR_X * 1.015, y * VISOR_Y * 1.015, -0.006);
    });
    add(this.skull, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rim, true), 144, 0.032, 12, true), shell);
    const ear = lathe([[0, 0.17], [0.2, 0.165], [0.3, 0.12], [0.34, 0.02], [0.34, -0.12], [0.3, -0.2]]);
    for (const s of [-1, 1]) {
      add(this.skull, ear, shell, (m) => { m.position.set(s * 1.09, -0.04, 0); m.rotation.z = (-s * Math.PI) / 2; });
      add(this.skull, new THREE.TorusGeometry(0.335, 0.018, 10, 48), trim, (m) => { m.position.set(s * 1.06, -0.04, 0); m.rotation.y = Math.PI / 2; });
    }
  }

  setPose(name, eyes) {
    this.target = POSES[name];
    this.face.set(eyes ?? this.target.eyes);
    if (this.target.level) this.waveUntil = 0;
    if (this.target.wave) { this.waveUntil = this.t + 1.9; this.hop = 1; }
  }

  poke() { this.hop = 1; }

  update(t, dt) {
    this.t = t;
    const p = this.pose, q = this.target, L = this.look;
    for (const k of ['yaw', 'pitch', 'roll', 'armR', 'armL']) p[k] = damp(p[k], q[k], 4.5, dt);
    p.reach = damp(p.reach, q.reach ?? 0, 4.5, dt);
    const f = (this.free = damp(this.free, q.level ? 0 : 1, 4.5, dt));
    this.skull.rotation.set(
      p.pitch + (L.y * 0.2 + Math.sin(t * 1.1) * 0.018) * f,
      p.yaw + L.x * 0.42 * f,
      p.roll + (Math.sin(t * 0.8) * 0.015 - L.x * 0.05) * f,
    );
    this.hop = Math.max(0, this.hop - dt * 1.7);
    const h = Math.sin((1 - this.hop) * Math.PI);
    this.root.position.y = h * 0.28;
    this.body.scale.y = 1 + Math.sin(t * 1.7) * 0.008 - h * 0.02;
    this.body.rotation.y = p.yaw * 0.35 + L.x * 0.1 * f;
    this.body.rotation.z = Math.sin(t * 0.8) * 0.008 * f;
    const wave = t < this.waveUntil ? Math.sin(t * 13) * 0.3 : 0;
    const tap = q.type ? Math.sin(t * 15) * 0.13 : 0, reach = q.type ? -0.5 : 0;
    this.arms[1].rotation.set(reach, 0, p.armR + wave + tap + Math.sin(t * 1.3) * 0.03 * f);
    for (const arm of this.arms) arm.scale.y = 1 + p.reach;
    this.arms[0].rotation.set(reach, 0, -p.armL + tap - Math.sin(t * 1.3 + 1) * 0.03 * f);
    this.face.update(t, dt, { x: L.x * f, y: L.y * f });
  }
}
