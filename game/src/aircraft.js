// The little mail plane, drawn from behind (chase view) and from the pilot's seat
// (cockpit view with lit round gauges). Both bank and pitch with the flight state.
import { VIEW } from './config.js';

export function drawChasePlane(ctx, state, t) {
  const cx = VIEW.width / 2, cy = 512 + Math.sin(t * 2.1) * 3 - state.pitch * 40;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-state.roll * 0.82);
  // soft shadow of the plane on the fields far below is drawn by the caller.
  // tailplane and fin
  ctx.fillStyle = '#b8433a';
  ctx.beginPath(); ctx.moveTo(-118, 26); ctx.lineTo(-30, 8); ctx.lineTo(30, 8); ctx.lineTo(118, 26);
  ctx.lineTo(104, 40); ctx.lineTo(-104, 40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d95448';
  ctx.beginPath(); ctx.moveTo(-8, 14); ctx.lineTo(0, -64); ctx.lineTo(16, -58); ctx.lineTo(14, 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f3e3c2'; ctx.fillRect(-2, -62, 13, 12); // fin flash
  // main wing, cream with red tips, slight dihedral
  const wing = ctx.createLinearGradient(-330, 0, 330, 0);
  wing.addColorStop(0, '#c94a3e'); wing.addColorStop(0.16, '#f0dcb4'); wing.addColorStop(0.5, '#f7ead0');
  wing.addColorStop(0.84, '#f0dcb4'); wing.addColorStop(1, '#c94a3e');
  ctx.fillStyle = wing;
  ctx.beginPath();
  ctx.moveTo(-336, 34); ctx.lineTo(-70, -6); ctx.lineTo(70, -6); ctx.lineTo(336, 34);
  ctx.lineTo(322, 58); ctx.lineTo(60, 30); ctx.lineTo(-60, 30); ctx.lineTo(-322, 58);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,50,30,0.45)'; ctx.lineWidth = 2; ctx.stroke();
  // aileron hints
  ctx.strokeStyle = 'rgba(120,70,40,0.5)';
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(s * 210, 16); ctx.lineTo(s * 318, 42); ctx.stroke();
  }
  // fuselage, tapering away from the camera
  const body = ctx.createLinearGradient(0, -70, 0, 60);
  body.addColorStop(0, '#f7ead0'); body.addColorStop(0.55, '#e8cf9f'); body.addColorStop(1, '#b98d5a');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.bezierCurveTo(34, -60, 40, -6, 34, 34);
  ctx.bezierCurveTo(28, 62, -28, 62, -34, 34);
  ctx.bezierCurveTo(-40, -6, -34, -60, 0, -78);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,50,30,0.5)'; ctx.stroke();
  // red cheatline and mail sack marking
  ctx.fillStyle = '#c94a3e'; ctx.fillRect(-35, 16, 70, 9);
  ctx.fillStyle = '#7a3b2e'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('MAIL', 0, 48);
  // canopy glass catching the sunset
  const glass = ctx.createLinearGradient(-24, -72, 24, -18);
  glass.addColorStop(0, '#ffe2ae'); glass.addColorStop(0.45, '#7fb6c9'); glass.addColorStop(1, '#2e4a66');
  ctx.fillStyle = glass;
  ctx.beginPath(); ctx.ellipse(0, -42, 23, 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,30,0.65)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.ellipse(-8, -56, 6, 13, -0.4, 0, Math.PI * 2); ctx.fill();
  // wheel spats
  ctx.fillStyle = '#8a4a3a';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * 58, 66, 13, 20, s * 0.15, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = '#5a4030'; ctx.lineWidth = 5;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 30, 38); ctx.lineTo(s * 56, 62); ctx.stroke(); }
  // navigation lights: red left, green right, white tail, all lit
  const nav = [[-334, 40, '#ff4a3e'], [334, 40, '#3eff7a'], [0, 30, '#ffffff']];
  for (const [x, y, c] of nav) {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, 20);
    glow.addColorStop(0, c); glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function gauge(ctx, x, y, r, label, value01, text, needleColor) {
  ctx.fillStyle = '#10141f'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c8a86a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,230,180,0.85)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + i * (Math.PI * 1.5 / 10);
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r - 9), y + Math.sin(a) * (r - 9));
    ctx.lineTo(x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3));
    ctx.stroke();
  }
  const na = Math.PI * 0.75 + Math.max(0, Math.min(1, value01)) * Math.PI * 1.5;
  ctx.strokeStyle = needleColor; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(na) * (r - 12), y + Math.sin(na) * (r - 12)); ctx.stroke();
  ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffdf9e'; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center';
  ctx.fillText(label, x, y + r * 0.52);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 17px monospace';
  ctx.fillText(text, x, y + r * 0.52 + 19);
}

