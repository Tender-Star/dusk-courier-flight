// Scenery: sunset sky, sea, islands, harbour town, lighthouse, clouds, birds.
// Everything is drawn with canvas paths — no images, no network.
import { W, H, HORIZON, FOCAL } from './config.js';

// Deterministic pseudo-random from an integer seed (stable scenery).
export function rnd(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

// Project a world point. cam: {x lateral m, y altitude m, z along course m, roll}
export function project(cam, x, y, z) {
  const dz = z - cam.z;
  if (dz < 8) return null;
  const s = FOCAL / dz;
  return { x: W / 2 + (x - cam.x) * s, y: HORIZON + (cam.y - y) * s * 0.92, s, dz };
}

export function drawSky(ctx, t, cam) {
  const g = ctx.createLinearGradient(0, 0, 0, HORIZON + 40);
  g.addColorStop(0, '#1b1040'); g.addColorStop(0.38, '#3d1a63');
  g.addColorStop(0.68, '#8a2f6b'); g.addColorStop(0.88, '#e2603f'); g.addColorStop(1, '#ffb35c');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, HORIZON + 42);
  // early stars up top
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  for (let i = 0; i < 90; i++) {
    const sx = rnd(i) * W, sy = rnd(i + 500) * 150;
    ctx.globalAlpha = 0.25 + rnd(i + 900) * 0.65;
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // sun, low over the sea, slightly left of course
  const sunX = W / 2 - 210 - cam.x * 0.12, sunY = HORIZON - 26;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 260);
  halo.addColorStop(0, 'rgba(255,214,140,.95)'); halo.addColorStop(0.25, 'rgba(255,150,80,.45)');
  halo.addColorStop(1, 'rgba(255,120,80,0)');
  ctx.fillStyle = halo; ctx.fillRect(sunX - 280, sunY - 280, 560, 560);
  ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(sunX, sunY, 44, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, 7); ctx.fill();
  drawClouds(ctx, t, cam);
  drawMountains(ctx, cam);
  drawBirds(ctx, t);
}

function drawClouds(ctx, t, cam) {
  for (let layer = 0; layer < 3; layer++) {
    const speed = 2 + layer * 3, baseY = 60 + layer * 62, alpha = 0.16 + layer * 0.13;
    for (let i = 0; i < 7; i++) {
      const cx = ((rnd(i * 7 + layer * 131) * 1600 - t * speed - cam.x * (0.05 + layer * 0.05)) % 1600 + 1600) % 1600 - 160;
      const cy = baseY + rnd(i + layer * 57) * 34, cw = 130 + rnd(i + 31) * 190;
      ctx.fillStyle = layer === 2 ? `rgba(255,170,130,${alpha})` : `rgba(90,50,140,${alpha})`;
      for (let p = 0; p < 5; p++) {
        ctx.beginPath();
        ctx.ellipse(cx + (p - 2) * cw * 0.22, cy + Math.sin(p * 1.7) * 7, cw * (0.30 - Math.abs(p - 2) * 0.045), 15 + layer * 4, 0, 0, 7);
        ctx.fill();
      }
    }
  }
}

function drawMountains(ctx, cam) {
  const layers = [
    { y: HORIZON - 64, amp: 74, col: '#4a2568', par: 0.02, seed: 11 },
    { y: HORIZON - 30, amp: 52, col: '#38194f', par: 0.05, seed: 47 },
  ];
  for (const L of layers) {
    ctx.fillStyle = L.col; ctx.beginPath(); ctx.moveTo(0, HORIZON + 4);
    for (let x = 0; x <= W; x += 32) {
      const n = rnd(Math.floor(x / 32) + L.seed + Math.floor(cam.z * L.par / 32));
      ctx.lineTo(x, L.y - n * L.amp - Math.sin(x * 0.004 + L.seed) * 18);
    }
    ctx.lineTo(W, HORIZON + 4); ctx.closePath(); ctx.fill();
    // snow-kissed peaks
    ctx.fillStyle = 'rgba(255,205,190,.55)';
    for (let x = 16; x < W; x += 128) {
      const n = rnd(Math.floor(x / 32) + L.seed + Math.floor(cam.z * L.par / 32));
      const py = L.y - n * L.amp - Math.sin(x * 0.004 + L.seed) * 18;
      ctx.beginPath(); ctx.moveTo(x - 9, py + 13); ctx.lineTo(x, py); ctx.lineTo(x + 9, py + 13);
      ctx.lineTo(x + 3, py + 9); ctx.lineTo(x, py + 13); ctx.lineTo(x - 4, py + 9); ctx.closePath(); ctx.fill();
    }
  }
}

