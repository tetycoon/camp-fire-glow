import React, { forwardRef, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// ---------------------------------------------------------------------------
// Shared pieces
// ---------------------------------------------------------------------------

/** Direction of the full moon (world space). The camera orbit passes it once a loop. */
export const MOON_DIR = new THREE.Vector3(0.55, 0.3, -0.78).normalize();
export const FOG_COLOR = new THREE.Color(0.03, 0.055, 0.11);

// Noise comes from one pre-baked tileable texture (5 octaves of value noise), sampled
// twice per call. Computing 3D fbm per pixel instead is far too slow on integrated GPUs.
const NOISE_GLSL = /* glsl */ `
  uniform sampler2D uNoise;
  float fbm(vec3 p) {
    vec2 q = p.xy / 8.0;
    float a = texture2D(uNoise, q + vec2(p.z * 0.071, p.z * 0.043)).r;
    float b = texture2D(uNoise, q * 1.93 + vec2(0.37 - p.z * 0.053, 0.61 + p.z * 0.067)).r;
    // averaging two fields flattens contrast: stretch back around the mean
    return (a * 0.62 + b * 0.38 - 0.484) * 1.25 + 0.484;
  }
`;

let noiseTexture: THREE.DataTexture | null = null;
function getNoiseTexture() {
  if (noiseTexture) return noiseTexture;
  const N = 256;
  const rnd = prng(4242);
  const lattice = new Float32Array(128 * 128);
  for (let i = 0; i < lattice.length; i++) lattice[i] = rnd();
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      let v = 0;
      let amp = 0.5;
      for (let o = 0; o < 5; o++) {
        const P = 8 << o; // cells per tile at this octave: the texture tiles seamlessly
        const fx = (x / N) * P;
        const fy = (y / N) * P;
        const ix = Math.floor(fx);
        const iy = Math.floor(fy);
        const tx = smooth(fx - ix);
        const ty = smooth(fy - iy);
        const L = (cx: number, cy: number) => lattice[((((cy % P) + o * 37) & 127) << 7) + (((cx % P) + o * 61) & 127)];
        const top = L(ix, iy) + (L(ix + 1, iy) - L(ix, iy)) * tx;
        const bot = L(ix, iy + 1) + (L(ix + 1, iy + 1) - L(ix, iy + 1)) * tx;
        v += amp * (top + (bot - top) * ty);
        amp *= 0.5;
      }
      const k = (y * N + x) * 4;
      data[k] = data[k + 1] = data[k + 2] = Math.round(v * 255);
      data[k + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  noiseTexture = tex;
  return tex;
}

// small deterministic PRNG so the world is identical on every load
function prng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// cheap 3D value noise for building geometry on the CPU
function makeNoise3(seed: number) {
  const rnd = prng(seed);
  const perm = new Uint8Array(512);
  const vals = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    perm[i] = i;
    vals[i] = rnd();
  }
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  for (let i = 0; i < 256; i++) perm[i + 256] = perm[i];
  const v = (x: number, y: number, z: number) => vals[perm[perm[perm[x & 255] + (y & 255)] + (z & 255)]];
  const s = (t: number) => t * t * (3 - 2 * t);
  return (x: number, y: number, z: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const zi = Math.floor(z);
    const xf = s(x - xi);
    const yf = s(y - yi);
    const zf = s(z - zi);
    const l = THREE.MathUtils.lerp;
    return l(
      l(l(v(xi, yi, zi), v(xi + 1, yi, zi), xf), l(v(xi, yi + 1, zi), v(xi + 1, yi + 1, zi), xf), yf),
      l(l(v(xi, yi, zi + 1), v(xi + 1, yi, zi + 1), xf), l(v(xi, yi + 1, zi + 1), v(xi + 1, yi + 1, zi + 1), xf), yf),
      zf,
    );
  };
}

// ---------------------------------------------------------------------------
// Night sky dome: deep blue gradient, moon glow, faint warm horizon, lightning
// ---------------------------------------------------------------------------

export type SkyHandle = THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>;

export const StormSky = forwardRef<SkyHandle>(function StormSky(_, ref) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        depthTest: false,
        fog: false,
        uniforms: {
          uTime: { value: 0 },
          uFlash: { value: 0 },
          uMoonDir: { value: MOON_DIR },
        },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            gl_Position = p.xyww;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uFlash;
          uniform vec3 uMoonDir;
          varying vec3 vDir;
          void main() {
            vec3 d = normalize(vDir);
            float h = d.y;
            vec3 zen = vec3(0.006, 0.016, 0.050);
            vec3 mid = vec3(0.020, 0.046, 0.118);
            vec3 hor = vec3(0.058, 0.105, 0.210);
            vec3 col = mix(hor, mid, smoothstep(0.0, 0.25, h));
            col = mix(col, zen, smoothstep(0.25, 0.9, h));
            col = mix(col, vec3(0.032, 0.058, 0.115), smoothstep(0.0, -0.2, h));
            // faint warm horizon opposite the moon
            vec3 flatD = normalize(vec3(d.x, 0.0001, d.z));
            vec3 warmDir = normalize(vec3(-uMoonDir.x, 0.0, -uMoonDir.z) + vec3(0.0001));
            col += vec3(0.30, 0.10, 0.03) * pow(max(dot(flatD, warmDir), 0.0), 5.0) * exp(-abs(h - 0.02) * 10.0) * 0.35;
            // moonlit sky around the moon
            float md = max(dot(d, uMoonDir), 0.0);
            col += vec3(0.20, 0.34, 0.62) * pow(md, 24.0) * 0.55 + vec3(0.06, 0.13, 0.28) * pow(md, 5.0) * 0.45;
            col += vec3(0.35, 0.45, 0.70) * uFlash * smoothstep(-0.05, 0.3, h);
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    [],
  );

  return (
    <mesh ref={ref} material={material} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[400, 48, 24]} />
    </mesh>
  );
});

