// HUD: heading tape, instrument cards, mission banner, minimap, warnings.
import { W, H, GATES, RUNWAY_Z } from './config.js';

function card(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(16,10,34,.78)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,120,.65)'; ctx.lineWidth = 2; ctx.stroke();
}
function label(ctx, x, y, text) {
  ctx.fillStyle = '#cdbb96'; ctx.font = '700 14px Verdana, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(text, x, y);
}
function bigNum(ctx, x, y, text, unit, col = '#fff6e0') {
  ctx.fillStyle = col; ctx.font = '800 40px Verdana, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(text, x, y);
  const w = ctx.measureText(text).width;
  ctx.fillStyle = '#cdbb96'; ctx.font = '700 16px Verdana, sans-serif';
  ctx.fillText(unit, x + w + 8, y);
}
function bar(ctx, x, y, w, frac, col) {
  ctx.fillStyle = 'rgba(255,255,255,.16)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 9, 5); ctx.fill();
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.roundRect(x, y, Math.max(0, Math.min(1, frac)) * w, 9, 5); ctx.fill();
}

export function drawHud(ctx, s, t) {
  // heading tape
  card(ctx, W / 2 - 250, 18, 500, 52);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(W / 2 - 244, 22, 488, 44, 10); ctx.clip();
  ctx.fillStyle = '#ffe9b8'; ctx.font = '700 19px Verdana, sans-serif'; ctx.textAlign = 'center';
  const names = { 0: 'N', 45: '045', 90: 'E', 135: '135', 180: 'S', 225: '225', 270: 'W', 315: '315' };
  for (let d = -90; d <= 90; d += 15) {
    const hdg = ((Math.round((s.heading + d) / 15) * 15) % 360 + 360) % 360;
    const x = W / 2 + (hdg - s.heading > 180 ? hdg - s.heading - 360 : hdg - s.heading < -180 ? hdg - s.heading + 360 : hdg - s.heading) * 2.6;
    ctx.fillText(names[hdg] ?? String(hdg).padStart(3, '0'), x, 52);
    ctx.fillRect(x - 1, 58, 2, 7);
  }
  ctx.restore();
  ctx.fillStyle = '#ffcf5c';
  ctx.beginPath(); ctx.moveTo(W / 2 - 9, 14); ctx.lineTo(W / 2 + 9, 14); ctx.lineTo(W / 2, 28); ctx.closePath(); ctx.fill();
  ctx.font = '800 21px Verdana, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(String(Math.round(((s.heading % 360) + 360) % 360)).padStart(3, '0') + '°', W / 2 + 262, 54);

  // next-objective pill
  const gate = GATES[s.gateIdx];
  const dist = s.landing ? Math.max(0, Math.round(RUNWAY_Z - s.z)) : gate ? Math.max(0, Math.round(gate.z - s.z)) : 0;
  const pill = s.finished ? '✉  Route complete — letters delivered'
    : s.landing ? `▼  Runway ${dist} m — flare gently, gear down`
    : `▲  ${dist} m to ${gate.kind === 'low' ? 'low pass' : 'gate ' + (s.gateIdx + 1)}`;
  ctx.font = '700 21px Verdana, sans-serif';
  const pw = ctx.measureText(pill).width + 52;
  card(ctx, W / 2 - pw / 2, 84, pw, 44);
  ctx.fillStyle = '#ffe9b8'; ctx.textAlign = 'center';
  ctx.fillText(pill, W / 2, 114);

  // left instruments
  card(ctx, 26, 118, 212, 96);
  label(ctx, 44, 146, 'ALTITUDE');
  bigNum(ctx, 44, 192, String(Math.round(s.alt * 3.28)), 'ft');
  bar(ctx, 44, 200, 176, s.alt / 420, '#5ce08a');
  card(ctx, 26, 228, 212, 96);
  label(ctx, 44, 256, 'AIRSPEED');
  bigNum(ctx, 44, 302, String(Math.round(s.speed)), 'kt', s.speed < 62 ? '#ff8a7a' : '#fff6e0');
  bar(ctx, 44, 310, 176, s.speed / 180, s.speed < 62 ? '#ff6a55' : '#5cc8e0');

  // right instruments
  card(ctx, W - 238, 118, 212, 96);
  label(ctx, W - 220, 146, 'FUEL');
  bigNum(ctx, W - 220, 192, String(Math.round(s.fuel)), '%', s.fuel < 22 ? '#ff8a7a' : '#fff6e0');
  bar(ctx, W - 220, 200, 176, s.fuel / 100, s.fuel < 22 ? '#ff6a55' : '#ffcf5c');
  card(ctx, W - 238, 228, 212, 96);
  label(ctx, W - 220, 256, 'DAMAGE');
  bigNum(ctx, W - 220, 302, String(Math.round(s.damage)), '%', s.damage > 55 ? '#ff8a7a' : '#fff6e0');
  bar(ctx, W - 220, 310, 176, s.damage / 100, '#e2543e');

  // bottom-left throttle + wind
  card(ctx, 26, H - 118, 248, 92);
  label(ctx, 44, H - 90, 'THROTTLE   SHIFT / CTRL');
  bar(ctx, 44, H - 78, 212, s.throttle, '#ffcf5c');
  ctx.fillStyle = '#fff6e0'; ctx.font = '800 26px Verdana, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(Math.round(s.throttle * 100) + '%', 44, H - 40);
  ctx.fillStyle = '#cdbb96'; ctx.font = '700 16px Verdana, sans-serif';
  ctx.fillText(`wind ${s.wind >= 0 ? '→' : '←'} ${Math.abs(Math.round(s.wind))} kt`, 128, H - 40);

  // bottom-right score
  card(ctx, W - 300, H - 118, 274, 92);
  label(ctx, W - 282, H - 90, 'MAIL RUN SCORE');
  ctx.fillStyle = '#ffcf5c'; ctx.font = '800 38px Verdana, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(String(s.score), W - 282, H - 48);
  ctx.fillStyle = '#cdbb96'; ctx.font = '700 16px Verdana, sans-serif';
  ctx.fillText(`gates ${s.gatesDone}/10   ${s.cockpit ? 'COCKPIT' : 'CHASE'} view (C)`, W - 282, H - 34 + 6);

  drawMinimap(ctx, s);
  drawBanner(ctx, s, t);

  // warnings
  const warn = s.stall ? '⚠ STALL — nose down, add power'
    : s.fuel < 15 && !s.finished ? '⚠ LOW FUEL — glide to the runway'
    : s.damage > 70 ? '⚠ AIRFRAME CRITICAL' : null;
  if (warn && Math.floor(t * 2.4) % 2 === 0) {
    ctx.font = '800 27px Verdana, sans-serif';
    const ww = ctx.measureText(warn).width + 56;
    ctx.fillStyle = 'rgba(120,18,28,.88)';
    ctx.beginPath(); ctx.roundRect(W / 2 - ww / 2, 146, ww, 50, 14); ctx.fill();
    ctx.strokeStyle = '#ffb0a0'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#fff0e8'; ctx.textAlign = 'center';
    ctx.fillText(warn, W / 2, 180);
  }
  // floating score popups
  for (const p of s.popups) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / 1.6);
    ctx.fillStyle = '#ffe9a8'; ctx.font = '800 44px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(p.text, W / 2 + p.x, 300 - p.age * 56);
  }
  ctx.globalAlpha = 1;
}

