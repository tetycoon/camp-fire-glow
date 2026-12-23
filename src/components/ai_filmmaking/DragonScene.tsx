import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor, useGLTF } from '@react-three/drei';
import { Bloom, DepthOfField, EffectComposer, GodRays, Noise, ToneMapping, Vignette } from '@react-three/postprocessing';
import { BlendFunction, KernelSize, ToneMappingMode } from 'postprocessing';
import type { DepthOfFieldEffect, EffectComposer as EffectComposerImpl } from 'postprocessing';
import * as THREE from 'three';
import {
  CloudSea,
  Embers,
  FOG_COLOR,
  FloatingRocks,
  MOON_DIR,
  CloudVeil,
  Moon,
  Mountains,
  Stars,
  StormSky,
  type EmberUniforms,
  type MoonHandle,
  type SkyHandle,
} from './sceneEnvironment';

/*
 * Real-time 3D hero scene.
 * "Shadow Dragon" by vinish.dev (https://vinish.dev/free-3d-models/), CC BY 4.0.
 *
 * Everything runs on one seamless 20 s loop (u = 0…1):
 *   u 0.00  front 3/4, close push-in with handheld shake, glowing eyes
 *   u 0.20  camera drops under the dragon as it banks over the lens (underside)
 *   u 0.25  left profile, full length
 *   u 0.52  high back view: spine plates and tail
 *   u 0.75  right profile
 *   u 0.90  swinging back round to the front for the next push-in
 * The camera completes one full 360° orbit per loop, the Fly clip loops exactly
 * 16 times, so nothing ever jumps.
 */

export const DRAGON_MODEL_URL = '/models/dragon.glb';
const LOOP = 20;
const FLAPS_PER_LOOP = 16;
const TAU = Math.PI * 2;
const START_U = 0.86; // open on the 3/4 front swing into the close pass

export type SceneTier = { mobile: boolean; low: boolean };

// Dev-only review hooks (compiled out of production builds):
//   ?dragonU=0.25    pins the loop position, to check any shot of the choreography
//   ?dragonProfile   true per-frame cost on window.__dragonFrameMs
const DEV_PARAMS = import.meta.env.DEV && typeof location !== 'undefined' ? new URLSearchParams(location.search) : null;
const DEBUG_U = DEV_PARAMS?.has('dragonU') ? parseFloat(DEV_PARAMS.get('dragonU') ?? '') : NaN;
const DEBUG_PROFILE = !!DEV_PARAMS?.has('dragonProfile');
const DEBUG_START = DEV_PARAMS?.has('dragonStart') ? parseFloat(DEV_PARAMS.get('dragonStart') ?? '') : NaN; // live loop from a chosen u

/** Dev-only: true per-frame cost (CPU + GPU, synced with gl.finish) on window.__dragonFrameMs */
function FrameProfiler() {
  const start = useRef(0);
  const samples = useRef<number[]>([]);
  useFrame(() => {
    start.current = performance.now();
  }, -100);
  useFrame(({ gl }) => {
    gl.getContext().finish();
    const s = samples.current;
    s.push(performance.now() - start.current);
    if (s.length > 300) s.shift();
    const sorted = [...s].sort((a, b) => a - b);
    (window as unknown as { __dragonFrameMs: object }).__dragonFrameMs = {
      avg: +(s.reduce((a, b) => a + b, 0) / s.length).toFixed(2),
      p95: +sorted[Math.floor(sorted.length * 0.95)].toFixed(2),
      median: +sorted[Math.floor(sorted.length * 0.5)].toFixed(2),
      programs: gl.info.programs?.length,
      n: s.length,
    };
  }, 100);
  return null;
}

/** periodic gaussian bump on the 0…1 loop */
function bump(u: number, center: number, width: number) {
  const d = ((((u - center) % 1) + 1.5) % 1) - 0.5;
  return Math.exp(-(d * d) / (2 * width * width));
}

type Shared = {
  center: THREE.Vector3; // dragon body centre in world space (camera target, DOF focus)
  forward: THREE.Vector3;
};

// ---------------------------------------------------------------------------
// The dragon + director (camera, lights, procedural secondary motion)
// ---------------------------------------------------------------------------

const BONE_NAMES = [
  'Neck1', 'Neck2', 'Neck3', 'Neck4', 'Head', 'Jaw', 'Chest',
  'Tail1', 'Tail2', 'Tail3', 'Tail4', 'Tail5', 'Tail6', 'Tail7',
  'Fore_Thigh_L', 'Fore_Shin_L', 'Fore_Ankle_L', 'Fore_Foot_L',
  'Fore_Thigh_R', 'Fore_Shin_R', 'Fore_Ankle_R', 'Fore_Foot_R',
  'Hind_Thigh_L', 'Hind_Shin_L', 'Hind_Ankle_L', 'Hind_Foot_L',
  'Hind_Thigh_R', 'Hind_Shin_R', 'Hind_Ankle_R', 'Hind_Foot_R',
  'Wing_Arm_L', 'Wing_Fore_L', 'Wing_Hand_L',
  'Wing_Arm_R', 'Wing_Fore_R', 'Wing_Hand_R',
] as const;
type BoneName = (typeof BONE_NAMES)[number];