// ---------------------------------------------------------------------------
// Stars: crisp points that twinkle, fading toward the horizon and the moon
// ---------------------------------------------------------------------------

export function Stars({ count, pixelRatio }: { count: number; pixelRatio: number }) {
  const geometry = useMemo(() => {
    const rnd = prng(1913);
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      // uniform on the upper hemisphere
      const y = 0.03 + rnd() * 0.97;
      const a = rnd() * Math.PI * 2;
      const r = Math.sqrt(1 - y * y);
      pos.set([Math.cos(a) * r * 390, y * 390, Math.sin(a) * r * 390], i * 3);
      seed.set([rnd(), rnd()], i * 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 2));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    return g;
  }, [count]);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: true,
        blending: THREE.AdditiveBlending,
        fog: false,
        uniforms: { uTime: { value: 0 }, uPixel: { value: pixelRatio }, uMoonDir: { value: MOON_DIR } },
        vertexShader: /* glsl */ `
          uniform float uTime;
          uniform float uPixel;
          uniform vec3 uMoonDir;
          attribute vec2 aSeed;
          varying float vA;
          void main() {
            vec3 d = normalize(position);
            float twinkle = 0.65 + 0.35 * sin(uTime * (1.5 + aSeed.y * 3.0) + aSeed.x * 50.0);
            float nearMoon = smoothstep(0.985, 0.94, dot(d, uMoonDir));
            vA = (0.25 + 0.65 * aSeed.x * aSeed.x) * twinkle * smoothstep(0.03, 0.2, d.y) * nearMoon;
            gl_PointSize = (1.0 + 1.6 * aSeed.y * aSeed.y) * uPixel;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          varying float vA;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.1, d) * vA;
            gl_FragColor = vec4(vec3(0.82, 0.88, 1.0) * a, a);
          }
        `,
      }),
    [pixelRatio],
  );
  const ref = useRef<THREE.Points>(null);
  useFrame(({ clock, camera }) => {
    material.uniforms.uTime.value = clock.elapsedTime;
    ref.current?.position.copy(camera.position);
  });
  return <points ref={ref} geometry={geometry} material={material} renderOrder={-9.8} frustumCulled={false} />;
}

// ---------------------------------------------------------------------------
// Full moon: detailed disc + halo. A real mesh so the god-rays pass can use it.
// The director keeps it framed up-right of the dragon (place() every frame).
// ---------------------------------------------------------------------------

export type MoonHandle = { mesh: THREE.Mesh; place: (cameraPosition: THREE.Vector3, cameraQuaternion: THREE.Quaternion) => void };

const MOON_DISTANCE = 380;
const MOON_RADIUS = 21;

