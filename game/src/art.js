// Painted scenes and characters for "Miso and the Missing Mooncake".
// Everything is drawn with canvas paths at draw time: no image files, no network,
// so the game plays offline from its own folder. Logical stage is 1280 x 720;
// the bottom 92px sit behind the verb / inventory bar.

export const W = 1280, H = 720;

function grad(c, x0, y0, x1, y1, stops) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function ell(c, x, y, rx, ry, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
}
function glow(c, x, y, r, color, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save(); c.globalAlpha = a; c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
// Deterministic pseudo-random from a seed, so stars / blossoms never shimmer.
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function drawStars(c, n, seed, ymax, t) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = r() * ymax, s = 0.8 + r() * 1.9, p = r() * 6.28;
    c.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * 0.7 + p));
    c.fillStyle = '#fff6da';
    c.beginPath(); c.arc(x, y, s, 0, 6.29); c.fill();
  }
  c.globalAlpha = 1;
}

export function drawMoon(c, x, y, r) {
  glow(c, x, y, r * 3.4, 'rgba(255,232,170,0.55)', 0.8);
  c.fillStyle = '#ffedb8'; c.beginPath(); c.arc(x, y, r, 0, 6.29); c.fill();
  c.fillStyle = 'rgba(232,196,120,0.5)';
  for (const [dx, dy, cr] of [[-0.35, -0.2, 0.16], [0.3, 0.25, 0.12], [0.05, -0.45, 0.09], [-0.15, 0.4, 0.1]]) {
    c.beginPath(); c.arc(x + dx * r, y + dy * r, cr * r, 0, 6.29); c.fill();
  }
  c.strokeStyle = 'rgba(214,164,84,0.8)'; c.lineWidth = 2;
  c.beginPath(); c.arc(x, y, r, 0, 6.29); c.stroke();
}

function lantern(c, x, y, s, t, hue = '#ff9d4d') {
  const sway = Math.sin(t * 0.9 + x * 0.01) * 4;
  c.strokeStyle = 'rgba(60,37,19,0.9)'; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(x, y - 90 * s); c.lineTo(x + sway, y - 26 * s); c.stroke();
  glow(c, x + sway, y, 74 * s, 'rgba(255,170,80,0.5)', 0.75 + 0.15 * Math.sin(t * 3 + x));
  c.save(); c.translate(x + sway, y);
  const g = grad(c, 0, -30 * s, 0, 30 * s, [[0, '#ffd98f'], [0.5, hue], [1, '#d96f2e']]);
  c.fillStyle = g; ell(c, 0, 0, 27 * s, 31 * s); c.fill();
  c.strokeStyle = 'rgba(146,64,24,0.65)'; c.lineWidth = 1.6;
  for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) {
    c.beginPath(); c.ellipse(0, 0, Math.max(2, 27 * s * Math.cos(k * 1.35)), 31 * s, 0, 0, 6.29); c.stroke();
  }
  c.fillStyle = '#7a3c1c';
  rr(c, -11 * s, -36 * s, 22 * s, 8 * s, 3 * s); c.fill();
  rr(c, -11 * s, 28 * s, 22 * s, 8 * s, 3 * s); c.fill();
  c.strokeStyle = '#c24b3f'; c.lineWidth = 2.4 * s;
  c.beginPath(); c.moveTo(0, 36 * s); c.lineTo(0, 52 * s); c.stroke();
  c.fillStyle = '#c24b3f'; ell(c, 0, 56 * s, 4.5 * s, 7 * s); c.fill();
  c.restore();
}

function jar(c, x, y, s, body, lid) {
  c.fillStyle = body; rr(c, x - 17 * s, y - 34 * s, 34 * s, 40 * s, 9 * s); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.28)'; rr(c, x - 12 * s, y - 29 * s, 8 * s, 30 * s, 4 * s); c.fill();
  c.fillStyle = lid; rr(c, x - 19 * s, y - 42 * s, 38 * s, 11 * s, 4 * s); c.fill();
}

function planks(c, y0, colA, colB) {
  c.fillStyle = grad(c, 0, y0, 0, H, [[0, colA], [1, colB]]);
  c.fillRect(0, y0, W, H - y0);
  c.strokeStyle = 'rgba(40,22,10,0.35)'; c.lineWidth = 2;
  for (let y = y0 + 26; y < H; y += 30) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  const r = rng(77);
  c.strokeStyle = 'rgba(40,22,10,0.22)';
  for (let i = 0; i < 26; i++) {
    const x = r() * W, y = y0 + 8 + r() * (H - y0 - 16);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40 + r() * 90, y); c.stroke();
  }
}

// ---------------------------------------------------------------- characters
export function drawMiso(c, x, feetY, s, dir, t, walking) {
  const bob = walking ? Math.abs(Math.sin(t * 11)) * 5 : Math.sin(t * 2.1) * 1.6;
  const y = feetY - bob;
  c.save(); c.translate(x, y); c.scale(dir * s, s);
  // shadow
  c.fillStyle = 'rgba(20,10,4,0.35)'; ell(c, 0, bob + 3, 44, 10); c.fill();
  // tail
  const tw = Math.sin(t * (walking ? 7 : 2.4)) * 0.35;
  c.strokeStyle = '#d98a3d'; c.lineWidth = 15; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-30, -52);
  c.quadraticCurveTo(-72, -58 + tw * 26, -66, -108 + tw * 30); c.stroke();
  c.strokeStyle = '#8a5426'; c.lineWidth = 15;
  c.beginPath(); c.moveTo(-67, -96 + tw * 30); c.lineTo(-66, -108 + tw * 30); c.stroke();
  // legs / feet
  const step = walking ? Math.sin(t * 11) * 15 : 0;
  c.fillStyle = '#c97c33';
  ell(c, -15 + step, -6, 15, 9); c.fill();
  ell(c, 17 - step, -6, 15, 9); c.fill();
  c.fillStyle = '#fff3da';
  ell(c, -15 + step, -4, 10, 6); c.fill();
  ell(c, 17 - step, -4, 10, 6); c.fill();
  // body: round tabby in a teal detective coat
  const bg = grad(c, 0, -128, 0, -8, [[0, '#f0a856'], [1, '#d98a3d']]);
  c.fillStyle = bg; ell(c, 0, -66, 43, 62); c.fill();
  c.fillStyle = '#2e7d74'; // coat
  c.beginPath();
  c.moveTo(-43, -96); c.quadraticCurveTo(-46, -30, -30, -8);
  c.lineTo(30, -8); c.quadraticCurveTo(46, -30, 43, -96);
  c.quadraticCurveTo(20, -78, 0, -80); c.quadraticCurveTo(-20, -78, -43, -96);
  c.closePath(); c.fill();
  c.fillStyle = '#fff3da'; ell(c, 0, -46, 19, 32); c.fill(); // cream belly
  c.fillStyle = '#e8a13a'; // coat buttons
  for (const by of [-64, -44, -24]) { c.beginPath(); c.arc(24, by, 4, 0, 6.29); c.fill(); }
  // arms: far arm swings, near arm holds the magnifying glass up
  c.strokeStyle = '#25665e'; c.lineWidth = 17;
  c.beginPath(); c.moveTo(-34, -92);
  c.lineTo(-46, -52 + (walking ? -step * 0.7 : Math.sin(t * 2.1) * 3)); c.stroke();
  c.strokeStyle = '#2e7d74';
  c.beginPath(); c.moveTo(34, -92); c.lineTo(56, -66); c.stroke();
  c.fillStyle = '#fff3da'; c.beginPath(); c.arc(58, -64, 10, 0, 6.29); c.fill();
  // magnifying glass
  c.save(); c.translate(72, -88); c.rotate(0.5);
  c.strokeStyle = '#7a4e2c'; c.lineWidth = 7; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 16); c.lineTo(0, 34); c.stroke();
  c.fillStyle = 'rgba(190,230,255,0.4)'; c.beginPath(); c.arc(0, 0, 19, 0, 6.29); c.fill();
  c.strokeStyle = '#c9973f'; c.lineWidth = 5;
  c.beginPath(); c.arc(0, 0, 19, 0, 6.29); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 3.4;
  c.beginPath(); c.arc(0, 0, 13, Math.PI * 1.05, Math.PI * 1.45); c.stroke();
  c.restore();
  // head
  const hy = -152;
  c.fillStyle = '#f0a856';
  for (const sx of [-1, 1]) { // ears
    c.beginPath();
    c.moveTo(sx * 16, hy - 26); c.lineTo(sx * 40, hy - 62); c.lineTo(sx * 46, hy - 14);
    c.closePath(); c.fill();
    c.fillStyle = '#f6b8a0';
    c.beginPath();
    c.moveTo(sx * 24, hy - 28); c.lineTo(sx * 37, hy - 50); c.lineTo(sx * 40, hy - 20);
    c.closePath(); c.fill();
    c.fillStyle = '#f0a856';
  }
  c.fillStyle = grad(c, 0, hy - 48, 0, hy + 46, [[0, '#f6b264'], [1, '#e89a45']]);
  ell(c, 0, hy, 50, 45); c.fill();
  // tabby stripes
  c.strokeStyle = 'rgba(138,84,38,0.75)'; c.lineWidth = 4.5; c.lineCap = 'round';
  for (const dx of [-16, 0, 16]) {
    c.beginPath(); c.moveTo(dx, hy - 44); c.lineTo(dx * 0.8, hy - 30); c.stroke();
  }
  for (const sx of [-1, 1]) {
    c.beginPath(); c.moveTo(sx * 47, hy - 4); c.lineTo(sx * 34, hy - 1); c.stroke();
    c.beginPath(); c.moveTo(sx * 46, hy + 10); c.lineTo(sx * 34, hy + 11); c.stroke();
  }
  // cream muzzle
  c.fillStyle = '#fff3da'; ell(c, 6, hy + 22, 27, 19); c.fill();
  // eyes (blink)
  const blink = (t % 3.7) > 3.55;
  for (const ex of [-17, 21]) {
    if (blink) {
      c.strokeStyle = '#5a3a22'; c.lineWidth = 3.4;
      c.beginPath(); c.moveTo(ex - 8, hy - 6); c.lineTo(ex + 8, hy - 6); c.stroke();
    } else {
      c.fillStyle = '#fff'; ell(c, ex, hy - 7, 10.5, 12); c.fill();
      c.fillStyle = '#3f7d4e'; ell(c, ex + 2, hy - 6, 6.4, 8.6); c.fill();
      c.fillStyle = '#1d1409'; ell(c, ex + 2, hy - 6, 2.8, 6.4); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + 4.5, hy - 10, 2.2, 0, 6.29); c.fill();
    }
  }
  // nose + mouth + whiskers
  c.fillStyle = '#e2715f';
  c.beginPath(); c.moveTo(1, hy + 13); c.lineTo(13, hy + 13); c.lineTo(7, hy + 20); c.closePath(); c.fill();
  c.strokeStyle = '#8a5426'; c.lineWidth = 2.6;
  c.beginPath(); c.moveTo(7, hy + 20); c.quadraticCurveTo(7, hy + 27, -1, hy + 27); c.stroke();
  c.beginPath(); c.moveTo(7, hy + 20); c.quadraticCurveTo(7, hy + 27, 15, hy + 27); c.stroke();
  c.strokeStyle = 'rgba(255,250,238,0.9)'; c.lineWidth = 2;
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) {
    c.beginPath(); c.moveTo(sx * 26 + 6, hy + 14 + i * 6);
    c.lineTo(sx * 62 + 6, hy + 8 + i * 8); c.stroke();
  }
  // detective cap
  c.fillStyle = '#6b4a2f';
  c.beginPath(); c.ellipse(0, hy - 38, 47, 17, 0, Math.PI, 0); c.fill();
  rr(c, -47, hy - 42, 94, 10, 5); c.fill();
  c.fillStyle = '#54381f'; ell(c, 30, hy - 33, 30, 7.5); c.fill(); // brim
  c.fillStyle = '#e8a13a'; c.beginPath(); c.arc(0, hy - 40, 6, 0, 6.29); c.fill();
  // scarf
  c.fillStyle = '#c24b3f'; rr(c, -34, hy + 40, 68, 15, 7); c.fill();
  c.beginPath(); c.moveTo(-30, hy + 52); c.lineTo(-44, hy + 92 + Math.sin(t * 2.6) * 4);
  c.lineTo(-16, hy + 88); c.lineTo(-12, hy + 54); c.closePath(); c.fill();
  c.restore();
}

