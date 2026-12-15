// One renderer for the whole page. Its canvas is moved between "hosts"
// (hero, five parts) so only one WebGL context ever exists.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Robot } from './Robot.js';

const FOV = 24, ROBOT_H = 2.95;
const SPAN = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)); // visible height at distance 1
const { lerp, clamp } = THREE.MathUtils;
const smooth = (k) => k * k * (3 - 2 * k);

export class Stage {
  constructor({ still = false } = {}) {
    this.still = still;
    const r = (this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }));
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.02;
    r.domElement.className = 'stage-canvas';
    r.domElement.setAttribute('aria-hidden', 'true');

    this.scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(r);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.05).texture;
    this.scene.environmentIntensity = 0.42;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 60);
    this.robot = new Robot(); this.scene.add(this.robot.root);

    const key = new THREE.DirectionalLight(0xffffff, 2.1);
    key.position.set(8, 5.2, 4.6); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
    Object.assign(key.shadow.camera, { left: -5, right: 5, top: 4, bottom: -4, near: 1, far: 22 });
    const cool = new THREE.DirectionalLight(0xb5dcff, 0.5); cool.position.set(-6, 3, 2);
    this.scene.add(key, cool);

    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.ShadowMaterial({ color: 0x2f5f96, opacity: 0.26 }));
    this.floor.rotation.x = -Math.PI / 2; this.floor.receiveShadow = true;
    this.scene.add(this.floor);

    this.pointer = { x: 0, y: 0 };
    this.zoom = 0; this.enter = still ? 1 : 0; this.t = 0;
    this.host = null; this.visible = false; this.frameId = 0; this.clock = 0;
    this.focus = new THREE.Vector3();

    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch' || !this.host?.shot || !this.visible) return;
      const b = this.host.el.getBoundingClientRect(), s = this.host.shot;
      this.pointer.x = clamp((e.clientX - b.left - b.width * s.x) / (innerWidth * 0.5), -1, 1);
      this.pointer.y = clamp((e.clientY - b.top - b.height * (s.y - 0.1)) / (innerHeight * 0.5), -1, 1);
    }, { passive: true });
    document.addEventListener('visibilitychange', () => this.request());
    this.resizer = new ResizeObserver(() => this.resize());
  }

  // shot(width, height) -> { x, y, h }: robot centre and height as fractions of the host.
  mount(el, { shot, pose, eyes, shadow = 0.26 }) {
    if (this.host?.el === el) return;
    if (this.host) this.resizer.unobserve(this.host.el);
    this.host = { el, shotFn: shot, shot: null };
    this.shadow = shadow; this.setShadow(1);
    this.pointer.x = this.pointer.y = 0;
    el.append(this.renderer.domElement);
    this.robot.setPose(pose, eyes);
    this.resizer.observe(el);
    this.resize();
  }

  setShadow(k) { this.floor.material.opacity = this.shadow * k; } // 1 standing, 0 in the air
  setVisible(v) { this.visible = v; this.request(); }
  setZoom(z) {
    this.zoom = z;
    this.robot.face.power = 1 - clamp((z - 0.32) / 0.3, 0, 1); // eyes fade as we enter the visor
    this.request();
  }
  pose(name, eyes) { this.robot.setPose(name, eyes); this.request(); }
  poke() { this.robot.poke(); this.request(); }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.host.el;
    if (!w || !h) return;
    this.w = w; this.h = h;
    this.host.shot = this.host.shotFn(w, h);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 2 : 1.75));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.draw(0); this.request();
  }

  request() {
    if (this.frameId || !this.visible || document.hidden) return;
    this.clock = performance.now();
    this.frameId = requestAnimationFrame(this.loop);
  }

  loop = (now) => {
    this.frameId = 0;
    if (!this.visible || document.hidden) return;
    const dt = clamp((now - this.clock) / 1000, 0, 0.05);
    this.clock = now;
    if (this.still) {
      // Reduced motion: settle into the pose, draw once, stop.
      this.robot.face.blinkAt = Infinity;
      for (let i = 0; i < 90; i++) this.robot.update(this.robot.waveUntil + 1 + i * 0.05, 0.05);
      this.draw(0);
      return;
    }
    this.draw(dt);
    this.frameId = requestAnimationFrame(this.loop);
  };

  draw(dt) {
    if (!this.host?.shot) return;
    this.t += dt;
    const { robot, camera } = this, s = this.host.shot;
    const k = 1 - Math.exp(-dt * 5), z = smooth(clamp(this.zoom, 0, 1)), centre = Math.min(1, z * 2);
    if (!this.still) {
      robot.look.x = lerp(robot.look.x, this.pointer.x, k);
      robot.look.y = lerp(robot.look.y, this.pointer.y, k);
      robot.facing = Math.min(1, z * 1.8);
      robot.update(this.t, dt);
    }
    this.enter = Math.min(1, this.enter + dt / 1.1);
    const drop = (1 - this.enter) ** 4;

    // Frame the robot; as zoom goes to 1, travel into the visor.
    robot.root.updateMatrixWorld(true);
    robot.visorCenter(this.focus);
    const dist = ROBOT_H / (s.h * (9 / s.h) ** z) / SPAN;
    const fx = this.focus.x * z, fy = lerp(ROBOT_H / 2, this.focus.y, z), fz = this.focus.z * z;
    camera.position.set(fx, fy + dist * 0.045 * (1 - z), fz + dist);
    camera.lookAt(fx, fy, fz);
    const cx = lerp(s.x, 0.5, centre), cy = lerp(s.y + drop * 0.9, 0.5, centre);
    camera.setViewOffset(this.w, this.h, (0.5 - cx) * this.w, (0.5 - cy) * this.h, this.w, this.h);
    this.renderer.render(this.scene, camera);
  }
}