/*
 * Leg tuck targets, as directions in the dragon's own space (+Z forward, +Y up, +X = its
 * left). Each segment is aimed at its target on top of the Fly clip, so the result does
 * not depend on the rig's local bone axes. Front legs fold back under the chest, hind
 * legs stream back along the tail.
 */
const LEG_CHAINS: { bones: [BoneName, BoneName][]; dirs: [number, number, number][]; side: 1 | -1; phase: number }[] = [
  { side: 1, phase: 0.0, bones: [['Fore_Thigh_L', 'Fore_Shin_L'], ['Fore_Shin_L', 'Fore_Ankle_L'], ['Fore_Ankle_L', 'Fore_Foot_L']], dirs: [[0.16, -0.42, -0.89], [0.06, 0.62, -0.78], [0, 0.3, -0.95]] },
  { side: -1, phase: 0.08, bones: [['Fore_Thigh_R', 'Fore_Shin_R'], ['Fore_Shin_R', 'Fore_Ankle_R'], ['Fore_Ankle_R', 'Fore_Foot_R']], dirs: [[-0.16, -0.42, -0.89], [-0.06, 0.62, -0.78], [0, 0.3, -0.95]] },
  { side: 1, phase: 0.2, bones: [['Hind_Thigh_L', 'Hind_Shin_L'], ['Hind_Shin_L', 'Hind_Ankle_L'], ['Hind_Ankle_L', 'Hind_Foot_L']], dirs: [[0.2, -0.38, -0.9], [0.1, -0.12, -0.99], [0.04, -0.05, -1]] },
  { side: -1, phase: 0.28, bones: [['Hind_Thigh_R', 'Hind_Shin_R'], ['Hind_Shin_R', 'Hind_Ankle_R'], ['Hind_Ankle_R', 'Hind_Foot_R']], dirs: [[-0.2, -0.38, -0.9], [-0.1, -0.12, -0.99], [-0.04, -0.05, -1]] },
];
// wings swept back into a stoop for the dive
const WING_CHAINS: { bones: [BoneName, BoneName][]; dirs: [number, number, number][] }[] = [
  { bones: [['Wing_Arm_L', 'Wing_Fore_L'], ['Wing_Fore_L', 'Wing_Hand_L']], dirs: [[0.62, 0.28, -0.73], [0.3, 0.05, -0.95]] },
  { bones: [['Wing_Arm_R', 'Wing_Fore_R'], ['Wing_Fore_R', 'Wing_Hand_R']], dirs: [[-0.62, 0.28, -0.73], [-0.3, 0.05, -0.95]] },
];

// loop positions of the set pieces
const DIVE_U = 0.975; // dive at the camera as it swings round to the front
const CLIMB_U = 0.07; // then climb away with powerful beats
const ROAR_U = 0.02; // one short roar in the front close-up

// Head, neck and jaw belong to the Fly clip: in this rig every one of them rests at identity
// (local X = side-to-side hinge, Y = up, Z = forward) and the clip pitches them only about X.
// The only procedural layers on top are these, hard-clamped:
const HEAD_YAW_MAX = THREE.MathUtils.degToRad(15); // look into the turn
const HEAD_PITCH_MAX = THREE.MathUtils.degToRad(10); // head down into the dive, up on the climb
const JAW_ROAR_MAX = THREE.MathUtils.degToRad(12); // mouth opening at the roar, eased
const AXIS_X = new THREE.Vector3(1, 0, 0);
const AXIS_Y = new THREE.Vector3(0, 1, 0);