export function drawOwl(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const bob = Math.sin(t * 1.6) * 2;
  c.translate(0, bob);
  c.fillStyle = '#8a6a9e'; ell(c, 0, 0, 52, 66); c.fill();            // body
  c.fillStyle = '#e9dcf5'; ell(c, 0, 22, 34, 42); c.fill();            // belly
  c.strokeStyle = 'rgba(90,60,110,0.5)'; c.lineWidth = 3;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 6 + i * 18, 20 - i * 3, 0.3, Math.PI - 0.3); c.stroke(); }
  c.fillStyle = '#75578c';                                              // wings
  ell(c, -50, 6, 17, 44, 0.25); c.fill();
  ell(c, 50, 6, 17, 44, -0.25); c.fill();
  // shawl
  c.fillStyle = '#c24b3f';
  c.beginPath(); c.moveTo(-52, -34); c.quadraticCurveTo(0, -8, 52, -34);
  c.quadraticCurveTo(40, 6, 0, 12); c.quadraticCurveTo(-40, 6, -52, -34); c.fill();
  c.fillStyle = '#ffd98f';
  for (const dx of [-30, -10, 10, 30]) { c.beginPath(); c.arc(dx, -16 + Math.abs(dx) * 0.22, 3.4, 0, 6.29); c.fill(); }
  // head
  c.fillStyle = '#9a7ab0'; ell(c, 0, -66, 47, 42); c.fill();
  for (const sx of [-1, 1]) { // ear tufts
    c.beginPath(); c.moveTo(sx * 26, -96); c.lineTo(sx * 46, -122); c.lineTo(sx * 47, -86);
    c.closePath(); c.fill();
  }
  c.fillStyle = '#f3e9fb'; // face discs
  ell(c, -19, -68, 21, 24); c.fill(); ell(c, 19, -68, 21, 24); c.fill();
  const blink = (t % 4.3) > 4.14;
  for (const ex of [-19, 19]) {
    if (blink) {
      c.strokeStyle = '#4a3560'; c.lineWidth = 3.4;
      c.beginPath(); c.moveTo(ex - 9, -68); c.lineTo(ex + 9, -68); c.stroke();
    } else {
      c.fillStyle = '#2b1d3a'; c.beginPath(); c.arc(ex, -68, 8.5, 0, 6.29); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + 3, -71.5, 2.8, 0, 6.29); c.fill();
    }
  }
  // round glasses
  c.strokeStyle = '#c9973f'; c.lineWidth = 3.6;
  c.beginPath(); c.arc(-19, -68, 17, 0, 6.29); c.stroke();
  c.beginPath(); c.arc(19, -68, 17, 0, 6.29); c.stroke();
  c.beginPath(); c.moveTo(-2, -70); c.lineTo(2, -70); c.stroke();
  // beak + blush + bun
  c.fillStyle = '#e8a13a';
  c.beginPath(); c.moveTo(-7, -52); c.lineTo(7, -52); c.lineTo(0, -40); c.closePath(); c.fill();
  c.fillStyle = 'rgba(240,150,150,0.55)';
  ell(c, -36, -50, 8, 5); c.fill(); ell(c, 36, -50, 8, 5); c.fill();
  c.fillStyle = '#cfd6e4'; c.beginPath(); c.arc(0, -108, 15, 0, 6.29); c.fill();
  c.strokeStyle = '#c24b3f'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(0, -122); c.lineTo(14, -134); c.stroke();
  c.fillStyle = '#e8a13a'; c.beginPath(); c.arc(15, -135, 5, 0, 6.29); c.fill();
  // feet on perch
  c.strokeStyle = '#e8a13a'; c.lineWidth = 5; c.lineCap = 'round';
  for (const fx of [-18, 18]) {
    c.beginPath(); c.moveTo(fx, 62); c.lineTo(fx, 74); c.stroke();
    c.beginPath(); c.moveTo(fx - 8, 76); c.lineTo(fx + 8, 76); c.stroke();
  }
  c.restore();
}

