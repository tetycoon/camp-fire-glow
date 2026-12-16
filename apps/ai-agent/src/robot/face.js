// The visor is a small screen. Everything the robot "expresses" is drawn here
// on a 2D canvas that becomes the visor's emissive texture.
import { CanvasTexture, SRGBColorSpace } from 'three';

const SIZE = 512;
const INK = '#eaf6ff';

function pill(c, x, y, rx, ry) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill();
}
function arc(c, x, y, w, bend) {
  c.lineWidth = 19; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + bend * 1.6, x + w, y); c.stroke();
}
const eyes = {
  open: (c, x) => pill(c, x, 0, 24, 37),
  happy: (c, x) => arc(c, x, 8, 40, -44),
  scan: (c, x) => pill(c, x, 0, 30, 17),
  wide: (c, x) => pill(c, x, 0, 27, 38),
  soft: (c, x) => arc(c, x, -6, 34, 22),
};

export class Face {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = this.canvas.height = SIZE;
    this.ctx = this.canvas.getContext('2d');
    this.texture = new CanvasTexture(this.canvas);
    this.texture.colorSpace = SRGBColorSpace;
    this.texture.anisotropy = 4;
    this.mode = 'open'; this.next = null;
    this.lid = 1; this.closing = false; this.blinkAt = 2;
    this.x = 0; this.y = 0;
  }

  // A new expression always arrives through a blink.
  set(mode) {
    if (mode === (this.next ?? this.mode)) return;
    this.next = mode; this.closing = true;
  }

  update(t, dt, look) {
    if (t > this.blinkAt) {
      this.closing = true;
      this.blinkAt = t + 2.4 + Math.random() * 3.4;
    }
    if (this.closing) {
      this.lid -= dt * 11;
      if (this.lid <= 0.05) {
        this.lid = 0.05; this.closing = false;
        if (this.next) { this.mode = this.next; this.next = null; }
      }
    } else if (this.lid < 1) this.lid = Math.min(1, this.lid + dt * 9);

    const k = 1 - Math.exp(-dt * 9), scanning = this.mode === 'scan';
    this.x += (look.x * 34 + (scanning ? Math.sin(t * 4.2) * 34 : 0) - this.x) * k;
    this.y += (look.y * 26 + (scanning ? 24 : 0) - this.y) * k;
    this.draw();
  }

  draw() {
    const c = this.ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1; c.shadowBlur = 0;
    c.fillStyle = '#000'; c.fillRect(0, 0, SIZE, SIZE);
    this.texture.needsUpdate = true;
    c.fillStyle = c.strokeStyle = INK; c.lineCap = c.lineJoin = 'round';
    c.shadowColor = '#64b5f6'; c.shadowBlur = 26;
    c.translate(SIZE / 2 + this.x, SIZE / 2 + 34 + this.y);
    c.scale(1, this.lid);
    for (const x of [-62, 62]) eyes[this.mode](c, x);
  }
}