function DragonDirector({
  tier,
  shared,
  embers,
  sky,
  dof,
  moon,
  onReady,
  onModelReady,
}: {
  onModelReady: () => void;
  tier: SceneTier;
  shared: Shared;
  embers: React.RefObject<EmberUniforms>;
  sky: React.RefObject<SkyHandle>;
  dof: React.RefObject<DepthOfFieldEffect>;
  moon: MoonHandle | null;
  onReady: () => void;
}) {
  const { scene, animations } = useGLTF(DRAGON_MODEL_URL, false, true);
  const { camera, size } = useThree();
  const group = useRef<THREE.Group>(null);
  const fireLight = useRef<THREE.PointLight>(null);
  const rimLight = useRef<THREE.DirectionalLight>(null);
  const moonLight = useRef<THREE.DirectionalLight>(null);
  const fillLight = useRef<THREE.DirectionalLight>(null);

  // --- model prep: PBR materials, bones, pivot ---------------------------------------------
  const rig = useMemo(() => {
    const bones = {} as Record<BoneName, THREE.Bone | undefined>;
    let chestGlow: THREE.MeshStandardMaterial | null = null;
    let membrane: THREE.MeshPhysicalMaterial | null = null;
    scene.traverse((o) => {
      if ((o as THREE.Bone).isBone && (BONE_NAMES as readonly string[]).includes(o.name)) bones[o.name as BoneName] = o as THREE.Bone;
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.frustumCulled = false; // skinned bounds don't follow the flight pose
      const src = mesh.material as THREE.MeshStandardMaterial;
      if (src.name === 'Membrane_Torn') {
        // thin skin: sheen on the surface, warm light bleeding through (driven per frame)
        const m = new THREE.MeshPhysicalMaterial({
          name: src.name,
          map: src.map,
          normalMap: src.normalMap,
          color: src.color.clone().multiplyScalar(0.62),
          roughness: 0.78,
          metalness: 0,
          side: THREE.DoubleSide,
          sheen: 0.3,
          sheenRoughness: 0.45,
          sheenColor: new THREE.Color('#6f86b8'),
          emissive: new THREE.Color('#8a2e14'),
          emissiveMap: src.map,
          emissiveIntensity: 0.12,
        });
        mesh.material = m;
        membrane = m;
        src.dispose();
        return;
      }
      if ((src as unknown as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial) {
        // clear-coat on claws/eyes costs two heavy shader programs for tiny parts
        const standard = new THREE.MeshStandardMaterial();
        standard.copy(src);
        standard.roughness = Math.max(0.2, src.roughness * 0.8);
        mesh.material = standard;
        src.dispose();
      }
      const mat = mesh.material as THREE.MeshStandardMaterial;
      switch (mat.name) {
        case 'Scales':
          // roughness varies with the scale pattern instead of one flat value
          mat.roughnessMap = mat.map;
          mat.roughness = 0.95;
          mat.normalScale.set(1.35, 1.35);
          break;
        case 'Plates':
        case 'Horn_Black':
          mat.normalScale.set(1.25, 1.25);
          break;
        case 'Eye_Violet':
          mat.emissive = new THREE.Color('#ffb24a');
          mat.emissiveIntensity = 4.5;
          break;
        case 'Glow_Violet': // throat / chest seams: only a subtle warm ember now
          mat.color = new THREE.Color('#1c0f0a');
          mat.emissive = new THREE.Color('#ff7a33');
          mat.emissiveIntensity = 0.8;
          chestGlow = mat;
          break;
        default:
          break;
      }
    });
    // Pivot: the model origin is at its feet, and the Fly clip lifts the whole rig (Root
    // track). Bank and aim around the chest, not the feet or the tail-heavy box centre.
    const box = new THREE.Box3().setFromObject(scene);
    const pivot = box.getCenter(new THREE.Vector3());
    const fly = THREE.AnimationClip.findByName(animations, 'Fly');
    const rootTrack = fly?.tracks.find((t) => t.name === 'Root.position');
    if (rootTrack) {
      let sum = 0;
      for (let i = 1; i < rootTrack.values.length; i += 3) sum += rootTrack.values[i];
      pivot.y += sum / (rootTrack.values.length / 3);
    }
    pivot.z = box.min.z + (box.max.z - box.min.z) * 0.62;
    return { bones, chestGlow: chestGlow as THREE.MeshStandardMaterial | null, membrane: membrane as THREE.MeshPhysicalMaterial | null, pivot };
  }, [scene, animations]);

  // --- animation: the model's own "Fly" clip, positioned by a flap-phase curve ----------------
  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene]);
  const fly = useRef<{ action: THREE.AnimationAction; duration: number } | null>(null);
  const animated = useRef(new Set<string>());
  const restQ = useRef(new Map<string, THREE.Quaternion>());
  useEffect(() => {
    const clip = THREE.AnimationClip.findByName(animations, 'Fly');
    if (!clip) return;
    clip.tracks.forEach((t) => animated.current.add(t.name.split('.')[0]));
    Object.values(rig.bones).forEach((b) => b && restQ.current.set(b.name, b.quaternion.clone()));
    const action = mixer.clipAction(clip);
    action.play();
    fly.current = { action, duration: clip.duration };
    if (import.meta.env.DEV) (window as unknown as { __dragonClip: string }).__dragonClip = clip.name;
    return () => {
      action.stop();
      fly.current = null;
      mixer.uncacheRoot(scene);
    };
  }, [animations, mixer, rig, scene]);

  // model, rig and lights are mounted: shaders can now be compiled ahead of the first frame
  useEffect(() => {
    onModelReady();
  }, [onModelReady]);

  // --- mouse parallax (fine pointers only; touch devices just auto-orbit) ---------------------
  const pointer = useRef({ tx: 0, ty: 0, x: 0, y: 0 });
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.tx = e.clientX / window.innerWidth - 0.5;
      pointer.current.ty = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  // --- per-frame scratch objects ---------------------------------------------------------------
  const tmp = useMemo(
    () => ({
      q: new THREE.Quaternion(),
      qw: new THREE.Quaternion(),
      ql: new THREE.Quaternion(),
      pq: new THREE.Quaternion(),
      id: new THREE.Quaternion(),
      qd: new THREE.Quaternion(),
      gq: new THREE.Quaternion(),
      headYaw: 0,
      headPitch: 0,
      e: new THREE.Euler(),
      a: new THREE.Vector3(),
      b: new THREE.Vector3(),
      c: new THREE.Vector3(),
      v: new THREE.Vector3(),
      v2: new THREE.Vector3(),
      camDir: new THREE.Vector3(),
      camPos: new THREE.Vector3(),
      look: new THREE.Vector3(),
      smoothPos: new THREE.Vector3(),
      smoothLook: new THREE.Vector3(),
      started: false,
    }),
    [],
  );
  const frames = useRef(0);

  useFrame((state, rawDt) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(rawDt, 0.1);
    const t = state.clock.elapsedTime + (Number.isFinite(DEBUG_START) ? DEBUG_START : START_U) * LOOP;
    const pinned = Number.isFinite(DEBUG_U);
    const u = pinned ? DEBUG_U : (t / LOOP) % 1;
    if (import.meta.env.DEV) (window as unknown as { __dragonU: number }).__dragonU = u;
    const p = pointer.current;
    p.x += (p.tx - p.x) * 0.04;
    p.y += (p.ty - p.y) * 0.04;

    const dive = bump(u, DIVE_U, 0.035);
    const climb = bump(u, CLIMB_U, 0.04);

    // ---------------- flight path: wide banking S-turns, a dive, a climb ----------------
    const sTurn = Math.sin(TAU * u * 2 + 0.6);
    const heading = 0.3 * sTurn;
    const turnRate = 0.3 * Math.cos(TAU * u * 2 + 0.6) * ((TAU * 2) / LOOP);
    const roll =
      -turnRate * 1.6 + // bank into every turn
      0.62 * bump(u, 0.2, 0.07) - // big bank right, over the camera
      0.38 * bump(u, 0.7, 0.08) +
      0.28 * bump(u, 0.5, 0.06); // tilt the spine toward the lens on the back pass
    const pitch = -0.1 * Math.sin(TAU * u + 1.2) - 0.12 * bump(u, 0.2, 0.08) + 0.55 * dive - 0.45 * climb;

    // wingbeat phase: slow glide through the dive, fast powerful beats on the climb.
    // The warp term is periodic, so the loop stays seamless (FLAPS_PER_LOOP whole beats).
    const warp = (7 / (8 * Math.PI)) * Math.sin(8 * Math.PI * (u - DIVE_U));
    const beats = pinned ? t / (LOOP / FLAPS_PER_LOOP) : FLAPS_PER_LOOP * u;
    const clipPhase = (((beats - warp) % 1) + 1) % 1;
    const downstroke = Math.sin(TAU * clipPhase + 1.4);
    const flapBob = downstroke * 0.12 * (1 + 1.4 * climb) * (1 - 0.8 * dive);

    g.position.set(
      1.4 * sTurn,
      0.6 * Math.sin(TAU * u * 3) + flapBob - 1.6 * dive + 1.1 * climb,
      1.2 * Math.sin(TAU * u) + 2.2 * dive,
    );
    g.rotation.set(pitch, heading, roll, 'YXZ');
    g.updateMatrixWorld();
    shared.center.copy(g.position);
    shared.forward.set(Math.sin(heading), 0, Math.cos(heading));

    // ---------------- skeleton: Fly clip, then procedural layers on top ----------------
    for (const [name, q] of restQ.current) {
      if (!animated.current.has(name)) rig.bones[name as BoneName]?.quaternion.copy(q);
    }
    if (fly.current) {
      fly.current.action.time = clipPhase * fly.current.duration;
      mixer.update(0);
    }
    const addRot = (bone: THREE.Bone | undefined, x: number, y: number, z: number) => {
      if (!bone) return;
      tmp.q.setFromEuler(tmp.e.set(x, y, z));
      bone.quaternion.multiply(tmp.q);
    };
    /** rotate `bone` so the direction to `child` points along `dir` (dragon space), blended */
    const aim = (bone: THREE.Bone | undefined, child: THREE.Bone | undefined, dir: THREE.Vector3, weight: number) => {
      if (!bone || !child || !bone.parent || weight <= 0) return;
      bone.updateWorldMatrix(true, false);
      child.updateWorldMatrix(false, false);
      tmp.a.setFromMatrixPosition(bone.matrixWorld);
      tmp.b.setFromMatrixPosition(child.matrixWorld).sub(tmp.a).normalize();
      tmp.c.copy(dir).normalize().applyQuaternion(g.quaternion);
      tmp.qw.setFromUnitVectors(tmp.b, tmp.c);
      tmp.qw.slerpQuaternions(tmp.id, tmp.qw, weight);
      bone.parent.getWorldQuaternion(tmp.pq);
      tmp.ql.copy(tmp.pq).invert().multiply(tmp.qw).multiply(tmp.pq);
      bone.quaternion.premultiply(tmp.ql);
    };

    // legs tucked: front legs fold under the chest, hind legs stream back; they sway with the beats
    const tuck = 0.88 + 0.12 * dive;
    for (const leg of LEG_CHAINS) {
      const sway = Math.sin(TAU * (clipPhase + leg.phase));
      leg.bones.forEach(([b, c], i) => {
        const d = leg.dirs[i];
        tmp.v.set(d[0], d[1] + 0.09 * sway * (i + 1) * 0.5, d[2]);
        aim(rig.bones[b], rig.bones[c], tmp.v, tuck);
      });
    }
    // wings sweep back into a stoop for the dive
    if (dive > 0.02) {
      for (const wing of WING_CHAINS) {
        wing.bones.forEach(([b, c], i) => {
          const d = wing.dirs[i];
          aim(rig.bones[b], rig.bones[c], tmp.v.set(d[0], d[1], d[2]), 0.88 * dive);
        });
      }
    }

    // head: the clip keeps full control of neck, head and jaw. Only the head gets a small look
    // into the turn, clamped and smoothed, built from the dragon's own up/side axes and converted
    // into the head's parent space, so it can never roll the neck around its length.
    const head = rig.bones.Head;
    if (head?.parent) {
      const kHead = 1 - Math.exp(-dt * 2.5);
      const yawT = THREE.MathUtils.clamp(turnRate * 2.2, -HEAD_YAW_MAX, HEAD_YAW_MAX);
      const pitchT = THREE.MathUtils.clamp(0.17 * dive - 0.12 * climb, -HEAD_PITCH_MAX, HEAD_PITCH_MAX);
      tmp.headYaw += (yawT - tmp.headYaw) * kHead;
      tmp.headPitch += (pitchT - tmp.headPitch) * kHead;
      tmp.qd.setFromAxisAngle(AXIS_Y, tmp.headYaw).multiply(tmp.q.setFromAxisAngle(AXIS_X, tmp.headPitch));
      g.getWorldQuaternion(tmp.gq);
      tmp.qw.copy(tmp.gq).multiply(tmp.qd).multiply(tmp.q.copy(tmp.gq).invert()); // dragon space -> world
      head.parent.getWorldQuaternion(tmp.pq);
      tmp.ql.copy(tmp.pq).invert().multiply(tmp.qw).multiply(tmp.pq); // world -> parent space
      head.quaternion.premultiply(tmp.ql);
    }
    // jaw: closed in flight (as the clip has it); one eased roar, about its X hinge only
    const roar = bump(u, ROAR_U, 0.022);
    if (rig.bones.Jaw && roar > 0.001) {
      rig.bones.Jaw.quaternion.multiply(tmp.q.setFromAxisAngle(AXIS_X, JAW_ROAR_MAX * roar));
    }
    // tail: travelling wave that lags the wingbeat, drags against each turn, whips after the dive
    for (let i = 1; i <= 7; i++) {
      const k = i / 7;
      addRot(
        rig.bones[`Tail${i}` as BoneName],
        (0.06 * Math.sin(TAU * clipPhase - i * 0.55) - 0.12 * climb * Math.sin(t * 5 - i * 0.7)) * k,
        (0.11 * Math.sin(t * 2.2 - i * 0.6) - turnRate * 0.9 + 0.2 * climb * Math.sin(t * 4.2 - i * 0.8)) * k,
        0,
      );
    }

    // subtle warm ember in the throat (70% less than before)
    const breath = 0.5 + 0.5 * Math.sin(t * 1.9) * Math.sin(t * 0.7 + 1.0);
    if (rig.chestGlow) rig.chestGlow.emissiveIntensity = 0.6 + breath * 0.8;

    // ---------------- camera: full 360° orbit, push-in on the dive, underside dip ----------------
    const aspect = size.width / Math.max(1, size.height);
    const cam = camera as THREE.PerspectiveCamera;
    const halfW = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * aspect;
    const wingspan = 7.5;
    const coverage = tier.mobile ? 1.05 : 0.98;
    const rBase = THREE.MathUtils.clamp(wingspan / coverage / (2 * halfW), 10, 30);
    const r = rBase * (1 - 0.16 * bump(u, 0.0, 0.05) - 0.2 * bump(u, 0.52, 0.12) + 0.06 * bump(u, 0.3, 0.1));
    const h = 0.9 - 4.2 * bump(u, 0.2, 0.075) + 2.4 * bump(u, 0.52, 0.11) - 1.1 * bump(u, 0.0, 0.08);
    const theta = TAU * u + p.x * THREE.MathUtils.degToRad(7);
    const lift = -p.y * 1.4;

    tmp.camPos.set(shared.center.x + Math.sin(theta) * r, shared.center.y + h + lift, shared.center.z + Math.cos(theta) * r);
    tmp.look.copy(shared.center).add(tmp.v2.set(0, h * 0.12, 0));
    // camera operator lag: smooth toward the target framing (motion-blur feel)
    if (!tmp.started || pinned) {
      tmp.smoothPos.copy(tmp.camPos);
      tmp.smoothLook.copy(tmp.look);
      tmp.started = true;
    } else {
      const k = 1 - Math.exp(-dt * 4.5);
      tmp.smoothPos.lerp(tmp.camPos, k);
      tmp.smoothLook.lerp(tmp.look, 1 - Math.exp(-dt * 7));
    }
    const shake = (bump(u, 0.0, 0.045) + 0.6 * dive) * (tier.low ? 0.5 : 1);
    const sx = (Math.sin(t * 13.1) + Math.sin(t * 21.7) * 0.5) * 0.06 * shake;
    const sy = (Math.sin(t * 17.3) + Math.sin(t * 9.1) * 0.6) * 0.05 * shake;
    cam.position.copy(tmp.smoothPos).add(tmp.v2.set(sx, sy, 0));
    cam.up.set(Math.sin(t * 0.31) * 0.03 + sx * 0.2, 1, 0).normalize();
    cam.lookAt(tmp.smoothLook);

    // composition: on wide screens keep the dragon right of the copy, drifting behind the
    // headline on the back pass; on narrow screens lift it into the top of the hero
    if (size.width >= 1024) {
      const shiftX = 0.12 + 0.06 * Math.cos(TAU * u);
      cam.setViewOffset(size.width, size.height, -shiftX * size.width, 0.02 * size.height, size.width, size.height);
    } else {
      cam.setViewOffset(size.width, size.height, 0, 0.3 * size.height, size.width, size.height);
    }

    // ---------------- moon: always framed up-right of the dragon ----------------
    tmp.camDir.subVectors(shared.center, cam.position).normalize();
    const az = Math.atan2(tmp.camDir.x, tmp.camDir.z) - (tier.mobile ? 0.08 : 0.3);
    const el = tier.mobile ? 0.5 : 0.27;
    MOON_DIR.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    moon?.place(cam.position, cam.quaternion);

    // ---------------- lights ----------------
    if (moonLight.current) {
      // pale blue-white key from the moon
      moonLight.current.position.copy(shared.center).addScaledVector(MOON_DIR, 60);
      moonLight.current.target.position.copy(shared.center);
      moonLight.current.target.updateMatrixWorld();
    }
    if (fillLight.current) {
      // soft fill from the lens side so the face and underside never go black
      fillLight.current.position.copy(cam.position).add(tmp.v2.set(0, 6, 0)).addScaledVector(tmp.camDir, -4);
      fillLight.current.target.position.copy(shared.center);
      fillLight.current.target.updateMatrixWorld();
    }
    if (rimLight.current) {
      // cyan rim from behind the dragon, catching the wing edges
      rimLight.current.position.copy(shared.center).addScaledVector(tmp.camDir, 30).add(tmp.v2.set(0, 14, 0));
      rimLight.current.target.position.copy(shared.center);
      rimLight.current.target.updateMatrixWorld();
    }
    const chest = rig.bones.Chest;
    if (fireLight.current && chest) {
      chest.getWorldPosition(tmp.v2);
      fireLight.current.position.copy(tmp.v2).addScaledVector(shared.forward, 1.6).add(tmp.v.set(0, -1.1, 0));
      fireLight.current.intensity = 4 + breath * 4;
    }
    // wing membranes glow through when they pass in front of the moon
    if (rig.membrane) {
      const toward = tmp.camDir.dot(MOON_DIR);
      rig.membrane.emissiveIntensity = 0.1 + 1.4 * THREE.MathUtils.smoothstep(toward, 0.86, 0.97);
    }
    const flash = Math.max(bump(u, 0.33, 0.0018), 0.55 * bump(u, 0.338, 0.0016), 0.8 * bump(u, 0.81, 0.002));
    if (moonLight.current) moonLight.current.intensity = 4.2 + flash * 6;
    if (sky.current) {
      sky.current.position.copy(cam.position);
      sky.current.material.uniforms.uTime.value = t;
      sky.current.material.uniforms.uFlash.value = flash;
    }

    // ---------------- embers stream past (much faster in the dive) + depth of field ----------------
    if (embers.current) {
      embers.current.uTime.value = t;
      embers.current.uCenter.value.copy(shared.center);
      embers.current.uWind.value.copy(shared.forward).multiplyScalar(-(3.4 + 16 * dive));
    }
    if (dof.current?.target) dof.current.target.copy(shared.center);

    frames.current += 1;
    if (frames.current === 3) onReady();
  });

  return (
    <>
      <hemisphereLight args={['#7f9fd6', '#1a2030', 1.5]} />
      <directionalLight ref={moonLight} color="#e2ecff" intensity={4.2} />
      <directionalLight ref={fillLight} color="#a6bfe8" intensity={1.5} />
      <directionalLight ref={rimLight} color="#62d4ff" intensity={3.2} />
      <pointLight ref={fireLight} color="#ff7a33" intensity={6} distance={0} decay={2} />
      <group ref={group}>
        <primitive object={scene} position={[-rig.pivot.x, -rig.pivot.y, -rig.pivot.z]} />
      </group>
    </>
  );
}