// Cockpit view: glareshield, six lit gauges, compass strip and the nose ahead.
export function drawCockpit(ctx, state) {
  const W = VIEW.width, H = VIEW.height;
  // nose and cowling
  ctx.fillStyle = '#a83e34';
  ctx.beginPath(); ctx.moveTo(W / 2 - 120, H - 210); ctx.lineTo(W / 2 - 46, H - 300);
  ctx.lineTo(W / 2 + 46, H - 300); ctx.lineTo(W / 2 + 120, H - 210); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,190,130,0.5)'; ctx.fillRect(W / 2 - 46, H - 300, 92, 8);
  // spinning prop disc
  ctx.fillStyle = 'rgba(30,26,34,0.28)';
  ctx.beginPath(); ctx.ellipse(W / 2, H - 330, 150, 150, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(240,220,190,0.35)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(W / 2, H - 330, 150, 150, 0, 0, Math.PI * 2); ctx.stroke();
  // instrument panel
  const panel = ctx.createLinearGradient(0, H - 230, 0, H);
  panel.addColorStop(0, '#2a2f3d'); panel.addColorStop(1, '#141824');
  ctx.fillStyle = panel;
  ctx.beginPath();
  ctx.moveTo(60, H); ctx.lineTo(120, H - 218); ctx.quadraticCurveTo(W / 2, H - 268, W - 120, H - 218);
  ctx.lineTo(W - 60, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c8a86a'; ctx.lineWidth = 3; ctx.stroke();
  // warm instrument lighting wash
  const wash = ctx.createRadialGradient(W / 2, H - 90, 60, W / 2, H - 90, 620);
  wash.addColorStop(0, 'rgba(255,190,110,0.20)'); wash.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = wash; ctx.fillRect(0, H - 280, W, 280);
  gauge(ctx, 300, H - 118, 62, 'AIRSPEED KT', state.speed / 180, String(Math.round(state.speed)), '#8dffb0');
  gauge(ctx, 470, H - 128, 62, 'ALTITUDE FT', state.alt / 2400, String(Math.round(state.alt)), '#ffd166');
  gauge(ctx, 640, H - 118, 62, 'VERT SPEED', 0.5 + state.vspeed / 2400, (state.vspeed >= 0 ? '+' : '') + Math.round(state.vspeed), '#7ee8d8');
  gauge(ctx, 810, H - 128, 62, 'HEADING', state.heading / 360, String(Math.round(state.heading)).padStart(3, '0') + '°', '#ffffff');
  gauge(ctx, 980, H - 118, 62, 'FUEL %', state.fuel / 100, String(Math.round(state.fuel)), state.fuel < 25 ? '#ff7a6e' : '#ffcf6e');
  // attitude ball between the rows
  const ax = 640, ay = H - 238;
  ctx.save(); ctx.beginPath(); ctx.arc(ax, ay, 44, 0, Math.PI * 2); ctx.clip();
  ctx.translate(ax, ay); ctx.rotate(state.roll); ctx.translate(0, state.pitch * 60);
  ctx.fillStyle = '#4a7ea6'; ctx.fillRect(-60, -70, 120, 70);
  ctx.fillStyle = '#8a5a34'; ctx.fillRect(-60, 0, 120, 70);
  ctx.restore();
  ctx.strokeStyle = '#c8a86a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(ax, ay, 44, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(ax - 30, ay); ctx.lineTo(ax - 10, ay); ctx.lineTo(ax, ay + 8);
  ctx.lineTo(ax + 10, ay); ctx.lineTo(ax + 30, ay); ctx.stroke();
  // throttle quadrant
  ctx.fillStyle = '#10141f'; ctx.fillRect(1086, H - 196, 66, 150);
  ctx.strokeStyle = '#c8a86a'; ctx.strokeRect(1086, H - 196, 66, 150);
  const ty = H - 56 - state.throttle * 128;
  ctx.fillStyle = '#c94a3e'; ctx.beginPath(); ctx.arc(1119, ty, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffdf9e'; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center';
  ctx.fillText('THROTTLE', 1119, H - 206);
  ctx.fillText(Math.round(state.throttle * 100) + '%', 1119, H - 26);
  // yoke
  ctx.strokeStyle = '#0d0f16'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.save(); ctx.translate(640, H - 18); ctx.rotate(-state.roll * 0.7);
  ctx.beginPath(); ctx.moveTo(-95, -38); ctx.quadraticCurveTo(0, 6, 95, -38); ctx.stroke();
  ctx.restore();
}