function drawBirds(ctx, t) {
  ctx.strokeStyle = 'rgba(30,16,50,.85)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const bx = ((i * 173 + t * 26) % 1500) - 110;
    const by = 96 + (i % 4) * 30 + Math.sin(t * 1.3 + i) * 7;
    const flap = Math.sin(t * 7 + i * 1.9) * 6;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap); ctx.stroke();
  }
}

// Ground: sea on both sides, island chain with fields, river, coast road, town.
export function drawGround(ctx, cam, t) {
  // sea
  const sea = ctx.createLinearGradient(0, HORIZON, 0, H);
  sea.addColorStop(0, '#7a3a63'); sea.addColorStop(0.25, '#4a2a63'); sea.addColorStop(1, '#1d2a5e');
  ctx.fillStyle = sea; ctx.fillRect(0, HORIZON, W, H - HORIZON);
  // sun glitter path on the water
  ctx.fillStyle = 'rgba(255,190,110,.5)';
  for (let i = 0; i < 70; i++) {
    const gy = HORIZON + 6 + Math.pow(rnd(i + Math.floor(cam.z / 90)), 1.6) * (H - HORIZON - 30);
    const spread = 26 + (gy - HORIZON) * 0.55;
    const gx = W / 2 - 210 - cam.x * 0.35 + (rnd(i * 3 + Math.floor(cam.z / 90)) - 0.5) * spread * 2;
    ctx.globalAlpha = 0.12 + rnd(i + 77) * 0.4;
    ctx.fillRect(gx, gy, 14 + rnd(i + 5) * 42, 2.4);
  }
  ctx.globalAlpha = 1;

  // island strip: trapezoidal field bands rushing toward the camera
  const band = 260;                       // metres per band
  const first = Math.floor(cam.z / band);
  for (let i = 34; i >= 0; i--) {
    const idx = first + i, z0 = idx * band, z1 = z0 + band;
    const wob = Math.sin(idx * 0.32) * 150;              // island meanders
    const half = 560 + Math.sin(idx * 0.21 + 2) * 190;   // island width breathes
    const a = project(cam, wob - half, 0, z0), b = project(cam, wob + half, 0, z0);
    const c = project(cam, wob + half, 0, z1), d = project(cam, wob - half, 0, z1);
    if (!a || !b || !c || !d) continue;
    const greens = ['#2e7d46', '#35914f', '#27703f', '#3f9e57', '#8a9a3d', '#c2a24d'];
    ctx.fillStyle = greens[Math.abs(idx * 7) % greens.length];
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y);
    ctx.closePath(); ctx.fill();
    // field subdivisions
    ctx.strokeStyle = 'rgba(20,60,30,.35)'; ctx.lineWidth = Math.max(1, a.s * 2);
    for (let f = 1; f < 4; f++) {
      const fx0 = wob - half + (half * 2 * f) / 4;
      const p0 = project(cam, fx0, 0, z0), p1 = project(cam, fx0, 0, z1);
      if (p0 && p1) { ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke(); }
    }
    // sandy shoreline glow
    ctx.strokeStyle = 'rgba(255,205,140,.75)'; ctx.lineWidth = Math.max(1.5, a.s * 7);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(d.x, d.y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.stroke();
    // river ribbon down the middle-left
    const r0 = project(cam, wob - 130 + Math.sin(idx * 0.5) * 70, 0, z0);
    const r1 = project(cam, wob - 130 + Math.sin((idx + 1) * 0.5) * 70, 0, z1);
    if (r0 && r1) {
      ctx.strokeStyle = 'rgba(90,170,235,.9)'; ctx.lineWidth = Math.max(2, a.s * 26); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(r0.x, r0.y); ctx.lineTo(r1.x, r1.y); ctx.stroke();
      ctx.strokeStyle = 'rgba(190,230,255,.55)'; ctx.lineWidth = Math.max(1, a.s * 8);
      ctx.beginPath(); ctx.moveTo(r0.x, r0.y); ctx.lineTo(r1.x, r1.y); ctx.stroke();
    }
    drawBandDetails(ctx, cam, idx, z0, wob, half, t);
  }
}