// ---------------------------------------------------------------------------
// Post-processing: DOF, god rays, bloom, ACES, vignette, grain
// ---------------------------------------------------------------------------

function Effects({
  rich,
  moon,
  dof,
  composerRef,
}: {
  rich: boolean;
  moon: THREE.Mesh | null;
  dof: React.RefObject<DepthOfFieldEffect>;
  composerRef: (c: EffectComposerImpl | null) => void;
}) {
  // GodRays re-creates its effect whenever its props object changes, so keep it stable
  const godRayProps = useMemo(
    () => ({ samples: 48, density: 0.82, decay: 0.9, weight: 0.3, exposure: 0.16, clampMax: 1, blur: true, kernelSize: KernelSize.SMALL }),
    [],
  );
  const zero = useMemo(() => new THREE.Vector3(), []);
  if (rich && moon) {
    return (
      <EffectComposer ref={composerRef} multisampling={0}>
        <DepthOfField ref={dof} target={zero} worldFocusRange={7} bokehScale={2.6} />
        <GodRays sun={moon} {...godRayProps} />
        <Bloom mipmapBlur intensity={1.1} luminanceThreshold={1.0} luminanceSmoothing={0.25} radius={0.72} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette offset={0.3} darkness={0.5} />
        <Noise blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.22} />
      </EffectComposer>
    );
  }
  return (
    <EffectComposer ref={composerRef} multisampling={0}>
      <Bloom mipmapBlur intensity={1.0} luminanceThreshold={1.0} luminanceSmoothing={0.25} radius={0.65} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.3} darkness={0.48} />
      <Noise blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.18} />
    </EffectComposer>
  );
}

