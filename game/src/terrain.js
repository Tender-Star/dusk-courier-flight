// The valley at dusk: gradient sky, a low sun, two mountain ridges, perspective
// fields with a winding river, scattered pines and the home runway with its lights.
import { VIEW, COLORS } from './config.js';

// Project a world point (lateral x, altitude feet, course distance z) to the screen.
// The camera rides behind and slightly above the plane, banked with it.
export function project(state, x, alt, z) {
  const dz = z - state.z;
  if (dz < 6) return null;
  const scale = VIEW.focal / dz;
  const horizon = VIEW.horizon + state.pitch * 260;
  const sx = VIEW.width / 2 + (x - state.x) * scale - state.roll * 90;
  const sy = horizon + (state.alt - alt) * scale * 0.62;
  return { x: sx, y: sy, scale, dz };
}

function seeded(n) { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }

export function drawSky(ctx, state, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.horizon + 90);
  g.addColorStop(0, COLORS.skyTop); g.addColorStop(0.55, COLORS.skyMid);
  g.addColorStop(0.88, COLORS.skyLow); g.addColorStop(1, '#f7a54e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // early stars up top
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 90; i++) {
    const x = seeded(i) * VIEW.width, y = seeded(i + 500) * 190;
    const tw = 0.5 + 0.5 * Math.sin(t * 2 + i);
    ctx.globalAlpha = (1 - y / 210) * (0.35 + 0.65 * tw);
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  // the sun, low ahead-left, with a halo
  const sunX = VIEW.width * 0.38 - state.heading * 2.2, sunY = VIEW.horizon - 46;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 240);
  halo.addColorStop(0, 'rgba(255,217,138,0.95)'); halo.addColorStop(0.25, 'rgba(255,160,90,0.45)');
  halo.addColorStop(1, 'rgba(255,140,80,0)');
  ctx.fillStyle = halo; ctx.fillRect(sunX - 240, sunY - 240, 480, 480);
  ctx.fillStyle = COLORS.sunCore;
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();
  // drifting dusk clouds
  ctx.fillStyle = 'rgba(70,38,92,0.55)';
  for (let i = 0; i < 7; i++) {
    const cx = ((seeded(i + 90) * 1500 - state.z * 0.4 - t * 4) % 1500 + 1500) % 1500 - 110;
    const cy = 60 + seeded(i + 140) * 170, w = 130 + seeded(i + 200) * 190;
    ctx.beginPath();
    ctx.ellipse(cx, cy, w, 13 + seeded(i) * 10, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + w * 0.4, cy + 8, w * 0.6, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRidge(ctx, state, baseY, amp, color, seedOff, parallax) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(-20, VIEW.height);
  for (let x = -20; x <= VIEW.width + 20; x += 26) {
    const n = seeded(Math.floor((x + state.x * parallax) / 26) + seedOff);
    const peak = baseY - amp * (0.35 + 0.65 * Math.abs(Math.sin((x + state.x * parallax) * 0.006 + seedOff)) ) - n * 22;
    ctx.lineTo(x, peak);
  }
  ctx.lineTo(VIEW.width + 20, VIEW.height); ctx.closePath(); ctx.fill();
}

export function drawMountains(ctx, state) {
  drawRidge(ctx, state, VIEW.horizon + 26, 150, COLORS.ridgeFar, 7, 0.55);
  drawRidge(ctx, state, VIEW.horizon + 58, 105, COLORS.ridgeNear, 41, 1.15);
  // snow catching the last light on the far ridge
  ctx.fillStyle = 'rgba(255,205,170,0.5)';
  for (let i = 0; i < 12; i++) {
    const x = seeded(i + 700) * VIEW.width, y = VIEW.horizon - 118 + seeded(i + 760) * 46;
    ctx.beginPath(); ctx.moveTo(x - 16, y + 14); ctx.lineTo(x, y); ctx.lineTo(x + 16, y + 14);
    ctx.lineTo(x + 5, y + 9); ctx.lineTo(x, y + 15); ctx.lineTo(x - 6, y + 9); ctx.closePath(); ctx.fill();
  }
}

// Perspective ground: rows of field strips rushing under the plane, a river that
// meanders through them, and the valley walls closing in on both sides.
export function drawGround(ctx, state) {
  const horizon = VIEW.horizon + state.pitch * 260;
  ctx.fillStyle = '#2c5228'; ctx.fillRect(0, horizon, VIEW.width, VIEW.height - horizon);
  const rowDepth = 160, rows = 26;
  const startRow = Math.floor(state.z / rowDepth);
  for (let r = rows; r >= 0; r--) {
    const row = startRow + r, zNear = row * rowDepth, zFar = zNear + rowDepth;
    const cols = [-2400, -1500, -900, -520, -300, -150, -55, 55, 150, 300, 520, 900, 1500, 2400];
    for (let c = 0; c < cols.length - 1; c++) {
      const pick = seeded(row * 13 + c * 7);
      ctx.fillStyle = pick < 0.45 ? COLORS.fieldA : pick < 0.8 ? COLORS.fieldB : COLORS.fieldC;
      if (r % 2 === 0) ctx.globalAlpha = 0.88; else ctx.globalAlpha = 1;
      const p1 = project(state, cols[c], 0, zFar), p2 = project(state, cols[c + 1], 0, zFar);
      const p3 = project(state, cols[c + 1], 0, Math.max(zNear, state.z + 7));
      const p4 = project(state, cols[c], 0, Math.max(zNear, state.z + 7));
      if (!p1 || !p2 || !p3 || !p4) continue;
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y); ctx.lineTo(p4.x, p4.y); ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // the river: a bright ribbon whose centre wanders with distance
    const riverX = (zz) => Math.sin(zz * 0.0016) * 210 - 120;
    const a = project(state, riverX(zFar) - 26, 0, zFar), b = project(state, riverX(zFar) + 26, 0, zFar);
    const c2 = project(state, riverX(Math.max(zNear, state.z + 7)) + 26, 0, Math.max(zNear, state.z + 7));
    const d = project(state, riverX(Math.max(zNear, state.z + 7)) - 26, 0, Math.max(zNear, state.z + 7));
    if (a && b && c2 && d) {
      ctx.fillStyle = COLORS.river;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c2.x, c2.y); ctx.lineTo(d.x, d.y);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,190,130,0.35)';
      ctx.beginPath(); ctx.moveTo(a.x + 6, a.y); ctx.lineTo(a.x + 14, a.y); ctx.lineTo(d.x + 20, d.y); ctx.lineTo(d.x + 8, d.y);
      ctx.closePath(); ctx.fill();
    }
  }
  drawPines(ctx, state);
}