export function drawMouse(c, x, y, s, t, happy) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const bob = Math.sin(t * 3.2) * 1.6;
  c.translate(0, bob);
  c.strokeStyle = '#d9a0a8'; c.lineWidth = 5; c.lineCap = 'round'; // tail
  c.beginPath(); c.moveTo(-24, 8);
  c.quadraticCurveTo(-52, 12, -58, -8 + Math.sin(t * 2.6) * 5); c.stroke();
  c.fillStyle = '#a8b0c0'; ell(c, 0, 0, 30, 25); c.fill();          // body
  c.fillStyle = '#eef1f7'; ell(c, 8, 8, 18, 15); c.fill();          // belly
  for (const ex of [-14, 6]) {                                       // ears
    c.fillStyle = '#a8b0c0'; c.beginPath(); c.arc(ex, -26, 13, 0, 6.29); c.fill();
    c.fillStyle = '#f6c3cd'; c.beginPath(); c.arc(ex, -26, 7.5, 0, 6.29); c.fill();
  }
  c.fillStyle = '#b6becc'; ell(c, 20, -12, 21, 17); c.fill();       // head
  c.fillStyle = '#2b1d12'; c.beginPath(); c.arc(27, -16, 3.6, 0, 6.29); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(28.4, -17.4, 1.3, 0, 6.29); c.fill();
  c.fillStyle = '#e2718a'; c.beginPath(); c.arc(41, -9, 4, 0, 6.29); c.fill(); // nose
  c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.moveTo(36, -8 + i * 3.4); c.lineTo(58, -13 + i * 5); c.stroke();
  }
  if (happy) { // holding a honey dipper, delighted
    c.strokeStyle = '#8a9ab0'; c.lineWidth = 8;
    c.beginPath(); c.moveTo(16, 6); c.lineTo(34, -14); c.stroke();
    c.strokeStyle = '#a06a30'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(34, -14); c.lineTo(42, -30); c.stroke();
    c.fillStyle = '#f2b33d'; ell(c, 44, -36, 8, 10); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.5)'; ell(c, 41, -40, 2.6, 4); c.fill();
  }
  c.restore();
}

export function drawRaccoon(c, x, y, s, t, peek) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const bob = Math.sin(t * 1.9) * 2.4;
  c.translate(0, bob);
  // striped tail curling round the branch
  c.strokeStyle = '#7d8798'; c.lineWidth = 21; c.lineCap = 'round';
  c.beginPath(); c.moveTo(38, 34); c.quadraticCurveTo(92, 44, 96, -6); c.stroke();
  c.strokeStyle = '#454e5e'; c.lineWidth = 21;
  for (const [tx, ty] of [[66, 42], [88, 26], [96, 2]]) {
    c.beginPath(); c.moveTo(tx - 4, ty + 7); c.lineTo(tx + 5, ty - 7); c.stroke();
  }
  c.fillStyle = '#8d97a8'; ell(c, 0, 12, 44, 48); c.fill();         // body
  c.fillStyle = '#e8ecf2'; ell(c, 0, 30, 27, 31); c.fill();         // belly
  c.fillStyle = '#7d8798';                                          // feet gripping
  ell(c, -26, 58, 15, 9); c.fill(); ell(c, 26, 58, 15, 9); c.fill();
  // head
  for (const sx of [-1, 1]) {
    c.fillStyle = '#8d97a8';
    c.beginPath(); c.moveTo(sx * 18, -66); c.lineTo(sx * 40, -96); c.lineTo(sx * 45, -56);
    c.closePath(); c.fill();
    c.fillStyle = '#f0d7da';
    c.beginPath(); c.moveTo(sx * 25, -66); c.lineTo(sx * 37, -84); c.lineTo(sx * 40, -60);
    c.closePath(); c.fill();
  }
  c.fillStyle = '#9aa4b4'; ell(c, 0, -44, 46, 40); c.fill();
  c.fillStyle = '#f4f6fa'; ell(c, 0, -28, 29, 22); c.fill();        // muzzle
  // bandit mask
  c.fillStyle = '#3c4454';
  c.beginPath();
  c.moveTo(-44, -56); c.quadraticCurveTo(-20, -70, 0, -58);
  c.quadraticCurveTo(20, -70, 44, -56);
  c.quadraticCurveTo(30, -34, 12, -40); c.quadraticCurveTo(0, -44, -12, -40);
  c.quadraticCurveTo(-30, -34, -44, -56);
  c.closePath(); c.fill();
  const blink = (t % 3.1) > 2.96;
  for (const ex of [-18, 18]) {
    if (blink) {
      c.strokeStyle = '#e8ecf2'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(ex - 7, -52); c.lineTo(ex + 7, -52); c.stroke();
    } else {
      c.fillStyle = '#fff'; ell(c, ex, -52, 8.6, 9.6); c.fill();
      c.fillStyle = '#241a10'; c.beginPath(); c.arc(ex + (peek ? 2.4 : 0), -51, 4.4, 0, 6.29); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + 2, -54.5, 1.7, 0, 6.29); c.fill();
    }
  }
  c.fillStyle = '#2b2430'; ell(c, 0, -32, 8, 6); c.fill();          // nose
  c.strokeStyle = '#5a6474'; c.lineWidth = 2.6;                     // worried mouth
  c.beginPath(); c.arc(0, -12, 8, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
  c.fillStyle = 'rgba(240,150,150,0.5)';
  ell(c, -34, -34, 8, 5); c.fill(); ell(c, 34, -34, 8, 5); c.fill();
  // paws clutching a small tin lid
  c.fillStyle = '#6d7789';
  ell(c, -30, 18, 12, 10); c.fill(); ell(c, 30, 18, 12, 10); c.fill();
  c.restore();
}