export const Moon = forwardRef<MoonHandle>(function Moon(_, ref) {
  const disc = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Mesh>(null);
  const discMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        fog: false,
        transparent: true,
        depthWrite: false,
        uniforms: { uNoise: { value: getNoiseTexture() } },
        vertexShader: /* glsl */ `
          varying vec3 vN;
          void main() {
            vN = normal;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec3 vN;
          ${NOISE_GLSL}
          void main() {
            vec2 p = vN.xy;
            float maria = fbm(vec3(p * 2.1 + 4.0, 0.0));
            float craters = fbm(vec3(p * 3.2 + 1.7, 2.0));
            float fine = fbm(vec3(p * 5.0 + 3.1, 5.0));
            vec3 c = mix(vec3(2.6, 2.75, 3.0), vec3(1.15, 1.35, 1.7), smoothstep(0.42, 0.6, maria));
            c *= 0.84 + 0.22 * craters + 0.08 * fine;
            c *= 0.42 + 0.58 * pow(max(vN.z, 0.0), 0.55); // limb darkening
            gl_FragColor = vec4(c, 1.0);
          }
        `,
      }),
    [],
  );
  const haloMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        fog: false,
        transparent: true,
        depthWrite: false,
        depthTest: true,
        blending: THREE.AdditiveBlending,
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            float d = length(vUv - 0.5) * 2.0; // 1.0 at the plane edge; the disc edge is ~0.11
            float inner = exp(-max(d - 0.11, 0.0) * 16.0);
            float outer = exp(-d * 3.2);
            vec3 c = vec3(0.42, 0.58, 0.9) * inner * 0.55 + vec3(0.16, 0.26, 0.48) * outer * 0.35;
            gl_FragColor = vec4(c, 1.0);
          }
        `,
      }),
    [],
  );
  React.useImperativeHandle(
    ref,
    () => ({
      get mesh() {
        return disc.current as THREE.Mesh;
      },
      place(camPos, camQuat) {
        const target = MOON_DIR.clone().multiplyScalar(MOON_DISTANCE).add(camPos);
        disc.current?.position.copy(target);
        disc.current?.quaternion.copy(camQuat); // same face toward the lens, always
        halo.current?.position.copy(target);
        halo.current?.quaternion.copy(camQuat);
      },
    }),
    [],
  );
  return (
    <group>
      <mesh ref={halo} material={haloMaterial} renderOrder={-9.6} frustumCulled={false}>
        <planeGeometry args={[MOON_RADIUS * 18, MOON_RADIUS * 18]} />
      </mesh>
      <mesh ref={disc} material={discMaterial} renderOrder={-9.5} frustumCulled={false}>
        <sphereGeometry args={[MOON_RADIUS, 48, 24]} />
      </mesh>
    </group>
  );
});

// ---------------------------------------------------------------------------
// Thin clouds drifting across the moon (drawn over it, silver-lit near it)
// ---------------------------------------------------------------------------

export function CloudVeil() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        depthTest: true, // far plane (xyww): only shows where nothing nearer was drawn
        fog: false,
        uniforms: { uNoise: { value: getNoiseTexture() }, uTime: { value: 0 }, uMoonDir: { value: MOON_DIR } },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            gl_Position = p.xyww;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uMoonDir;
          varying vec3 vDir;
          ${NOISE_GLSL}
          void main() {
            vec3 d = normalize(vDir);
            float h = d.y;
            vec2 uv = d.xz / (h + 0.25);
            float n = fbm(vec3(uv * vec2(0.5, 1.7) + vec2(uTime * 0.03, uTime * 0.006), uTime * 0.012));
            float wisp = smoothstep(0.5, 0.8, n);
            float md = max(dot(d, uMoonDir), 0.0);
            vec3 c = mix(vec3(0.06, 0.09, 0.17), vec3(0.85, 0.92, 1.1), pow(md, 28.0)) + vec3(0.10, 0.16, 0.30) * pow(md, 4.0);
            float a = wisp * 0.6 * smoothstep(0.0, 0.14, h);
            gl_FragColor = vec4(c, a);
          }
        `,
      }),
    [],
  );
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock, camera }) => {
    material.uniforms.uTime.value = clock.elapsedTime;
    ref.current?.position.copy(camera.position);
  });
  return (
    <mesh ref={ref} material={material} renderOrder={-9.3} frustumCulled={false}>
      <sphereGeometry args={[395, 48, 24]} />
    </mesh>
  );
}

// ---------------------------------------------------------------------------
// Mountain silhouettes: three depth layers, far = pale blue haze, near = dark
// ---------------------------------------------------------------------------

