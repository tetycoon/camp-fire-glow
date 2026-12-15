// The pictures the assistant "creates" on the laptop. Drawn by code, once each,
// so there are no extra image files to download. Drawing is slow, so this whole
// file runs as a web worker: ask it for a name, it answers with the pictures.
const ART_W = 912, ART_H = 496;

function random(seed) {
  return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
}
function canvas(w = ART_W, h = ART_H) {
  const c = new OffscreenCanvas(w, h);
  return [c, c.getContext('2d', { willReadFrequently: true })]; // drawn by the CPU, off the graphics queue
}
const fade = (g, stops) => { stops.forEach(([at, color]) => g.addColorStop(at, color)); return g; };

// A ridge line: midpoint displacement, rougher for nearer mountains.
function ridge(rnd, height, rough) {
  let pts = [rnd(), rnd()];
  for (let amp = 1; pts.length < 260; amp *= rough) {
    pts = pts.flatMap((p, i) => (i === pts.length - 1 ? [p] : [p, (p + pts[i + 1]) / 2 + (rnd() - 0.5) * amp]));
  }
  const lo = Math.min(...pts), hi = Math.max(...pts);
  return pts.map((p) => ((p - lo) / (hi - lo)) * height);
}

function lake() {
  const [c, x] = canvas(), w = ART_W, h = ART_H, rnd = random(42), shore = h * 0.6, sun = { x: w * 0.63, y: h * 0.42 };
  x.fillStyle = fade(x.createLinearGradient(0, 0, 0, shore), [[0, '#1b2a5c'], [0.38, '#5f5b9a'], [0.68, '#ee8f86'], [0.88, '#ffc98f'], [1, '#ffe6b8']]);
  x.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(255,255,255,${rnd() * 0.6})`; x.fillRect(rnd() * w, rnd() * h * 0.24, 1.6, 1.6); }
  x.fillStyle = fade(x.createRadialGradient(sun.x, sun.y, 0, sun.x, sun.y, h * 0.6), [[0, '#fffbe6'], [0.055, '#fff3c4'], [0.075, '#ffdf9ac0'], [0.35, '#ffb37a50'], [1, '#ffb37a00']]);
  x.fillRect(0, 0, w, shore);
  [['#b98aa9', 0.27, 0.5], ['#8a6f9f', 0.235, 0.54], ['#5c568c', 0.18, 0.56], ['#333e6e', 0.115, 0.58]].forEach(([color, tall, rough], i) => {
    const line = ridge(rnd, h * tall, rough);
    x.beginPath(); x.moveTo(0, shore);
    line.forEach((y, k) => x.lineTo((k / (line.length - 1)) * w, shore - y - h * 0.015));
    x.lineTo(w, shore); x.closePath(); x.fillStyle = color; x.fill();
    if (i < 3) { // mist settling between the ranges
      x.fillStyle = fade(x.createLinearGradient(0, shore - h * 0.13, 0, shore), [[0, '#ffd9c000'], [1, '#ffdcc488']]);
      x.fillRect(0, shore - h * 0.13, w, h * 0.13);
    }
  });
  // The lake mirrors what is above it, in slightly shifted strips
  const [copy, cx] = canvas(); cx.drawImage(c, 0, 0);
  for (let y = 0; y < h - shore; y += 2) {
    const from = shore - 2 - y * 1.35, shift = Math.sin(y * 0.45) * (1 + y * 0.035);
    if (from > 0) x.drawImage(copy, 0, from, w, 2, shift - 8, shore + y, w + 16, 2.4);
  }
  x.fillStyle = fade(x.createLinearGradient(0, shore, 0, h), [[0, '#2a3a7030'], [1, '#111c44d8']]); x.fillRect(0, shore, w, h - shore);
  for (let i = 0; i < 90; i++) {
    const k = rnd(), y = shore + 4 + k * (h - shore) * 0.9, len = 8 + rnd() * 46 * (0.4 + k);
    x.fillStyle = `rgba(255,226,170,${0.5 * (1 - k)})`; x.fillRect(sun.x - len / 2 + (rnd() - 0.5) * 70 * (0.3 + k), y, len, 1.5);
  }
  // Pines on both banks
  const pine = (px, base, tall) => {
    x.beginPath(); x.moveTo(px, base - tall);
    for (let i = 1; i <= 9; i++) { const y = base - tall + (tall * i) / 9, r = tall * 0.026 * i; x.lineTo(px + r, y); x.lineTo(px + r * 0.45, y - 2); }
    for (let i = 9; i >= 1; i--) { const y = base - tall + (tall * i) / 9, r = tall * 0.026 * i; x.lineTo(px - r * 0.45, y - 2); x.lineTo(px - r, y); }
    x.closePath(); x.fill();
  };
  x.fillStyle = '#0c1533';
  for (let i = 0; i < 13; i++) pine(i * 17 - 8 + rnd() * 8, h + 6, h * (0.62 - i * 0.036) * (0.8 + rnd() * 0.3));
  for (let i = 0; i < 9; i++) pine(w - i * 19 + 6 - rnd() * 8, h + 6, h * (0.46 - i * 0.035) * (0.8 + rnd() * 0.3));
  return c;
}

function ribbons() {
  const [c, x] = canvas(), w = ART_W, h = ART_H;
  x.fillStyle = fade(x.createLinearGradient(0, 0, w, h), [[0, '#0a0826'], [0.5, '#10123d'], [1, '#050a1e']]); x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'lighter';
  const band = (count, mid, spread, phase, colors, alpha) => {
    for (let k = 0; k < count; k++) {
      const u = k / count;
      x.beginPath();
      for (let px = -10; px <= w + 10; px += 8) {
        const t = px / w, twist = Math.sin(t * 5.2 + phase + u * 1.5);
        const y = h * (mid + 0.17 * Math.sin(t * 3.6 + phase) + spread * (u - 0.5) * twist + 0.035 * Math.sin(t * 9 + u * 5 + phase));
        if (px < 0) x.moveTo(px, y); else x.lineTo(px, y);
      }
      x.strokeStyle = fade(x.createLinearGradient(0, 0, w, 0), colors.map((col, i) => [i / (colors.length - 1), col]));
      x.globalAlpha = alpha * (0.35 + 0.65 * Math.sin(u * Math.PI)); x.lineWidth = 1.3; x.stroke();
    }
  };
  band(130, 0.6, 0.62, 0.4, ['#2b50ff', '#22c7ff', '#7d5cff', '#ff4fa3'], 0.3);
  band(110, 0.42, 0.46, 2.3, ['#ff5fa8', '#ff9d5c', '#ffd27a', '#39d3ff'], 0.27);
  band(60, 0.52, 0.2, 4.1, ['#8fe9ff', '#ffffff', '#b59bff', '#8fe9ff'], 0.2);
  const rnd = random(7);
  for (let i = 0; i < 60; i++) {
    const px = rnd() * w, py = rnd() * h, r = 1 + rnd() * 5;
    x.globalAlpha = 0.5; x.fillStyle = fade(x.createRadialGradient(px, py, 0, px, py, r), [[0, '#dff4ff'], [1, '#7fb6ff00']]); x.fillRect(px - r, py - r, r * 2, r * 2);
  }
  return c;
}

// The loading ring: blue to violet to pink, fading out at its tail. As a ready
// picture it only has to be turned, which costs next to nothing.
function ring() {
  const size = 232, [c, x] = canvas(size, size), stops = [[53, 196, 255], [122, 108, 255], [255, 119, 200]];
  x.lineWidth = 20;
  for (let i = 0; i < 300; i++) {
    const k = i / 299, at = k * 2, n = Math.min(1, Math.floor(at)), f = at - n;
    const rgb = stops[n].map((v, j) => Math.round(v + (stops[n + 1][j] - v) * f));
    x.strokeStyle = `rgba(${rgb},${Math.min(1, k * 5, (1 - k) * 8)})`;
    x.beginPath(); x.arc(size / 2, size / 2, size / 2 - 12, k * 5.7, k * 5.7 + 0.021); x.stroke();
  }
  return c;
}

// Coarse copies of a picture. Showing them from rough to fine looks like the
// image forming out of noise.
function steps(full) {
  return [7, 14, 28, 60, 130].map((w) => {
    const [c, x] = canvas(w, Math.round((w * ART_H) / ART_W));
    x.imageSmoothingQuality = 'high'; x.drawImage(full, 0, 0, c.width, c.height);
    return c;
  }).concat(full);
}

const pictures = { lake, ribbons };
onmessage = ({ data: name }) => {
  const set = (name === 'ring' ? [ring()] : steps(pictures[name]())).map((c) => c.transferToImageBitmap());
  postMessage({ name, set }, set);
};