function drawMinimap(ctx, s) {
  const mx = W - 158, my = 348, mw = 132, mh = 196;
  card(ctx, mx, my, mw, mh);
  ctx.fillStyle = '#cdbb96'; ctx.font = '700 12px Verdana, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('ROUTE', mx + 12, my + 20);
  // island spine
  ctx.strokeStyle = 'rgba(120,220,150,.8)'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 20; i++) {
    const zz = (i / 20) * RUNWAY_Z;
    const xx = mx + mw / 2 + Math.sin(zz / 260 * 0.32) * 22;
    const yy = my + mh - 14 - (i / 20) * (mh - 44);
    i === 0 ? ctx.moveTo(xx, yy) : ctx.lineTo(xx, yy);
  }
  ctx.stroke();
  GATES.forEach((g, i) => {
    const xx = mx + mw / 2 + g.x * 0.085;
    const yy = my + mh - 14 - (g.z / RUNWAY_Z) * (mh - 44);
    ctx.fillStyle = i < s.gateIdx ? '#5ce08a' : i === s.gateIdx ? '#ffcf5c' : 'rgba(190,225,255,.85)';
    ctx.beginPath(); ctx.arc(xx, yy, i === s.gateIdx ? 6 : 4, 0, 7); ctx.fill();
  });
  // runway + plane marker
  ctx.fillStyle = '#fff2b0';
  ctx.fillRect(mx + mw / 2 - 3, my + 26, 6, 16);
  const px = mx + mw / 2 + s.x * 0.085;
  const py = my + mh - 14 - Math.min(1, s.z / RUNWAY_Z) * (mh - 44);
  ctx.fillStyle = '#ff6a55';
  ctx.beginPath(); ctx.moveTo(px, py - 9); ctx.lineTo(px - 6, py + 7); ctx.lineTo(px + 6, py + 7); ctx.closePath(); ctx.fill();
}