// ------------------------------------------------------------------- scenes
export function drawHall(c, t, st) {
  // warm plaster wall + wainscot
  c.fillStyle = grad(c, 0, 0, 0, 560, [[0, '#8a5a3a'], [0.55, '#a06a42'], [1, '#7c4f30']]);
  c.fillRect(0, 0, W, 560);
  c.fillStyle = 'rgba(255,220,170,0.07)';
  const r = rng(9);
  for (let i = 0; i < 40; i++) { ell(c, r() * W, r() * 520, 30 + r() * 70, 14 + r() * 26); c.fill(); }
  // beams
  c.fillStyle = '#4e3018';
  c.fillRect(0, 0, W, 34);
  for (const bx of [70, 430, 790, 1150]) c.fillRect(bx, 0, 30, 560);
  c.fillStyle = 'rgba(255,200,140,0.16)';
  for (const bx of [70, 430, 790, 1150]) c.fillRect(bx + 24, 0, 4, 560);
  // round moon window, centre
  const wx = 640, wy = 215;
  c.fillStyle = '#3c2513'; c.beginPath(); c.arc(wx, wy, 138, 0, 6.29); c.fill();
  c.save(); c.beginPath(); c.arc(wx, wy, 126, 0, 6.29); c.clip();
  c.fillStyle = grad(c, 0, wy - 126, 0, wy + 126, [[0, '#1c2450'], [0.7, '#2c3a72'], [1, '#46589a']]);
  c.fillRect(wx - 126, wy - 126, 252, 252);
  drawStars(c, 46, 31, 330, t);
  drawMoon(c, wx + 44, wy - 42, 40);
  c.fillStyle = '#232c52'; // rooftops silhouette
  c.beginPath(); c.moveTo(wx - 126, wy + 126); c.lineTo(wx - 126, wy + 74);
  c.lineTo(wx - 70, wy + 44); c.lineTo(wx - 16, wy + 74); c.lineTo(wx + 34, wy + 50);
  c.lineTo(wx + 84, wy + 78); c.lineTo(wx + 126, wy + 60); c.lineTo(wx + 126, wy + 126);
  c.closePath(); c.fill();
  c.fillStyle = '#ffd98f';
  for (const [lx, ly] of [[-88, 92], [-40, 84], [52, 90], [98, 84]]) c.fillRect(wx + lx, wy + ly, 9, 12);
  c.restore();
  c.strokeStyle = '#5a3a22'; c.lineWidth = 10;
  c.beginPath(); c.arc(wx, wy, 131, 0, 6.29); c.stroke();
  c.strokeStyle = 'rgba(90,58,34,0.85)'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(wx - 126, wy); c.lineTo(wx + 126, wy); c.stroke();
  c.beginPath(); c.moveTo(wx, wy - 126); c.lineTo(wx, wy + 126); c.stroke();
  // festival bunting
  for (const [x0, x1, sag] of [[100, 430, 56], [850, 1180, 56]]) {
    c.strokeStyle = 'rgba(60,37,19,0.8)'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(x0, 44);
    c.quadraticCurveTo((x0 + x1) / 2, 44 + sag * 2, x1, 44); c.stroke();
    const cols = ['#c24b3f', '#e8a13a', '#2e7d74', '#e2718a', '#7a9e43'];
    for (let i = 0; i < 9; i++) {
      const u = (i + 0.5) / 9;
      const px = x0 + (x1 - x0) * u;
      const py = 44 + sag * 2 * 2 * u * (1 - u);
      c.fillStyle = cols[i % cols.length];
      c.beginPath(); c.moveTo(px - 13, py); c.lineTo(px + 13, py); c.lineTo(px, py + 30);
      c.closePath(); c.fill();
    }
  }
  lantern(c, 265, 168, 1.05, t);
  lantern(c, 1015, 168, 1.05, t, '#ff8a5c');
  lantern(c, 640, 96, 0.8, t, '#ffb35c');
  // left: garden arch door with night showing through
  c.fillStyle = '#3c2513'; rr(c, 118, 268, 150, 292, 70); c.fill();
  c.save(); rr(c, 130, 280, 126, 280, 60); c.clip();
  c.fillStyle = grad(c, 0, 280, 0, 560, [[0, '#26305e'], [1, '#3d5a4a']]);
  c.fillRect(130, 280, 126, 280);
  drawMoon(c, 216, 330, 21);
  drawStars(c, 16, 55, 420, t);
  c.fillStyle = '#2c4a3a';
  ell(c, 150, 560, 70, 90); c.fill(); ell(c, 245, 570, 66, 100); c.fill();
  c.fillStyle = '#f6c3cd';
  const rb = rng(4);
  for (let i = 0; i < 22; i++) { c.beginPath(); c.arc(140 + rb() * 110, 440 + rb() * 110, 3.4, 0, 6.29); c.fill(); }
  c.restore();
  c.strokeStyle = '#5a3a22'; c.lineWidth = 7; rr(c, 124, 274, 138, 286, 64); c.stroke();
  c.fillStyle = '#ffd98f'; c.font = 'bold 17px Georgia'; c.textAlign = 'center';
  c.fillText('🌙 garden', 193, 306);
  // right: kitchen door, ajar with warm light
  c.fillStyle = '#3c2513'; rr(c, 1022, 268, 140, 292, 10); c.fill();
  c.fillStyle = grad(c, 1034, 0, 1150, 0, [[0, '#f7c873'], [1, '#c97c33']]);
  c.fillRect(1034, 280, 116, 280);
  c.fillStyle = '#7a4e2c'; // door swung open
  c.beginPath(); c.moveTo(1150, 280); c.lineTo(1216, 306); c.lineTo(1216, 560); c.lineTo(1150, 560);
  c.closePath(); c.fill();
  c.strokeStyle = 'rgba(60,37,19,0.6)'; c.lineWidth = 3;
  rr(c, 1162, 330, 40, 86, 6); c.stroke(); rr(c, 1162, 436, 40, 86, 6); c.stroke();
  c.fillStyle = '#e8a13a'; c.beginPath(); c.arc(1164, 428, 6, 0, 6.29); c.fill();
  c.fillStyle = '#ffd98f'; c.font = 'bold 17px Georgia';
  c.fillStyle = '#5a3a22'; c.fillText('kitchen →', 1092, 312);
  // shelves with tea jars, left of window
  for (const sy of [330, 408]) {
    c.fillStyle = '#5a3a22'; rr(c, 306, sy, 196, 12, 4); c.fill();
    c.fillStyle = '#3c2513'; c.fillRect(322, sy + 12, 10, 18); c.fillRect(476, sy + 12, 10, 18);
  }
  jar(c, 340, 330, 0.95, '#2e7d74', '#8a5426'); jar(c, 392, 330, 1.1, '#c24b3f', '#5a3a22');
  jar(c, 446, 330, 0.85, '#e8a13a', '#7a3c1c');
  jar(c, 348, 408, 0.85, '#7a9e43', '#5a3a22'); jar(c, 402, 408, 1.0, '#5a7fa6', '#3c2513');
  jar(c, 456, 408, 0.8, '#9a6ab0', '#5a3a22');
  // bookshelf right of window
  c.fillStyle = '#5a3a22'; rr(c, 782, 300, 168, 196, 8); c.fill();
  c.fillStyle = '#6e4729'; rr(c, 794, 312, 144, 172, 6); c.fill();
  const bookCols = ['#c24b3f', '#2e7d74', '#e8a13a', '#5a7fa6', '#9a6ab0', '#7a9e43', '#e2718a'];
  const rbook = rng(12);
  for (const shelfY of [392, 476]) {
    let bx = 802;
    while (bx < 918) {
      const bw = 13 + rbook() * 10, bh = 52 + rbook() * 16;
      c.fillStyle = bookCols[Math.floor(rbook() * bookCols.length)];
      rr(c, bx, shelfY - bh, bw, bh, 2.5); c.fill();
      c.fillStyle = 'rgba(255,246,227,0.75)'; c.fillRect(bx + 2.5, shelfY - bh + 8, bw - 5, 3.4);
      bx += bw + 3.5;
    }
    c.fillStyle = '#4e3018'; c.fillRect(794, shelfY, 144, 9);
  }
  // floor + rug
  planks(c, 560, '#8a5a34', '#5f3c20');
  c.fillStyle = '#9e3d34'; ell(c, 640, 604, 330, 44); c.fill();
  c.strokeStyle = '#e8a13a'; c.lineWidth = 4; ell(c, 640, 604, 306, 36); c.stroke();
  c.strokeStyle = 'rgba(255,217,143,0.7)'; c.lineWidth = 2.4; ell(c, 640, 604, 252, 27); c.stroke();
  c.fillStyle = '#ffd98f';
  for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(428 + i * 53, 604, 4.4, 0, 6.29); c.fill(); }
  if (!st.flags.keyTaken) { // brass key glinting at the rug's edge
    const gx = 872, gy = 596, gl = 0.6 + 0.4 * Math.sin(t * 4);
    glow(c, gx, gy, 30, 'rgba(255,215,120,0.8)', gl);
    c.strokeStyle = '#e8b13a'; c.lineWidth = 4.4; c.lineCap = 'round';
    c.beginPath(); c.arc(gx - 9, gy, 7.5, 0, 6.29); c.stroke();
    c.beginPath(); c.moveTo(gx - 2, gy); c.lineTo(gx + 17, gy); c.stroke();
    c.beginPath(); c.moveTo(gx + 11, gy); c.lineTo(gx + 11, gy + 7); c.stroke();
    c.beginPath(); c.moveTo(gx + 17, gy); c.lineTo(gx + 17, gy + 9); c.stroke();
  }
  // counter with the empty mooncake stand, centre-left
  c.fillStyle = '#6e4729'; rr(c, 330, 478, 340, 86, 8); c.fill();
  c.fillStyle = '#8a5a34'; rr(c, 318, 462, 364, 22, 8); c.fill();
  c.strokeStyle = 'rgba(60,37,19,0.55)'; c.lineWidth = 3;
  for (const px of [392, 500, 608]) { rr(c, px - 42, 494, 84, 54, 6); c.stroke(); }
  // cake stand: glass dome lifted, plate empty but for crumbs
  const sx = 500, sy = 462;
  c.fillStyle = '#d9d3c8'; ell(c, sx, sy - 8, 74, 13); c.fill();
  c.fillRect(sx - 7, sy - 8, 14, 10);
  ell(c, sx, sy + 3, 34, 7); c.fill();
  c.fillStyle = '#c9a35c';
  const rc = rng(21);
  for (let i = 0; i < 15; i++) { c.beginPath(); c.arc(sx - 52 + rc() * 104, sy - 13 + rc() * 7, 2.6 + rc() * 2.4, 0, 6.29); c.fill(); }
  // tiny paw prints in the crumbs, trailing right
  c.fillStyle = 'rgba(122,78,44,0.9)';
  for (let i = 0; i < 4; i++) {
    const px = sx + 66 + i * 34, py = sy - 4 + (i % 2) * 9;
    ell(c, px, py, 6.4, 5); c.fill();
    for (const [tx, ty] of [[-7, -6], [0, -8.4], [7, -6]]) { ell(c, px + tx, py + ty, 2.7, 3.4); c.fill(); }
  }
  // glass dome set aside, tilted
  c.save(); c.translate(sx - 128, sy - 4); c.rotate(-0.16);
  c.fillStyle = 'rgba(190,225,245,0.3)';
  c.beginPath(); c.arc(0, 0, 56, Math.PI, 0); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(220,240,255,0.85)'; c.lineWidth = 3;
  c.beginPath(); c.arc(0, 0, 56, Math.PI, 0); c.stroke();
  c.beginPath(); c.moveTo(-56, 0); c.lineTo(56, 0); c.stroke();
  c.fillStyle = '#c9973f'; c.beginPath(); c.arc(0, -60, 8, 0, 6.29); c.fill();
  c.restore();
  // teapot + cups on the counter, steam curls
  const tx = 622, ty = 462;
  c.fillStyle = '#2e7d74'; ell(c, tx, ty - 22, 34, 27); c.fill();
  c.beginPath(); c.moveTo(tx + 28, ty - 34); c.quadraticCurveTo(tx + 52, ty - 44, tx + 50, ty - 24);
  c.quadraticCurveTo(tx + 40, ty - 18, tx + 30, ty - 16); c.closePath(); c.fill();
  c.strokeStyle = '#25665e'; c.lineWidth = 7;
  c.beginPath(); c.arc(tx - 38, ty - 26, 15, Math.PI * 0.6, Math.PI * 1.55); c.stroke();
  c.fillStyle = '#25665e'; ell(c, tx, ty - 47, 17, 7); c.fill();
  c.fillStyle = '#e8a13a'; c.beginPath(); c.arc(tx, ty - 54, 5.6, 0, 6.29); c.fill();
  c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 3.4; c.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    const ph = t * 1.7 + i * 2.4;
    c.beginPath();
    c.moveTo(tx + 48, ty - 30);
    c.quadraticCurveTo(tx + 56 + Math.sin(ph) * 6, ty - 52, tx + 48 + Math.sin(ph + 1.4) * 8, ty - 74);
    c.stroke();
  }
  for (const cx of [tx - 66, tx + 78]) {
    c.fillStyle = '#fff3da'; rr(c, cx - 13, ty - 17, 26, 17, 5); c.fill();
    c.fillStyle = '#c97c33'; ell(c, cx, ty - 16, 11, 3.6); c.fill();
  }
  // Granny Owl on her perch, right of the counter
  c.strokeStyle = '#5a3a22'; c.lineWidth = 11; c.lineCap = 'round';
  c.beginPath(); c.moveTo(806, 566); c.lineTo(806, 486); c.stroke();
  c.beginPath(); c.moveTo(752, 486); c.lineTo(862, 486); c.stroke();
  c.fillStyle = '#4e3018'; ell(c, 806, 570, 44, 9); c.fill();
  drawOwl(c, 806, 408, 0.92, t);
  // cat clock on the wall
  const kx = 352, ky = 196;
  c.fillStyle = '#fff3da'; c.beginPath(); c.arc(kx, ky, 40, 0, 6.29); c.fill();
  c.strokeStyle = '#5a3a22'; c.lineWidth = 6; c.beginPath(); c.arc(kx, ky, 40, 0, 6.29); c.stroke();
  for (const sx2 of [-1, 1]) {
    c.fillStyle = '#e89a45';
    c.beginPath(); c.moveTo(kx + sx2 * 14, ky - 34); c.lineTo(kx + sx2 * 34, ky - 58);
    c.lineTo(kx + sx2 * 38, ky - 24); c.closePath(); c.fill();
  }
  c.strokeStyle = '#3c2513'; c.lineCap = 'round';
  c.lineWidth = 5; c.beginPath(); c.moveTo(kx, ky); c.lineTo(kx + 13, ky - 17); c.stroke();
  c.lineWidth = 3.6; c.beginPath(); c.moveTo(kx, ky); c.lineTo(kx - 4, ky - 27); c.stroke();
  const tailSwing = Math.sin(t * 2.2) * 14;
  c.strokeStyle = '#e89a45'; c.lineWidth = 9;
  c.beginPath(); c.moveTo(kx, ky + 40); c.quadraticCurveTo(kx + tailSwing, ky + 66, kx + tailSwing * 1.5, ky + 88); c.stroke();
  glow(c, 640, 330, 620, 'rgba(255,180,90,0.20)', 0.55);
}