// ---------------------------------------------------------------------------
// Shader warm-up: compile every program in parallel BEFORE the first frame.
// Without this, ANGLE/Direct3D compiles them synchronously on first use and the
// whole page (scrolling, the CTA) freezes for seconds.
// ---------------------------------------------------------------------------

/** every material / internal scene reachable from the post-processing passes */
function collectPassResources(root: unknown) {
  const materials = new Set<THREE.Material>();
  const scenes = new Set<THREE.Scene>();
  const seen = new Set<unknown>();
  const visit = (o: unknown, depth: number) => {
    if (!o || typeof o !== 'object' || seen.has(o) || depth > 6) return;
    seen.add(o);
    const any = o as Record<string, unknown> & { isMaterial?: boolean; isScene?: boolean; isObject3D?: boolean; isTexture?: boolean; isWebGLRenderer?: boolean; isRenderTarget?: boolean; isWebGLRenderTarget?: boolean };
    if (any.isMaterial) return void materials.add(o as THREE.Material);
    if (any.isScene) return void scenes.add(o as THREE.Scene);
    if (any.isObject3D || any.isTexture || any.isWebGLRenderer || any.isRenderTarget || any.isWebGLRenderTarget || ArrayBuffer.isView(o)) return;
    if (Array.isArray(o)) return o.forEach((v) => visit(v, depth + 1));
    if (o instanceof Map || o instanceof Set) return (o as Map<unknown, unknown>).forEach((v) => visit(v, depth + 1));
    for (const key of Object.keys(o)) visit(any[key], depth + 1);
  };
  visit(root, 0);
  return { materials, scenes };
}