function drawBanner(ctx, s, t) {
  const text = s.banner;
  if (!text) return;
  ctx.font = '700 27px Georgia, serif';
  const bw = Math.min(880, ctx.measureText(text).width + 90);
  const bx = W / 2 - bw / 2, by = H - 92;
  ctx.fillStyle = 'rgba(16,10,34,.82)';
  ctx.beginPath(); ctx.roundRect(bx, by, bw, 58, 29); ctx.fill();
  ctx.strokeStyle = 'rgba(120,220,230,.75)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffcf5c'; ctx.font = '24px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('✉', bx + 34, by + 39);
  ctx.fillStyle = '#fff6e0'; ctx.font = '700 26px Georgia, serif';
  ctx.fillText(text, W / 2 + 14, by + 39);
}

export function drawTitle(ctx, t) {
  ctx.fillStyle = 'rgba(12,6,30,.45)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffcf5c'; ctx.font = '700 30px Georgia, serif';
  ctx.fillText('✉  THE EVENING POST  ✉', W / 2, 168);
  ctx.fillStyle = '#fff6e0'; ctx.font = '800 92px Georgia, serif';
  ctx.fillText('DUSK COURIER', W / 2, 262);
  ctx.fillStyle = '#ffd9a8'; ctx.font = 'italic 700 34px Georgia, serif';
  ctx.fillText('Archipelago Mail Run', W / 2, 316);
  ctx.fillStyle = 'rgba(255,246,224,.92)'; ctx.font = '600 23px Verdana, sans-serif';
  ctx.fillText('Ten delivery gates over a sunset archipelago — then land the letters home.', W / 2, 372);
  const lines = [
    'Steer  A / D or ← →  ·  mouse steers too',
    'Pitch  W / S or ↑ ↓      Throttle  SHIFT / CTRL',
    'Brake & flaps  SPACE      Cockpit view  C      Pause  P',
  ];
  ctx.font = '600 22px Verdana, sans-serif'; ctx.fillStyle = '#e8dcff';
  lines.forEach((l, i) => ctx.fillText(l, W / 2, 438 + i * 36));
  if (Math.floor(t * 1.6) % 2 === 0) {
    ctx.fillStyle = '#ffcf5c'; ctx.font = '800 30px Verdana, sans-serif';
    ctx.fillText('Press ENTER to take off', W / 2, 592);
  }
}

export function drawEnd(ctx, s) {
  ctx.fillStyle = 'rgba(12,6,30,.55)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffcf5c'; ctx.font = '700 28px Georgia, serif';
  ctx.fillText(s.landed ? '✉  DELIVERED BEFORE DARK  ✉' : '✉  THE POST MUST GO ON  ✉', W / 2, 196);
  ctx.fillStyle = '#fff6e0'; ctx.font = '800 74px Georgia, serif';
  ctx.fillText(s.landed ? 'Letters Home!' : s.crashed ? 'Down in the Drink' : 'Out of Sky', W / 2, 282);
  ctx.font = '700 30px Verdana, sans-serif'; ctx.fillStyle = '#ffd9a8';
  ctx.fillText(`Score ${s.score}   ·   Gates ${s.gatesDone}/10   ·   Time ${Math.floor(s.time / 60)}:${String(Math.floor(s.time % 60)).padStart(2, '0')}`, W / 2, 352);
  const grade = s.score >= 6500 ? 'S — Postmaster of the Isles' : s.score >= 4800 ? 'A — First-class courier'
    : s.score >= 3200 ? 'B — Reliable postie' : s.score >= 1600 ? 'C — Letters mostly dry' : 'D — The seagulls got them';
  ctx.fillStyle = '#ffcf5c'; ctx.font = '800 38px Georgia, serif';
  ctx.fillText(grade, W / 2, 424);
  ctx.fillStyle = '#e8dcff'; ctx.font = '600 24px Verdana, sans-serif';
  ctx.fillText('Press R to fly the route again', W / 2, 512);
}