export function drawKitchen(c, t, st) {
  c.fillStyle = grad(c, 0, 0, 0, 560, [[0, '#3f6b66'], [0.6, '#4d7d76'], [1, '#3a615c']]);
  c.fillRect(0, 0, W, 560);
  // tile grid
  c.strokeStyle = 'rgba(230,245,240,0.13)'; c.lineWidth = 2;
  for (let x = 0; x <= W; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 430); c.stroke(); }
  for (let y = 0; y <= 430; y += 54) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.fillStyle = '#2c4a46'; c.fillRect(0, 0, W, 30);
  lantern(c, 210, 140, 0.9, t);
  lantern(c, 1070, 140, 0.9, t, '#ff8a5c');
  // window with moon, centre
  c.fillStyle = '#2c3a2e'; rr(c, 540, 84, 200, 210, 12); c.fill();
  c.save(); rr(c, 552, 96, 176, 186, 8); c.clip();
  c.fillStyle = grad(c, 0, 96, 0, 282, [[0, '#1c2450'], [1, '#3d5a7a']]);
  c.fillRect(552, 96, 176, 186);
  drawStars(c, 26, 63, 280, t);
  drawMoon(c, 672, 152, 34);
  c.fillStyle = '#2c4a3a'; ell(c, 580, 300, 90, 60); c.fill(); ell(c, 710, 306, 90, 66); c.fill();
  c.restore();
  c.strokeStyle = '#5a3a22'; c.lineWidth = 8; rr(c, 546, 90, 188, 198, 10); c.stroke();
  c.lineWidth = 5;
  c.beginPath(); c.moveTo(640, 96); c.lineTo(640, 282); c.stroke();
  c.beginPath(); c.moveTo(552, 189); c.lineTo(728, 189); c.stroke();
  // hanging herbs + pans
  for (const hx of [420, 466, 512]) {
    c.strokeStyle = '#8a6a42'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(hx, 30); c.lineTo(hx, 84); c.stroke();
    c.fillStyle = '#5a8a4a';
    for (let i = 0; i < 7; i++) {
      ell(c, hx + Math.sin(i * 2.4) * 13, 96 + i * 11, 8, 15, Math.sin(i * 2.4) * 0.7); c.fill();
    }
  }
  for (const [px, pr] of [[806, 34], [884, 27], [950, 38]]) {
    c.strokeStyle = '#3a3f4a'; c.lineWidth = 5;
    c.beginPath(); c.moveTo(px, 30); c.lineTo(px, 78); c.stroke();
    c.fillStyle = '#4a505e'; c.beginPath(); c.arc(px, 78 + pr, pr, 0, 6.29); c.fill();
    c.fillStyle = '#6a7282'; c.beginPath(); c.arc(px, 78 + pr, pr - 8, 0, 6.29); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.beginPath(); c.arc(px - pr * 0.35, 78 + pr * 0.65, pr * 0.22, 0, 6.29); c.fill();
  }
  // shelves with jars, left
  for (const sy of [300, 378]) {
    c.fillStyle = '#5a3a22'; rr(c, 120, sy, 270, 12, 4); c.fill();
  }
  jar(c, 162, 300, 1.0, '#c24b3f', '#5a3a22'); jar(c, 222, 300, 1.15, '#e8a13a', '#7a3c1c');
  jar(c, 284, 300, 0.9, '#2e7d74', '#8a5426'); jar(c, 342, 300, 1.0, '#9a6ab0', '#5a3a22');
  jar(c, 170, 378, 0.9, '#7a9e43', '#5a3a22'); jar(c, 296, 378, 1.05, '#5a7fa6', '#3c2513');
  if (!st.flags.honeyTaken) { // the honey jar, glowing amber
    glow(c, 232, 344, 52, 'rgba(255,190,80,0.55)', 0.8);
    jar(c, 232, 378, 1.12, '#f2a93d', '#8a5426');
    c.fillStyle = '#fff3da'; rr(c, 209, 347, 46, 19, 4); c.fill();
    c.fillStyle = '#8a5426'; c.font = 'bold 11px Georgia'; c.textAlign = 'center';
    c.fillText('HONEY', 232, 361);
  }
  // stove with fire, centre-left
  c.fillStyle = '#3a3f4a'; rr(c, 440, 392, 220, 172, 14); c.fill();
  c.fillStyle = '#2c3038'; rr(c, 440, 392, 220, 26, 12); c.fill();
  for (const bx of [492, 608]) { c.fillStyle = '#1d2026'; c.beginPath(); c.arc(bx, 405, 24, 0, 6.29); c.fill(); }
  // kettle
  c.fillStyle = '#8a94a6'; ell(c, 608, 378, 34, 27); c.fill();
  c.beginPath(); c.moveTo(636, 366); c.quadraticCurveTo(662, 356, 658, 376);
  c.quadraticCurveTo(648, 382, 638, 380); c.closePath(); c.fill();
  c.strokeStyle = '#5a6474'; c.lineWidth = 6;
  c.beginPath(); c.arc(608, 356, 22, Math.PI, 0); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3.4; c.lineCap = 'round';
  const ph = t * 2;
  c.beginPath(); c.moveTo(656, 360);
  c.quadraticCurveTo(664 + Math.sin(ph) * 6, 336, 656 + Math.sin(ph + 1.3) * 8, 312); c.stroke();
  // firebox
  c.fillStyle = '#1d1409'; rr(c, 486, 446, 128, 92, 40); c.fill();
  glow(c, 550, 500, 110, 'rgba(255,150,60,0.6)', 0.85);
  for (let i = 0; i < 5; i++) {
    const fx = 512 + i * 19, fh = 34 + 16 * Math.sin(t * 7 + i * 1.7);
    c.fillStyle = i % 2 ? '#f2782e' : '#f6a83d';
    c.beginPath(); c.moveTo(fx - 11, 534);
    c.quadraticCurveTo(fx - 4, 534 - fh * 0.6, fx, 534 - fh);
    c.quadraticCurveTo(fx + 5, 534 - fh * 0.55, fx + 11, 534);
    c.closePath(); c.fill();
  }
  c.fillStyle = '#ffd98f';
  for (let i = 0; i < 4; i++) {
    const fx = 522 + i * 19, fh = 20 + 10 * Math.sin(t * 8 + i * 2.1);
    c.beginPath(); c.moveTo(fx - 7, 534);
    c.quadraticCurveTo(fx, 534 - fh, fx + 7, 534); c.closePath(); c.fill();
  }
  c.fillStyle = '#5a3a22'; rr(c, 492, 526, 116, 13, 6); c.fill();
  // counter run + sink, right of stove
  c.fillStyle = '#6e4729'; rr(c, 680, 452, 300, 112, 8); c.fill();
  c.fillStyle = '#8a5a34'; rr(c, 668, 436, 324, 22, 8); c.fill();
  c.fillStyle = '#aab4c2'; rr(c, 716, 442, 120, 12, 6); c.fill();
  c.strokeStyle = '#8a94a6'; c.lineWidth = 8; c.lineCap = 'round';
  c.beginPath(); c.moveTo(776, 442); c.lineTo(776, 404);
  c.quadraticCurveTo(776, 388, 796, 388); c.stroke();
  // mixing bowl + rolling pin + eggs
  c.fillStyle = '#c24b3f';
  c.beginPath(); c.arc(902, 428, 34, 0, Math.PI); c.closePath(); c.fill();
  c.fillStyle = '#f6e3c2'; ell(c, 902, 428, 34, 8); c.fill();
  c.strokeStyle = '#a06a30'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(902, 428); c.lineTo(928, 398); c.stroke();
  c.fillStyle = '#d9b078'; rr(c, 716, 478, 96, 17, 8); c.fill();
  c.fillStyle = '#a06a30'; rr(c, 700, 481, 18, 11, 5); c.fill(); rr(c, 810, 481, 18, 11, 5); c.fill();
  // pantry door, far right
  const open = st.flags.pantryOpen;
  c.fillStyle = '#2c1c0e'; rr(c, 1026, 252, 168, 312, 10); c.fill();
  if (open) {
    c.fillStyle = grad(c, 0, 262, 0, 564, [[0, '#6e4a26'], [1, '#4e3018']]);
    c.fillRect(1038, 264, 144, 300);
    for (const sy of [348, 428, 508]) {
      c.fillStyle = '#8a5a34'; c.fillRect(1038, sy, 144, 10);
    }
    jar(c, 1072, 348, 0.9, '#e8a13a', '#5a3a22'); jar(c, 1130, 348, 1.0, '#7a9e43', '#5a3a22');
    jar(c, 1076, 428, 1.0, '#c24b3f', '#5a3a22');
    if (!st.flags.sesameTaken) {
      glow(c, 1140, 396, 46, 'rgba(255,220,150,0.6)', 0.85);
      jar(c, 1140, 428, 1.05, '#f0e2c4', '#8a5426');
      c.fillStyle = '#fff3da'; rr(c, 1114, 390, 52, 19, 4); c.fill();
      c.fillStyle = '#8a5426'; c.font = 'bold 10.5px Georgia'; c.textAlign = 'center';
      c.fillText('SESAME', 1140, 404);
    }
    jar(c, 1080, 508, 1.05, '#5a7fa6', '#3c2513'); jar(c, 1144, 508, 0.9, '#9a6ab0', '#5a3a22');
    c.fillStyle = '#7a4e2c'; // door swung wide
    c.beginPath(); c.moveTo(1038, 264); c.lineTo(972, 292); c.lineTo(972, 564); c.lineTo(1038, 564);
    c.closePath(); c.fill();
    c.strokeStyle = 'rgba(60,37,19,0.6)'; c.lineWidth = 3;
    rr(c, 986, 330, 38, 84, 6); c.stroke(); rr(c, 986, 436, 38, 84, 6); c.stroke();
  } else {
    c.fillStyle = '#7a4e2c'; rr(c, 1038, 264, 144, 300, 8); c.fill();
    c.strokeStyle = 'rgba(60,37,19,0.65)'; c.lineWidth = 4;
    rr(c, 1056, 288, 108, 104, 8); c.stroke();
    rr(c, 1056, 416, 108, 104, 8); c.stroke();
    c.fillStyle = '#3c2513'; rr(c, 1082, 246, 56, 26, 6); c.fill();
    c.fillStyle = '#ffd98f'; c.font = 'bold 15px Georgia'; c.textAlign = 'center';
    c.fillText('PANTRY', 1110, 264);
    // padlock
    c.strokeStyle = '#c9cfda'; c.lineWidth = 6;
    c.beginPath(); c.arc(1110, 396, 15, Math.PI, 0); c.stroke();
    c.fillStyle = '#e8b13a'; rr(c, 1088, 396, 44, 40, 8); c.fill();
    c.fillStyle = '#7a5410'; c.beginPath(); c.arc(1110, 412, 6, 0, 6.29); c.fill();
    c.fillRect(1107, 412, 6, 13);
  }
  // floor, flour sacks, mouse hole
  planks(c, 560, '#6e4a2e', '#4a2f1a');
  for (const [fx, fs] of [[330, 1], [398, 0.82]]) {
    c.fillStyle = '#e6d7b8';
    c.beginPath();
    c.moveTo(fx - 44 * fs, 592); c.quadraticCurveTo(fx - 50 * fs, 516, fx - 24 * fs, 500);
    c.quadraticCurveTo(fx, 488, fx + 24 * fs, 500);
    c.quadraticCurveTo(fx + 50 * fs, 516, fx + 44 * fs, 592);
    c.closePath(); c.fill();
    c.fillStyle = '#d8c49c'; ell(c, fx, 502, 26 * fs, 10 * fs); c.fill();
    c.fillStyle = '#fffaf0'; ell(c, fx, 500, 21 * fs, 7.5 * fs); c.fill();
    c.fillStyle = '#8a6a42'; c.font = `bold ${Math.round(15 * fs)}px Georgia`; c.textAlign = 'center';
    c.fillText('FLOUR', fx, 552);
  }
  // spilled flour + paw prints + ribbon
  c.fillStyle = 'rgba(255,250,240,0.9)'; ell(c, 470, 600, 66, 15); c.fill();
  c.fillStyle = 'rgba(160,130,90,0.85)';
  for (let i = 0; i < 5; i++) {
    const px = 436 + i * 30, py = 598 + (i % 2) * 8;
    ell(c, px, py, 6, 4.6); c.fill();
    for (const [tx, ty] of [[-6.4, -5.4], [0, -7.6], [6.4, -5.4]]) { ell(c, px + tx, py + ty, 2.5, 3.1); c.fill(); }
  }
  if (!st.flags.ribbonTaken) {
    c.strokeStyle = '#c24b3f'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath(); c.moveTo(512, 592); c.quadraticCurveTo(534, 578, 552, 594); c.stroke();
    c.fillStyle = '#c24b3f';
    c.beginPath(); c.moveTo(552, 594); c.lineTo(570, 584); c.lineTo(568, 602); c.closePath(); c.fill();
  }
  // mouse hole in the skirting, left
  c.fillStyle = '#241608';
  c.beginPath(); c.moveTo(64, 596); c.lineTo(64, 556);
  c.quadraticCurveTo(64, 522, 100, 522); c.quadraticCurveTo(136, 522, 136, 556);
  c.lineTo(136, 596); c.closePath(); c.fill();
  c.strokeStyle = '#5a3a22'; c.lineWidth = 5; c.stroke();
  drawMouse(c, 152, 540, 1.04, t, st.flags.mouseFed);
  // door back to hall, far left edge sign
  c.fillStyle = '#ffd98f'; c.font = 'bold 17px Georgia'; c.textAlign = 'center';
  c.fillText('← hall', 100, 252);
  glow(c, 640, 360, 640, 'rgba(255,190,110,0.16)', 0.5);
}

