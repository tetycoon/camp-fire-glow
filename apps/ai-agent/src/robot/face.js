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
function line(c, ...p) {
  c.beginPath(); c.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.stroke();
}

const eyes = {
  open: (c, x) => pill(c, x, 0, 24, 37),
  happy: (c, x) => arc(c, x, 8, 40, -44),
  scan: (c, x) => pill(c, x, 0, 30, 17),
  wide: (c, x) => pill(c, x, 0, 27, 38),
  soft: (c, x) => arc(c, x, -6, 34, 22),
};

// One symbol per agent part, shown in the "five parts" section.
const symbols = {
  goal(c, t) {
    c.lineWidth = 15;
    [112, 66].forEach((r, i) => { c.beginPath(); c.arc(0, 0, r + Math.sin(t * 2.4 - i) * 4, 0, 7); c.stroke(); });
    pill(c, 0, 0, 24, 24);
  },
  instructions(c, t) {
    c.lineWidth = 17;
    [1, 0.7, 1, 0.45].forEach((w, i) => {
      const k = Math.min(1, Math.max(0.03, t * 1.7 - i * 0.5));
      line(c, -105, -72 + i * 48, -105 + 210 * w * k, -72 + i * 48);
    });
  },
  knowledge(c, t) {
    c.lineWidth = 15;
    const b = Math.sin(t * 2) * 4;
    c.beginPath();
    c.moveTo(0, -58); c.quadraticCurveTo(-55, -92 - b, -118, -70 - b); c.lineTo(-118, 64 - b);
    c.quadraticCurveTo(-55, 44 - b, 0, 78); c.quadraticCurveTo(55, 44 - b, 118, 64 - b);
    c.lineTo(118, -70 - b); c.quadraticCurveTo(55, -92 - b, 0, -58); c.closePath(); c.stroke();
    line(c, 0, -58, 0, 78);
  },
  // A plug and socket coming together
  tools(c, t) {
    c.lineWidth = 15;
    const g = 9 + Math.sin(t * 2.6) * 9;
    c.beginPath(); c.roundRect(-122 - g, -46, 92, 92, 26); c.stroke();
    c.beginPath(); c.roundRect(30 + g, -46, 92, 92, 26); c.stroke();
    line(c, -30 - g, -20, -4 - g, -20); line(c, -30 - g, 20, -4 - g, 20);
  },
  review(c, t) {
    c.lineWidth = 25;
    const k = Math.min(1, t * 2);
    const a = Math.min(1, k * 2.6), b = Math.max(0, (k - 0.385) / 0.615);
    line(c, -86, 6, -86 + 62 * a, 6 + 62 * a);
    if (b > 0) line(c, -24, 68, -24 + 116 * b, 68 - 134 * b);
  },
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
    this.lid = 1; this.closing = false; this.blinkAt = 2; this.symbolStart = 0;
    this.x = 0; this.y = 0; this.power = 1;
  }

  // A new expression always arrives through a blink.
  set(mode) {
    if (mode === (this.next ?? this.mode)) return;
    this.next = mode; this.closing = true;
  }

  update(t, dt, look) {
    if (t > this.blinkAt) {
      this.closing = !symbols[this.mode];
      this.blinkAt = t + 2.4 + Math.random() * 3.4;
    }
    if (this.closing) {
      this.lid -= dt * 11;
      if (this.lid <= 0.05) {
        this.lid = 0.05; this.closing = false;
        if (this.next) { this.mode = this.next; this.next = null; this.symbolStart = t; }
      }
    } else if (this.lid < 1) this.lid = Math.min(1, this.lid + dt * 9);

    const k = 1 - Math.exp(-dt * 9), scanning = this.mode === 'scan';
    this.x += (look.x * 34 + (scanning ? Math.sin(t * 4.2) * 34 : 0) - this.x) * k;
    this.y += (look.y * 26 + (scanning ? 24 : 0) - this.y) * k;
    this.draw(t);
  }

  draw(t) {
    const c = this.ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1; c.shadowBlur = 0;
    c.fillStyle = '#000'; c.fillRect(0, 0, SIZE, SIZE);
    this.texture.needsUpdate = true;
    if (this.power <= 0.01) return;
    c.globalAlpha = this.power;
    c.fillStyle = c.strokeStyle = INK; c.lineCap = c.lineJoin = 'round';
    c.shadowColor = '#64b5f6'; c.shadowBlur = 26;
    const symbol = symbols[this.mode];
    if (symbol) {
      c.translate(SIZE / 2 + this.x * 0.5, SIZE / 2 + this.y * 0.5);
      c.scale(1, this.lid);
      symbol(c, t - this.symbolStart);
    } else {
      c.translate(SIZE / 2 + this.x, SIZE / 2 + 34 + this.y);
      c.scale(1, this.lid);
      for (const x of [-62, 62]) eyes[this.mode](c, x);
    }
  }
}