function drawPines(ctx, state) {
  for (let i = 0; i < 70; i++) {
    const slot = Math.floor(state.z / 130) + i;
    const z = slot * 130 + seeded(slot * 3) * 90;
    const side = seeded(slot * 5) < 0.5 ? -1 : 1;
    const x = side * (190 + seeded(slot * 11) * 420);
    const p = project(state, x, 0, z);
    if (!p || p.y < VIEW.horizon) continue;
    const h = Math.min(120, 26 * p.scale * 2.2);
    if (h < 4) continue;
    ctx.fillStyle = '#1e3d24';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y - h); ctx.lineTo(p.x + h * 0.3, p.y); ctx.lineTo(p.x - h * 0.3, p.y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,170,110,0.35)';
    ctx.beginPath(); ctx.moveTo(p.x, p.y - h); ctx.lineTo(p.x + h * 0.3, p.y); ctx.lineTo(p.x, p.y);
    ctx.closePath(); ctx.fill();
  }
}

// The home runway, drawn wherever it lies on the course (start and final approach).
export function drawRunway(ctx, state, runwayZ) {
  const half = 34, len = 900;
  const corners = [
    project(state, -half, 0, runwayZ + len), project(state, half, 0, runwayZ + len),
    project(state, half, 0, Math.max(runwayZ, state.z + 8)), project(state, -half, 0, Math.max(runwayZ, state.z + 8)),
  ];
  if (corners.some((p) => !p)) return;
  ctx.fillStyle = '#2b2f38';
  ctx.beginPath(); corners.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
  ctx.closePath(); ctx.fill();
  // threshold stripes and centreline dashes
  ctx.fillStyle = '#e8e4d8';
  for (let i = 0; i < 6; i++) {
    const x = -half + 8 + i * 11;
    const a = project(state, x, 0, runwayZ + 26), b = project(state, x + 5, 0, runwayZ + 26);
    const c = project(state, x + 5, 0, runwayZ + 92), d = project(state, x, 0, runwayZ + 92);
    if (a && b && c && d) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath(); ctx.fill(); }
  }
  for (let z = runwayZ + 140; z < runwayZ + len - 40; z += 90) {
    const a = project(state, -2.4, 0, z), b = project(state, 2.4, 0, z);
    const c = project(state, 2.4, 0, z + 46), d = project(state, -2.4, 0, z + 46);
    if (a && b && c && d) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath(); ctx.fill(); }
  }
  // edge lights, amber, glowing in the dusk
  for (let z = runwayZ + 20; z < runwayZ + len; z += 80) {
    for (const side of [-1, 1]) {
      const p = project(state, side * (half + 7), 0, z);
      if (!p) continue;
      const r = Math.max(1.6, 5.5 * p.scale);
      const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 3.4);
      glow.addColorStop(0, 'rgba(255,205,110,0.95)'); glow.addColorStop(1, 'rgba(255,180,80,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(p.x, p.y, r * 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe9b0'; ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.55, 0, Math.PI * 2); ctx.fill();
    }
  }
  // PAPI lights beside the threshold: two white, two red when on glidepath
  const papi = project(state, -half - 26, 0, runwayZ + 60);
  if (papi) {
    const onPath = Math.abs(state.alt - 320) < 160;
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i < (onPath ? 2 : state.alt > 480 ? 4 : 0) ? '#ffffff' : '#ff5040';
      ctx.beginPath(); ctx.arc(papi.x + i * Math.max(5, 16 * papi.scale), papi.y, Math.max(2, 6 * papi.scale), 0, Math.PI * 2); ctx.fill();
    }
  }
}