function mountainRing(radius: number, base: number, amp: number, seed: number, color: THREE.Color, rim: THREE.Color) {
  const noise = makeNoise3(seed);
  const seg = 360;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    const x = Math.cos(a);
    const z = Math.sin(a);
    let n = 0;
    let f = 1.2;
    let w = 1;
    for (let o = 0; o < 6; o++) {
      n += w * noise(x * f + 11, z * f + 7, o * 3.1);
      f *= 2.1;
      w *= 0.5;
    }
    // sharpen into peaks
    const peak = Math.pow(Math.max(0, n - 0.5), 1.3) * amp * 2.2 + n * amp * 0.3;
    positions.push(x * radius, base + peak, z * radius, x * radius, base - 80, z * radius);
    // ridgelines catch the moonlight, slopes fall into haze
    colors.push(rim.r, rim.g, rim.b, color.r * 0.75, color.g * 0.75, color.b * 0.75);
    if (i < seg) {
      const k = i * 2;
      indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  return g;
}

export function Mountains() {
  const layers = useMemo(
    () => [
      // far: pale blue haze
      mountainRing(300, -42, 64, 3, new THREE.Color(0.048, 0.085, 0.165), new THREE.Color(0.085, 0.14, 0.25)),
      // mid
      mountainRing(220, -38, 46, 9, new THREE.Color(0.02, 0.038, 0.08), new THREE.Color(0.045, 0.08, 0.15)),
      // near: dark
      mountainRing(150, -33, 30, 21, new THREE.Color(0.006, 0.011, 0.024), new THREE.Color(0.02, 0.036, 0.07)),
    ],
    [],
  );
  return (
    <group>
      {layers.map((geo, i) => (
        <mesh key={i} geometry={geo} renderOrder={-8.5 + i * 0.5}>
          <meshBasicMaterial vertexColors fog={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

// ---------------------------------------------------------------------------
// Floating rock islands: flat plateau on top, tapering spike below
// ---------------------------------------------------------------------------

function rockGeometry(seed: number) {
  const noise = makeNoise3(seed);
  const g = new THREE.IcosahedronGeometry(1, 4);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = noise(v.x * 1.8 + seed, v.y * 1.8, v.z * 1.8) * 0.6 + noise(v.x * 4.5, v.y * 4.5 + seed, v.z * 4.5) * 0.25;
    const r = 0.85 + n * 0.5;
    let x = v.x * r;
    let y = v.y * r;
    let z = v.z * r;
    if (y > 0.28) {
      y = 0.28 + (y - 0.28) * 0.22; // plateau
    } else if (y < 0) {
      const taper = 1 + y * 0.72;
      x *= taper;
      z *= taper;
      y *= 2.1; // spike
    }
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

type RockSpec = { pos: THREE.Vector3; scale: THREE.Vector3; rotY: number; geo: number; bob: number; phase: number };

export function FloatingRocks({ count }: { count: number }) {
  const geometries = useMemo(() => [rockGeometry(11), rockGeometry(23), rockGeometry(37), rockGeometry(53)], []);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color: new THREE.Color(0.09, 0.11, 0.15), roughness: 0.95, flatShading: true }),
    [],
  );
  const rocks = useMemo<RockSpec[]>(() => {
    const rnd = prng(97);
    const out: RockSpec[] = [];
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + rnd() * 0.3;
      const dist = 38 + rnd() * 50;
      const s = 1.8 + rnd() * 4.2;
      out.push({
        pos: new THREE.Vector3(Math.cos(a) * dist, -15 + rnd() * 10 + (dist > 65 ? 5 : 0), Math.sin(a) * dist),
        scale: new THREE.Vector3(s * (1 + rnd() * 0.5), s * (0.8 + rnd() * 0.5), s),
        rotY: rnd() * Math.PI * 2,
        geo: i % geometries.length,
        bob: 0.4 + rnd() * 0.8,
        phase: rnd() * Math.PI * 2,
      });
    }
    return out;
  }, [count, geometries.length]);

  const refs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    rocks.forEach((r, i) => {
      const m = refs.current[i];
      if (m) m.position.y = r.pos.y + Math.sin(t * 0.25 + r.phase) * r.bob;
    });
  });

  return (
    <group>
      {rocks.map((r, i) => (
        <mesh
          key={i}
          ref={(m) => {
            refs.current[i] = m;
          }}
          geometry={geometries[r.geo]}
          material={material}
          position={r.pos}
          scale={r.scale}
          rotation={[0, r.rotY, 0]}
        />
      ))}
    </group>
  );
}

// ---------------------------------------------------------------------------
// Sea of storm cloud far below, lit by the moon
// ---------------------------------------------------------------------------

export function CloudSea() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        fog: false,
        uniforms: { uNoise: { value: getNoiseTexture() }, uTime: { value: 0 }, uMoonDir: { value: MOON_DIR } },
        vertexShader: /* glsl */ `
          varying vec3 vWorld;
          void main() {
            vec4 w = modelMatrix * vec4(position, 1.0);
            vWorld = w.xyz;
            gl_Position = projectionMatrix * viewMatrix * w;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uMoonDir;
          varying vec3 vWorld;
          ${NOISE_GLSL}
          void main() {
            vec2 p = vWorld.xz * 0.018;
            float n = fbm(vec3(p + vec2(uTime * 0.006, uTime * 0.003), uTime * 0.012));
            float a = smoothstep(0.3, 0.72, n);
            vec3 toCam = normalize(cameraPosition - vWorld);
            float moonSide = max(dot(normalize(vec3(vWorld.x, 0.0, vWorld.z)), normalize(vec3(uMoonDir.x, 0.0, uMoonDir.z))), 0.0);
            vec3 col = mix(vec3(0.026, 0.048, 0.092), vec3(0.13, 0.20, 0.34), smoothstep(0.5, 0.9, n));
            col += vec3(0.06, 0.10, 0.18) * moonSide * moonSide * a;
            float dist = length(vWorld.xz - cameraPosition.xz);
            a *= smoothstep(300.0, 90.0, dist) * (0.35 + 0.65 * smoothstep(0.0, 0.25, toCam.y));
            gl_FragColor = vec4(col, a * 0.9);
          }
        `,
      }),
    [],
  );
  useFrame(({ clock }) => {
    material.uniforms.uTime.value = clock.elapsedTime;
  });
  return (
    <mesh material={material} position={[0, -17, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={-5}>
      <planeGeometry args={[700, 700, 1, 1]} />
    </mesh>
  );
}

// ---------------------------------------------------------------------------
// Embers: GPU-animated points streaming past the dragon (sells forward flight)
// ---------------------------------------------------------------------------

export type EmberUniforms = {
  uTime: { value: number };
  uCenter: { value: THREE.Vector3 };
  uWind: { value: THREE.Vector3 };
  uPixel: { value: number };
};

export const Embers = forwardRef<EmberUniforms, { count: number; pixelRatio: number }>(function Embers(
  { count, pixelRatio },
  ref,
) {
  const BOX = useMemo(() => new THREE.Vector3(40, 24, 40), []);
  const geometry = useMemo(() => {
    const rnd = prng(733);
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rnd() - 0.5) * BOX.x;
      pos[i * 3 + 1] = (rnd() - 0.5) * BOX.y;
      pos[i * 3 + 2] = (rnd() - 0.5) * BOX.z;
      seed[i * 4] = rnd();
      seed[i * 4 + 1] = rnd();
      seed[i * 4 + 2] = rnd();
      seed[i * 4 + 3] = rnd();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    return g;
  }, [count, BOX]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
        uniforms: {
          uTime: { value: 0 },
          uCenter: { value: new THREE.Vector3() },
          uWind: { value: new THREE.Vector3() },
          uBox: { value: BOX },
          uPixel: { value: pixelRatio },
        },
        vertexShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uCenter;
          uniform vec3 uWind;
          uniform vec3 uBox;
          uniform float uPixel;
          attribute vec4 aSeed;
          varying float vAlpha;
          varying vec3 vColor;
          void main() {
            vec3 vel = uWind + vec3((aSeed.x - 0.5) * 0.8, 0.6 + aSeed.y * 1.4, (aSeed.z - 0.5) * 0.8);
            vec3 p = position + vel * uTime;
            p += vec3(sin(uTime * 0.8 + aSeed.w * 30.0), 0.0, cos(uTime * 0.7 + aSeed.x * 20.0)) * 0.4;
            vec3 rel = mod(p - uCenter + uBox * 0.5, uBox) - uBox * 0.5;
            p = uCenter + rel;
            vec3 q = abs(rel / (uBox * 0.5));
            float edge = 1.0 - smoothstep(0.75, 1.0, max(q.x, max(q.y, q.z)));
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            float flicker = 0.55 + 0.45 * sin(uTime * (3.0 + aSeed.y * 6.0) + aSeed.z * 40.0);
            vAlpha = flicker * edge;
            vColor = aSeed.w > 0.86
              ? vec3(0.5, 1.3, 2.4)
              : mix(vec3(3.4, 0.85, 0.15), vec3(3.2, 1.9, 0.45), aSeed.x);
            gl_PointSize = (0.35 + aSeed.y * 0.9) * 26.0 * uPixel / max(0.5, -mv.z);
          }
        `,
        fragmentShader: /* glsl */ `
          varying float vAlpha;
          varying vec3 vColor;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.0, d);
            a *= a;
            gl_FragColor = vec4(vColor * a * vAlpha, a * vAlpha);
          }
        `,
      }),
    [BOX, pixelRatio],
  );

  React.useImperativeHandle(ref, () => material.uniforms as unknown as EmberUniforms, [material]);

  return <points geometry={geometry} material={material} frustumCulled={false} renderOrder={6} />;
});