export function drawGarden(c, t, st) {
  c.fillStyle = grad(c, 0, 0, 0, 560, [[0, '#141c42'], [0.55, '#26305e'], [0.85, '#3d4a7a'], [1, '#4a5a86']]);
  c.fillRect(0, 0, W, 560);
  drawStars(c, 150, 7, 430, t);
  drawMoon(c, 1052, 128, 62);
  // distant hills + rooftops
  c.fillStyle = '#2a3464';
  c.beginPath(); c.moveTo(0, 470);
  c.quadraticCurveTo(220, 392, 460, 452); c.quadraticCurveTo(700, 508, 920, 440);
  c.quadraticCurveTo(1100, 396, 1280, 452); c.lineTo(1280, 560); c.lineTo(0, 560);
  c.closePath(); c.fill();
  c.fillStyle = '#ffd98f';
  const rw = rng(18);
  for (let i = 0; i < 26; i++) c.fillRect(30 + rw() * 1220, 448 + rw() * 66, 7, 9);
  // lawn
  c.fillStyle = grad(c, 0, 500, 0, H, [[0, '#3d6b4a'], [1, '#26452f']]);
  c.fillRect(0, 500, W, H - 500);
  c.strokeStyle = 'rgba(140,220,160,0.35)'; c.lineWidth = 2.2; c.lineCap = 'round';
  const rg = rng(26);
  for (let i = 0; i < 90; i++) {
    const gx = rg() * W, gy = 540 + rg() * 160, sway = Math.sin(t * 1.8 + gx * 0.02) * 3;
    c.beginPath(); c.moveTo(gx, gy); c.quadraticCurveTo(gx + sway, gy - 10, gx + sway * 1.6, gy - 17); c.stroke();
  }
  // stepping-stone path from the arch
  c.fillStyle = '#8d97a8';
  for (const [px, py, pr] of [[210, 618, 44], [330, 604, 38], [452, 616, 42], [578, 602, 36], [700, 614, 40]]) {
    ell(c, px, py, pr, pr * 0.34); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.18)'; ell(c, px - 8, py - 4, pr * 0.6, pr * 0.2); c.fill();
    c.fillStyle = '#8d97a8';
  }
  // pond, right, with moon reflection
  c.fillStyle = grad(c, 0, 548, 0, 648, [[0, '#33507e'], [1, '#22355c']]);
  ell(c, 1030, 602, 218, 52); c.fill();
  c.strokeStyle = 'rgba(180,220,255,0.5)'; c.lineWidth = 2.6;
  ell(c, 1030, 602, 218, 52); c.stroke();
  for (let i = 0; i < 7; i++) {
    const ry = 566 + i * 11, rw2 = 16 + i * 9 + Math.sin(t * 2.4 + i * 1.6) * 7;
    c.strokeStyle = `rgba(255,237,184,${0.75 - i * 0.08})`; c.lineWidth = 3.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(1052 - rw2, ry); c.lineTo(1052 + rw2, ry); c.stroke();
  }
  c.fillStyle = '#4a7a58'; // lily pads
  for (const [lx, ly] of [[902, 592], [1152, 616], [966, 626]]) { ell(c, lx, ly, 26, 9); c.fill(); }
  c.fillStyle = '#f6a8c0'; c.beginPath(); c.arc(902, 586, 7, 0, 6.29); c.fill();
  // bamboo fence, left
  c.fillStyle = '#7a8a4a';
  for (let x = 26; x < 300; x += 34) { rr(c, x, 428, 17, 128, 7); c.fill(); }
  c.fillStyle = '#5f7038'; c.fillRect(16, 462, 300, 11); c.fillRect(16, 518, 300, 11);
  c.fillStyle = 'rgba(255,255,255,0.16)';
  for (let x = 26; x < 300; x += 34) c.fillRect(x + 3, 432, 4, 120);
  // arch back to hall
  c.strokeStyle = '#5a3a22'; c.lineWidth = 13; c.lineCap = 'round';
  c.beginPath(); c.moveTo(96, 566); c.lineTo(96, 392); c.stroke();
  c.beginPath(); c.moveTo(240, 566); c.lineTo(240, 392); c.stroke();
  c.beginPath(); c.moveTo(72, 392); c.quadraticCurveTo(168, 348, 264, 392); c.stroke();
  lantern(c, 168, 438, 0.82, t);
  c.fillStyle = '#ffd98f'; c.font = 'bold 17px Georgia'; c.textAlign = 'center';
  c.fillText('← teahouse', 168, 340);
  // great plum tree, centre-left, Rolo's hiding place
  c.strokeStyle = '#4a3220'; c.lineCap = 'round';
  c.lineWidth = 44;
  c.beginPath(); c.moveTo(452, 580); c.quadraticCurveTo(438, 470, 462, 392); c.stroke();
  c.lineWidth = 26;
  c.beginPath(); c.moveTo(460, 420); c.quadraticCurveTo(392, 368, 322, 352); c.stroke();
  c.beginPath(); c.moveTo(464, 404); c.quadraticCurveTo(548, 352, 640, 344); c.stroke();
  c.lineWidth = 17;
  c.beginPath(); c.moveTo(462, 392); c.quadraticCurveTo(470, 316, 438, 262); c.stroke();
  c.beginPath(); c.moveTo(560, 366); c.quadraticCurveTo(626, 322, 700, 318); c.stroke();
  c.strokeStyle = 'rgba(255,205,160,0.25)'; c.lineWidth = 8;
  c.beginPath(); c.moveTo(444, 570); c.quadraticCurveTo(434, 478, 454, 404); c.stroke();
  // blossom canopy
  const rbl = rng(41);
  const blobs = [[330, 320, 96], [452, 252, 118], [586, 306, 104], [700, 300, 76], [420, 348, 88], [560, 368, 74]];
  for (const [bx, by, br] of blobs) {
    c.fillStyle = '#7a4a68'; ell(c, bx, by + 12, br, br * 0.62); c.fill();
  }
  for (const [bx, by, br] of blobs) {
    for (let i = 0; i < 64; i++) {
      const a = rbl() * 6.29, d = Math.sqrt(rbl());
      const px = bx + Math.cos(a) * d * br, py = by + Math.sin(a) * d * br * 0.6;
      c.fillStyle = ['#f6c3cd', '#f2a8bc', '#fbd9e2', '#ee93ac'][Math.floor(rbl() * 4)];
      c.beginPath(); c.arc(px, py, 5.5 + rbl() * 6.5, 0, 6.29); c.fill();
    }
  }
  // falling petals
  c.fillStyle = 'rgba(246,195,205,0.9)';
  const rp = rng(52);
  for (let i = 0; i < 26; i++) {
    const px = 300 + rp() * 460 + Math.sin(t * 0.9 + i * 2.2) * 22;
    const py = 300 + ((rp() * 320 + t * (13 + (i % 5) * 3)) % 320);
    ell(c, px, py, 5.4, 3.4, t + i); c.fill();
  }
  // Rolo in the branches
  drawRaccoon(c, 566, 330, 0.94, t, !st.flags.roloMet);
  // telescope on tripod, right of tree
  c.strokeStyle = '#5a4632'; c.lineWidth = 8; c.lineCap = 'round';
  c.beginPath(); c.moveTo(812, 492); c.lineTo(782, 580); c.stroke();
  c.beginPath(); c.moveTo(812, 492); c.lineTo(846, 580); c.stroke();
  c.beginPath(); c.moveTo(812, 492); c.lineTo(814, 582); c.stroke();
  c.save(); c.translate(812, 484); c.rotate(-0.62);
  c.fillStyle = '#8a5a2e'; rr(c, -16, -92, 32, 104, 12); c.fill();
  c.fillStyle = '#c9973f'; rr(c, -19, -98, 38, 18, 7); c.fill();
  rr(c, -19, -46, 38, 12, 5); c.fill(); rr(c, -13, 6, 26, 16, 6); c.fill();
  c.fillStyle = '#bfe3f5'; ell(c, 0, -96, 14, 6); c.fill();
  c.restore();
  // three stone lanterns: river, pine, moon
  const lanterns = [
    { x: 356, icon: 'river', lit: st.lit[0] },
    { x: 640, icon: 'pine', lit: st.lit[1] },
    { x: 924, icon: 'moon', lit: st.lit[2] },
  ];
  for (const L of lanterns) drawStoneLantern(c, L.x, 596, L.icon, L.lit, t);
  // stone cache between lanterns, opens when the poem is solved
  if (st.flags.cacheOpen && !st.flags.tinTaken) {
    glow(c, 640, 508, 90, 'rgba(255,220,150,0.55)', 0.8);
    drawMooncakeTin(c, 640, 514, 1.05, t);
  }
  // fireflies
  const rf = rng(88);
  for (let i = 0; i < 22; i++) {
    const fx = 60 + rf() * 1160 + Math.sin(t * 0.8 + i * 2.7) * 26;
    const fy = 420 + rf() * 180 + Math.cos(t * 1.1 + i * 1.9) * 16;
    const a = 0.25 + 0.75 * Math.abs(Math.sin(t * 1.6 + i * 2.3));
    glow(c, fx, fy, 15, 'rgba(255,240,160,0.85)', a * 0.8);
    c.globalAlpha = a; c.fillStyle = '#fff6c8';
    c.beginPath(); c.arc(fx, fy, 2.6, 0, 6.29); c.fill(); c.globalAlpha = 1;
  }
}