function ShaderWarmup({ composer, modelReady, onWarm }: { composer: EffectComposerImpl | null; modelReady: boolean; onWarm: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const done = useRef(false);
  useEffect(() => {
    if (!composer || !modelReady || done.current) return;
    done.current = true;
    let cancelled = false;
    (async () => {
      composer.passes.forEach((p) => (p as unknown as { recompile?: () => void }).recompile?.());
      const { materials, scenes } = collectPassResources(composer.passes);
      scenes.delete(scene);
      const quad = new THREE.PlaneGeometry(2, 2);
      const postScene = new THREE.Scene();
      materials.forEach((m) => {
        const mesh = new THREE.Mesh(quad, m);
        mesh.frustumCulled = false;
        postScene.add(mesh);
      });
      const previous = gl.getRenderTarget();
      const jobs: Promise<unknown>[] = [];
      // the scene and most passes render into the composer's HDR buffers (linear output)...
      gl.setRenderTarget(composer.inputBuffer);
      jobs.push(gl.compileAsync(scene, camera), gl.compileAsync(postScene, camera));
      scenes.forEach((sc) => jobs.push(gl.compileAsync(sc, camera)));
      // ...and the final pass renders to the screen (sRGB output)
      gl.setRenderTarget(null);
      jobs.push(gl.compileAsync(postScene, camera));
      gl.setRenderTarget(previous);
      try {
        await Promise.all(jobs);
      } catch {
        // a failed warm-up only means compiling on first use instead
      }
      quad.dispose();

      // ANGLE (Chrome/Edge on Windows) finishes each Direct3D shader only at its first draw.
      // Draw every object, then every pass, once, one per idle slot, so the page never
      // freezes for long: each step blocks for one or two programs at most.
      const idle = () =>
        new Promise<void>((resolve) => {
          const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
          if (w.requestIdleCallback) w.requestIdleCallback(() => resolve(), { timeout: 250 });
          else window.setTimeout(resolve, 16);
        });
      const renderables: THREE.Object3D[] = [];
      scene.traverse((o) => {
        if (((o as THREE.Mesh).isMesh || (o as THREE.Points).isPoints) && o.visible) renderables.push(o);
      });
      const culled = new Map(renderables.map((o) => [o, o.frustumCulled]));
      const seenPrograms = new Set<string>();
      for (const obj of renderables) {
        if (cancelled) break;
        const mat = (obj as THREE.Mesh).material as THREE.Material;
        const key = `${mat.type}|${mat.uuid}|${(obj as THREE.SkinnedMesh).isSkinnedMesh ? 's' : ''}`;
        if (seenPrograms.has(key)) continue;
        seenPrograms.add(key);
        renderables.forEach((o) => (o.visible = o === obj));
        obj.frustumCulled = false;
        gl.setRenderTarget(composer.inputBuffer);
        gl.render(scene, camera);
        renderables.forEach((o) => {
          o.visible = true;
          o.frustumCulled = culled.get(o) ?? true;
        });
        gl.setRenderTarget(previous);
        await idle();
      }
      for (const pass of composer.passes) {
        if (cancelled) break;
        if (!pass.enabled) continue;
        try {
          pass.render(gl, composer.inputBuffer, composer.outputBuffer, 0, false);
        } catch {
          // warm-up is best effort
        }
        await idle();
      }
      gl.setRenderTarget(previous);
      if (!cancelled) onWarm();
    })();
    return () => {
      cancelled = true;
    };
  }, [composer, modelReady, gl, scene, camera, onWarm]);
  return null;
}

// ---------------------------------------------------------------------------
// Canvas
// ---------------------------------------------------------------------------

function SceneContents({
  tier,
  onReady,
  onWarm,
  degraded,
}: {
  tier: SceneTier;
  onReady: () => void;
  onWarm: () => void;
  degraded: boolean;
}) {
  const [composer, setComposer] = useState<EffectComposerImpl | null>(null);
  const [modelReady, setModelReady] = useState(false);
  const markModelReady = React.useCallback(() => setModelReady(true), []);
  const shared = useMemo<Shared>(() => ({ center: new THREE.Vector3(), forward: new THREE.Vector3(0, 0, 1) }), []);
  const embers = useRef<EmberUniforms>(null);
  const sky = useRef<SkyHandle>(null);
  const dof = useRef<DepthOfFieldEffect>(null);
  const [moon, setMoon] = useState<MoonHandle | null>(null);
  const dpr = useThree((s) => s.viewport.dpr);
  const rich = !tier.mobile && !tier.low && !degraded;

  return (
    <>
      <StormSky ref={sky} />
      <Stars count={tier.mobile || tier.low ? 900 : 1600} pixelRatio={dpr} />
      <Moon ref={setMoon} />
      <CloudVeil />
      <Mountains />
      <CloudSea />
      <FloatingRocks count={tier.mobile ? 9 : 16} />
      <Embers ref={embers} count={tier.mobile || tier.low ? 260 : 750} pixelRatio={dpr} />
      <Suspense fallback={null}>
        <DragonDirector tier={tier} shared={shared} embers={embers} sky={sky} dof={dof} moon={moon} onReady={onReady} onModelReady={markModelReady} />
      </Suspense>
      <Effects rich={rich} moon={moon?.mesh ?? null} dof={dof} composerRef={setComposer} />
      <ShaderWarmup composer={composer} modelReady={modelReady} onWarm={onWarm} />
      {DEBUG_PROFILE && <FrameProfiler />}
    </>
  );
}

export default function DragonScene({
  tier,
  active,
  onReady,
}: {
  tier: SceneTier;
  active: boolean;
  onReady: () => void;
}) {
  const maxDpr = tier.low ? 1 : tier.mobile ? 1.25 : 1.5;
  const [dpr, setDpr] = useState(maxDpr);
  const [degraded, setDegraded] = useState(false);
  // nothing renders until every shader has compiled in the background
  const [warm, setWarm] = useState(false);
  const markWarm = React.useCallback(() => setWarm(true), []);

  return (
    <Canvas
      className="ch-canvas"
      flat
      dpr={dpr}
      frameloop={active && warm ? 'always' : 'never'}
      gl={{ antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' }}
      camera={{ fov: tier.mobile ? 50 : 34, near: 0.3, far: 1200, position: [0, 2, 14] }}
      onCreated={({ scene, gl }) => {
        scene.fog = new THREE.FogExp2(FOG_COLOR, 0.0065);
        gl.toneMappingExposure = 1.2; // read by the ACES pass
        gl.setClearColor(FOG_COLOR);
      }}
      aria-hidden="true"
    >
      <PerformanceMonitor
        flipflops={2}
        onDecline={() => {
          setDpr(1);
          setDegraded(true);
        }}
      />
      <SceneContents tier={tier} onReady={onReady} onWarm={markWarm} degraded={degraded} />
    </Canvas>
  );
}

useGLTF.preload(DRAGON_MODEL_URL, false, true);