function drawBandDetails(ctx, cam, idx, z0, wob, half, t) {
  // pine trees
  for (let i = 0; i < 7; i++) {
    const tx = wob + (rnd(idx * 13 + i * 7) - 0.5) * half * 1.8;
    const tz = z0 + rnd(idx * 29 + i) * 260;
    const p = project(cam, tx, 0, tz);
    if (!p || p.y > H + 40) continue;
    const th = Math.min(64, 26 * p.s);
    if (th < 3) continue;
    ctx.fillStyle = '#17452b';
    ctx.beginPath(); ctx.moveTo(p.x, p.y - th); ctx.lineTo(p.x - th * 0.30, p.y); ctx.lineTo(p.x + th * 0.30, p.y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,190,130,.35)';
    ctx.beginPath(); ctx.moveTo(p.x, p.y - th); ctx.lineTo(p.x, p.y); ctx.lineTo(p.x + th * 0.30, p.y); ctx.closePath(); ctx.fill();
  }
  // harbour town cluster every ~6 bands: lit windows at dusk
  if (idx % 6 === 2) {
    const townX = wob + half * 0.52;
    for (let i = 0; i < 16; i++) {
      const hx = townX + (rnd(idx * 41 + i * 3) - 0.5) * 300;
      const hz = z0 + rnd(idx * 43 + i) * 240;
      const p = project(cam, hx, 0, hz);
      if (!p || p.y > H + 30) continue;
      const hw = Math.min(46, 30 * p.s), hh = hw * (0.7 + rnd(i + idx) * 0.8);
      if (hw < 3) continue;
      ctx.fillStyle = ['#5a3a52', '#6b4250', '#4c3458'][i % 3];
      ctx.fillRect(p.x - hw / 2, p.y - hh, hw, hh);
      ctx.fillStyle = '#3a2440';
      ctx.beginPath(); ctx.moveTo(p.x - hw * 0.58, p.y - hh); ctx.lineTo(p.x, p.y - hh - hw * 0.34);
      ctx.lineTo(p.x + hw * 0.58, p.y - hh); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,205,110,.95)';
      const cols = Math.max(1, Math.floor(hw / 11)), rows = Math.max(1, Math.floor(hh / 13));
      for (let cx = 0; cx < cols; cx++) for (let cy = 0; cy < rows; cy++) {
        if (rnd(idx * 91 + i * 17 + cx * 5 + cy) > 0.42)
          ctx.fillRect(p.x - hw / 2 + 4 + cx * 11, p.y - hh + 5 + cy * 13, 4.5, 5.5);
      }
    }
  }
  // lighthouse with sweeping beam every ~22 bands
  if (idx % 22 === 9) {
    const p = project(cam, wob - half * 0.86, 0, z0 + 120);
    if (p && p.y < H + 60) {
      const lh = Math.min(190, 95 * p.s), lw = lh * 0.20;
      if (lh > 14) {
        const beamA = Math.sin(t * 0.7 + idx) * 0.85;
        const bx = p.x + Math.sin(beamA) * lh * 2.6, by = p.y - lh - Math.cos(beamA) * lh * 0.24;
        const beam = ctx.createLinearGradient(p.x, p.y - lh, bx, by);
        beam.addColorStop(0, 'rgba(255,240,180,.55)'); beam.addColorStop(1, 'rgba(255,240,180,0)');
        ctx.fillStyle = beam;
        ctx.beginPath(); ctx.moveTo(p.x, p.y - lh); ctx.lineTo(bx, by - lh * 0.16); ctx.lineTo(bx, by + lh * 0.16);
        ctx.closePath(); ctx.fill();
        for (let sIdx = 0; sIdx < 5; sIdx++) {
          ctx.fillStyle = sIdx % 2 ? '#e8e2d4' : '#c33d4e';
          const sy = p.y - (lh * sIdx) / 5, sw = lw * (1 - sIdx * 0.09);
          ctx.fillRect(p.x - sw / 2, sy - lh / 5, sw, lh / 5 + 1);
        }
        ctx.fillStyle = '#2c2138'; ctx.fillRect(p.x - lw * 0.42, p.y - lh - lw * 0.5, lw * 0.84, lw * 0.55);
        ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(p.x, p.y - lh - lw * 0.22, lw * 0.30, 0, 7); ctx.fill();
      }
    }
  }
  // hot-air balloons drifting over the islands
  if (idx % 9 === 4) {
    const bx = wob + (rnd(idx * 7) - 0.5) * 900, by = 330 + rnd(idx * 11) * 130;
    const p = project(cam, bx, by, z0 + 500);
    if (p && p.y > 40 && p.y < H) {
      const br = Math.min(58, 34 * p.s);
      if (br > 7) {
        const cols = ['#e2543e', '#f2a541', '#3e7cb1', '#7fb069'];
        for (let sIdx = 0; sIdx < 4; sIdx++) {
          ctx.fillStyle = cols[(sIdx + idx) % 4];
          ctx.beginPath();
          ctx.ellipse(p.x + (sIdx - 1.5) * br * 0.34, p.y, br * 0.36, br * 0.95, 0, 0, 7); ctx.fill();
        }
        ctx.strokeStyle = 'rgba(40,25,40,.8)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(p.x - br * 0.4, p.y + br * 0.8); ctx.lineTo(p.x - br * 0.22, p.y + br * 1.35);
        ctx.moveTo(p.x + br * 0.4, p.y + br * 0.8); ctx.lineTo(p.x + br * 0.22, p.y + br * 1.35); ctx.stroke();
        ctx.fillStyle = '#6b4a2f'; ctx.fillRect(p.x - br * 0.30, p.y + br * 1.32, br * 0.6, br * 0.42);
      }
    }
  }
  // sailboats on the sea
  if (idx % 5 === 1) {
    for (const side of [-1, 1]) {
      const sx = wob + side * (half + 260 + rnd(idx * 3 + side) * 420);
      const p = project(cam, sx, 0, z0 + rnd(idx + side) * 200);
      if (!p || p.y > H + 20) continue;
      const sh = Math.min(52, 30 * p.s);
      if (sh < 5) continue;
      ctx.fillStyle = 'rgba(255,244,220,.94)';
      ctx.beginPath(); ctx.moveTo(p.x, p.y - sh); ctx.lineTo(p.x, p.y); ctx.lineTo(p.x + sh * 0.55, p.y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(240,200,170,.9)';
      ctx.beginPath(); ctx.moveTo(p.x - 2, p.y - sh * 0.8); ctx.lineTo(p.x - 2, p.y); ctx.lineTo(p.x - sh * 0.42, p.y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#43304a'; ctx.fillRect(p.x - sh * 0.5, p.y, sh * 1.05, Math.max(2, sh * 0.12));
    }
  }
}

// Glowing delivery ring with ribbon tails and a label.
export function drawGate(ctx, cam, gate, state, t) {
  const p = project(cam, gate.x, gate.y, gate.z);
  if (!p) return;
  const r = Math.max(6, gate.r * p.s);
  const active = state === 'active', done = state === 'done';
  const col = done ? 'rgba(120,255,170,' : active ? 'rgba(255,205,90,' : 'rgba(150,220,255,';
  // halo
  const halo = ctx.createRadialGradient(p.x, p.y, r * 0.4, p.x, p.y, r * 1.9);
  halo.addColorStop(0, col + (active ? '0.34)' : '0.14)')); halo.addColorStop(1, col + '0)');
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.9, 0, 7); ctx.fill();
  // ring body with rotating light beads
  ctx.lineWidth = Math.max(3, r * 0.085);
  ctx.strokeStyle = col + '0.95)';
  ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.stroke();
  ctx.lineWidth = Math.max(1.5, r * 0.03);
  ctx.strokeStyle = 'rgba(255,255,255,.85)';
  ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.90, 0, 7); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + t * (active ? 1.6 : 0.5);
    ctx.fillStyle = i % 2 ? '#fff6d8' : col + '1)';
    ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, Math.max(2, r * 0.045), 0, 7); ctx.fill();
  }
  // centre chevron pointing the way through
  if (active && r > 26) {
    ctx.fillStyle = 'rgba(255,240,200,.92)';
    const bob = Math.sin(t * 3) * r * 0.05;
    ctx.beginPath();
    ctx.moveTo(p.x - r * 0.20, p.y - r * 0.16 + bob); ctx.lineTo(p.x + r * 0.20, p.y - r * 0.16 + bob);
    ctx.lineTo(p.x, p.y + r * 0.14 + bob); ctx.closePath(); ctx.fill();
  }
  if (r > 34) {
    ctx.font = `700 ${Math.min(30, r * 0.30)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(20,10,40,.55)';
    const label = gate.kind === 'low' ? 'LOW PASS' : 'GATE ' + gate.n;
    ctx.fillText(label, p.x + 2, p.y - r - 12);
    ctx.fillStyle = '#ffe9b8'; ctx.fillText(label, p.x, p.y - r - 14);
  }
}

// Lit runway for the final landing.
export function drawRunway(ctx, cam, z, t) {
  const near = project(cam, 0, 0, z), far = project(cam, 0, 0, z + 1500);
  if (!near || !far) return;
  const nw = Math.max(10, 95 * near.s), fw = Math.max(3, 95 * far.s);
  ctx.fillStyle = '#2b2b38';
  ctx.beginPath();
  ctx.moveTo(near.x - nw, near.y); ctx.lineTo(near.x + nw, near.y);
  ctx.lineTo(far.x + fw, far.y); ctx.lineTo(far.x - fw, far.y); ctx.closePath(); ctx.fill();
  // centreline dashes
  ctx.fillStyle = 'rgba(255,255,240,.92)';
  for (let i = 0; i < 12; i++) {
    const zz = z + 60 + i * 118;
    const p0 = project(cam, 0, 0, zz), p1 = project(cam, 0, 0, zz + 52);
    if (!p0 || !p1) continue;
    const w0 = Math.max(1.5, 5 * p0.s), w1 = Math.max(1, 5 * p1.s);
    ctx.beginPath();
    ctx.moveTo(p0.x - w0, p0.y); ctx.lineTo(p0.x + w0, p0.y);
    ctx.lineTo(p1.x + w1, p1.y); ctx.lineTo(p1.x - w1, p1.y); ctx.closePath(); ctx.fill();
  }
  // edge lights, chasing toward the threshold
  for (let i = 0; i < 16; i++) {
    const zz = z + i * 96;
    for (const side of [-1, 1]) {
      const p = project(cam, side * 98, 0, zz);
      if (!p) continue;
      const on = Math.floor(t * 4 - i) % 4 === 0;
      ctx.fillStyle = on ? '#fff2b0' : 'rgba(255,190,90,.75)';
      ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1.8, 4.4 * p.s), 0, 7); ctx.fill();
    }
  }
  // approach light gantry
  const gp = project(cam, 0, 26, z - 260);
  if (gp) {
    ctx.strokeStyle = 'rgba(255,220,150,.9)'; ctx.lineWidth = Math.max(2, 3 * gp.s);
    ctx.beginPath(); ctx.moveTo(gp.x - 70 * gp.s, gp.y); ctx.lineTo(gp.x + 70 * gp.s, gp.y); ctx.stroke();
    for (let i = -3; i <= 3; i++) {
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath(); ctx.arc(gp.x + i * 20 * gp.s, gp.y, Math.max(2, 4 * gp.s), 0, 7); ctx.fill();
    }
  }
}