function drawStoneLantern(c, x, baseY, icon, lit, t) {
  if (lit) glow(c, x, baseY - 96, 104, 'rgba(255,190,90,0.6)', 0.85 + 0.1 * Math.sin(t * 3.4 + x));
  c.fillStyle = 'rgba(16,26,18,0.4)'; ell(c, x, baseY + 6, 46, 10); c.fill();
  c.fillStyle = '#7d8798'; rr(c, x - 34, baseY - 16, 68, 18, 6); c.fill();      // base
  c.fillStyle = '#8d97a8'; rr(c, x - 11, baseY - 62, 22, 48, 6); c.fill();      // post
  c.fillStyle = '#7d8798'; rr(c, x - 30, baseY - 74, 60, 14, 5); c.fill();      // platform
  // fire box
  c.fillStyle = lit ? '#ffd98f' : '#5a6474'; rr(c, x - 25, baseY - 122, 50, 48, 8); c.fill();
  c.strokeStyle = '#6d7789'; c.lineWidth = 5; rr(c, x - 25, baseY - 122, 50, 48, 8); c.stroke();
  // carved icon
  c.strokeStyle = lit ? '#a86a1e' : '#39414e'; c.lineWidth = 4; c.lineCap = 'round';
  const iy = baseY - 98;
  if (icon === 'river') {
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.moveTo(x - 15, iy - 11 + i * 11);
      c.quadraticCurveTo(x - 7, iy - 17 + i * 11, x, iy - 11 + i * 11);
      c.quadraticCurveTo(x + 7, iy - 5 + i * 11, x + 15, iy - 11 + i * 11);
      c.stroke();
    }
  } else if (icon === 'pine') {
    c.beginPath(); c.moveTo(x, iy + 15); c.lineTo(x, iy - 16); c.stroke();
    for (const [dy, w] of [[-12, 10], [-3, 14], [6, 17]]) {
      c.beginPath(); c.moveTo(x - w, iy + dy + 7); c.lineTo(x, iy + dy - 3); c.lineTo(x + w, iy + dy + 7); c.stroke();
    }
  } else {
    c.beginPath(); c.arc(x + 3, iy, 13, Math.PI * 0.42, Math.PI * 1.58); c.stroke();
    c.beginPath(); c.arc(x + 9, iy, 10.5, Math.PI * 0.5, Math.PI * 1.5, true); c.stroke();
  }
  if (lit) { // flame
    const fh = 13 + 4 * Math.sin(t * 9 + x);
    c.fillStyle = 'rgba(255,150,50,0.9)';
    c.beginPath(); c.moveTo(x - 6, baseY - 80);
    c.quadraticCurveTo(x, baseY - 80 - fh, x + 6, baseY - 80); c.closePath(); c.fill();
  }
  // roof + jewel
  c.fillStyle = '#8d97a8';
  c.beginPath(); c.moveTo(x - 42, baseY - 122); c.quadraticCurveTo(x, baseY - 152, x + 42, baseY - 122);
  c.quadraticCurveTo(x, baseY - 134, x - 42, baseY - 122); c.closePath(); c.fill();
  c.fillStyle = '#7d8798'; c.beginPath(); c.arc(x, baseY - 146, 8, 0, 6.29); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.25)'; ell(c, x - 16, baseY - 130, 16, 4.6, -0.35); c.fill();
}

export function drawMooncakeTin(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(16,26,18,0.4)'; ell(c, 0, 26, 52, 10); c.fill();
  c.fillStyle = grad(c, 0, -26, 0, 26, [[0, '#c24b3f'], [1, '#93332b']]);
  rr(c, -52, -24, 104, 50, 12); c.fill();
  c.fillStyle = '#e8a13a'; rr(c, -52, -24, 104, 13, 6); c.fill();
  c.strokeStyle = '#ffd98f'; c.lineWidth = 3; rr(c, -44, -4, 88, 24, 8); c.stroke();
  drawMoon(c, 0, 8, 10);
  c.fillStyle = '#ffd98f'; c.font = 'bold 13px Georgia'; c.textAlign = 'center';
  c.fillText('MOON', -30, 13); c.fillText('CAKE', 30, 13);
  c.restore();
}

// ---------------------------------------------------------------- item icons
export function drawItemIcon(c, id, cx, cy, s) {
  c.save(); c.translate(cx, cy); c.scale(s, s); c.lineCap = 'round';
  if (id === 'magnifier') {
    c.strokeStyle = '#7a4e2c'; c.lineWidth = 8;
    c.beginPath(); c.moveTo(9, 13); c.lineTo(24, 28); c.stroke();
    c.fillStyle = 'rgba(190,230,255,0.45)'; c.beginPath(); c.arc(-4, -5, 21, 0, 6.29); c.fill();
    c.strokeStyle = '#c9973f'; c.lineWidth = 6;
    c.beginPath(); c.arc(-4, -5, 21, 0, 6.29); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 4;
    c.beginPath(); c.arc(-4, -5, 14.5, Math.PI * 1.05, Math.PI * 1.45); c.stroke();
  } else if (id === 'notebook') {
    c.fillStyle = '#2e7d74'; rr(c, -19, -25, 38, 50, 5); c.fill();
    c.fillStyle = '#fff6e3'; rr(c, -13, -19, 26, 38, 3); c.fill();
    c.strokeStyle = '#9ab8b2'; c.lineWidth = 2.6;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-8, -11 + i * 8); c.lineTo(8, -11 + i * 8); c.stroke(); }
    c.fillStyle = '#c24b3f'; c.beginPath(); c.arc(0, -19, 6, 0, 6.29); c.fill();
    c.fillStyle = '#ffd98f'; c.font = 'bold 11px Georgia'; c.textAlign = 'center'; c.fillText('?', 0, -15);
  } else if (id === 'key') {
    c.strokeStyle = '#e8b13a'; c.lineWidth = 7;
    c.beginPath(); c.arc(-15, 0, 12, 0, 6.29); c.stroke();
    c.beginPath(); c.moveTo(-4, 0); c.lineTo(26, 0); c.stroke();
    c.beginPath(); c.moveTo(15, 0); c.lineTo(15, 11); c.stroke();
    c.beginPath(); c.moveTo(25, 0); c.lineTo(25, 14); c.stroke();
    c.strokeStyle = 'rgba(255,240,200,0.9)'; c.lineWidth = 2.6;
    c.beginPath(); c.arc(-15, 0, 12, Math.PI * 1.1, Math.PI * 1.5); c.stroke();
  } else if (id === 'honey') {
    jar(c, 0, 24, 1.25, '#f2a93d', '#8a5426');
    c.fillStyle = '#fff3da'; rr(c, -17, -8, 34, 20, 4); c.fill();
    c.fillStyle = '#8a5426'; c.font = 'bold 11px Georgia'; c.textAlign = 'center';
    c.fillText('HONEY', 0, 6);
    c.fillStyle = '#f6c65c'; ell(c, 14, -24, 5, 9); c.fill();
  } else if (id === 'sesame') {
    jar(c, 0, 24, 1.25, '#f0e2c4', '#8a5426');
    c.fillStyle = '#8a5426';
    const r = rng(3);
    for (let i = 0; i < 26; i++) { ell(c, -15 + r() * 30, -16 + r() * 34, 2.4, 1.6, r() * 3); c.fill(); }
    c.fillStyle = '#fff3da'; rr(c, -19, -8, 38, 20, 4); c.fill();
    c.fillStyle = '#8a5426'; c.font = 'bold 10.5px Georgia'; c.textAlign = 'center';
    c.fillText('SESAME', 0, 6);
  } else if (id === 'ribbon') {
    c.strokeStyle = '#c24b3f'; c.lineWidth = 9;
    c.beginPath(); c.moveTo(-24, 16); c.quadraticCurveTo(-6, -14, 12, 4);
    c.quadraticCurveTo(22, 14, 26, -6); c.stroke();
    c.fillStyle = '#c24b3f';
    c.beginPath(); c.moveTo(26, -6); c.lineTo(30, 10); c.lineTo(16, 4); c.closePath(); c.fill();
    c.fillStyle = '#e2718a'; c.beginPath(); c.arc(-24, 16, 6, 0, 6.29); c.fill();
  } else if (id === 'tin') {
    drawMooncakeTin(c, 0, 2, 0.62, 0);
  } else if (id === 'cake') {
    c.fillStyle = '#d9d3c8'; ell(c, 0, 20, 30, 7); c.fill();
    c.fillStyle = '#c98d45'; ell(c, 0, 8, 26, 17); c.fill();
    c.strokeStyle = '#a86a2a'; c.lineWidth = 3;
    c.beginPath(); c.arc(0, 8, 16, 0, 6.29); c.stroke();
    c.beginPath(); c.arc(0, 8, 8, 0, 6.29); c.stroke();
    c.fillStyle = '#f2e2c4';
    const r = rng(5);
    for (let i = 0; i < 12; i++) { ell(c, -20 + r() * 40, -2 + r() * 18, 2.6, 1.7, r() * 3); c.fill(); }
  }
  c.restore();
}
