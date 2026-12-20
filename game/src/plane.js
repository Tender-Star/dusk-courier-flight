// The mail plane: chase view sprite and cockpit view, drawn with paths.
import { W, H } from './config.js';

// Chase view: big, centred, banked with the turn. roll/pitch in radians-ish units.
export function drawPlaneChase(ctx, t, roll, pitch, throttle, damage) {
  const cx = W / 2, cy = H * 0.74 + pitch * 46 + Math.sin(t * 2.1) * 3;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(roll * 0.62);
  const wing = 430;                       // half wingspan px
  const droop = 26 + Math.abs(roll) * 30;
  // soft shadow glow under the plane
  ctx.fillStyle = 'rgba(20,8,40,.28)';
  ctx.beginPath(); ctx.ellipse(0, 96, 300, 30, 0, 0, 7); ctx.fill();
  // contrail ribbons from wingtips
  for (const side of [-1, 1]) {
    const grad = ctx.createLinearGradient(side * wing, droop, side * (wing + 190), droop + 120);
    grad.addColorStop(0, 'rgba(255,235,210,.5)'); grad.addColorStop(1, 'rgba(255,235,210,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(side * wing, droop - 4); ctx.lineTo(side * (wing + 200), droop + 118);
    ctx.lineTo(side * (wing + 168), droop + 128); ctx.lineTo(side * wing, droop + 8);
    ctx.closePath(); ctx.fill();
  }
  // main wing with sunset gradient + red tips
  for (const side of [-1, 1]) {
    const wg = ctx.createLinearGradient(0, 0, side * wing, droop);
    wg.addColorStop(0, '#f7e3c2'); wg.addColorStop(0.75, '#eebd8d'); wg.addColorStop(1, '#d96a4e');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(side * 34, -16);
    ctx.quadraticCurveTo(side * wing * 0.55, droop * 0.32 - 20, side * wing, droop - 9);
    ctx.quadraticCurveTo(side * wing * 0.6, droop * 0.6 + 16, side * 40, 30);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,60,40,.45)'; ctx.lineWidth = 2; ctx.stroke();
    // aileron line + registration stripes
    ctx.strokeStyle = 'rgba(150,80,50,.5)';
    ctx.beginPath(); ctx.moveTo(side * wing * 0.62, droop * 0.42 + 2); ctx.lineTo(side * wing * 0.97, droop - 4); ctx.stroke();
    // nav light
    ctx.fillStyle = side < 0 ? '#ff4d4d' : '#3dff7a';
    ctx.beginPath(); ctx.arc(side * wing, droop - 6, 7, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.beginPath(); ctx.arc(side * wing, droop - 6, 3, 0, 7); ctx.fill();
  }
  // tailplane + fin
  ctx.fillStyle = '#eebd8d';
  ctx.beginPath(); ctx.moveTo(-118, 86); ctx.lineTo(118, 86); ctx.lineTo(88, 108); ctx.lineTo(-88, 108); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c33d4e';
  ctx.beginPath(); ctx.moveTo(-16, 92); ctx.quadraticCurveTo(0, 30, 14, 92); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9b8'; ctx.font = '700 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('✉', 0, 84);
  // fuselage
  const fg = ctx.createLinearGradient(-58, 0, 58, 0);
  fg.addColorStop(0, '#d9a878'); fg.addColorStop(0.42, '#f9ecd2'); fg.addColorStop(1, '#c98d5f');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.moveTo(0, -118);
  ctx.bezierCurveTo(46, -104, 58, -40, 52, 34);
  ctx.bezierCurveTo(48, 84, 30, 116, 0, 120);
  ctx.bezierCurveTo(-30, 116, -48, 84, -52, 34);
  ctx.bezierCurveTo(-58, -40, -46, -104, 0, -118);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,60,40,.4)'; ctx.lineWidth = 2; ctx.stroke();
  // cheatline + MAIL lettering
  ctx.fillStyle = '#c33d4e'; ctx.fillRect(-52, 44, 104, 13);
  ctx.fillStyle = '#7a2c38'; ctx.font = '700 21px Georgia, serif';
  ctx.fillText('M A I L', 0, 84);
  // canopy with sunset reflection
  const cg = ctx.createLinearGradient(-30, -108, 30, -30);
  cg.addColorStop(0, '#bfe6ff'); cg.addColorStop(0.55, '#4a7fb8'); cg.addColorStop(1, '#274a7d');
  ctx.fillStyle = cg;
  ctx.beginPath(); ctx.ellipse(0, -66, 31, 47, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,190,120,.75)';
  ctx.beginPath(); ctx.ellipse(-9, -84, 12, 24, -0.35, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  ctx.beginPath(); ctx.ellipse(-13, -92, 5, 12, -0.35, 0, 7); ctx.fill();
  // side windows
  ctx.fillStyle = 'rgba(70,120,180,.9)';
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.ellipse(side * 44, -6 + i * 22, 7, 9, side * 0.25, 0, 7); ctx.fill();
  }
  // landing gear
  ctx.strokeStyle = '#4a3440'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(side * 30, 66); ctx.lineTo(side * 66, 116); ctx.stroke();
    ctx.fillStyle = '#33222e';
    ctx.beginPath(); ctx.ellipse(side * 70, 124, 17, 21, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#8a6a55';
    ctx.beginPath(); ctx.ellipse(side * 70, 124, 7, 9, 0, 0, 7); ctx.fill();
  }
  // prop blur disc ahead of the nose (seen edge-on from behind: a shimmering arc)
  ctx.strokeStyle = `rgba(255,240,215,${0.25 + throttle * 0.4})`;
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(0, -122, 88, 13, 0, 0, 7); ctx.stroke();
  // damage smoke
  if (damage > 35) {
    for (let i = 0; i < 7; i++) {
      const sy = -70 - i * 26 - (t * 60 + i * 37) % 30;
      ctx.fillStyle = `rgba(60,50,70,${0.34 - i * 0.04})`;
      ctx.beginPath(); ctx.arc(Math.sin(t * 3 + i) * 14, sy, 13 + i * 6, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
}

// Cockpit view: panel, lit gauges, yoke, windshield frame.
export function drawCockpit(ctx, t, roll, s) {
  // windshield pillars
  ctx.fillStyle = '#241a30';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(150, 0); ctx.lineTo(330, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W - 150, 0); ctx.lineTo(W - 330, H); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  ctx.fillRect(0, 0, W, 34);
  // glareshield + panel
  const pg = ctx.createLinearGradient(0, H - 300, 0, H);
  pg.addColorStop(0, '#3a2b44'); pg.addColorStop(1, '#1d1428');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.moveTo(120, H); ctx.quadraticCurveTo(W / 2, H - 330, W - 120, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,190,120,.5)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(120, H); ctx.quadraticCurveTo(W / 2, H - 330, W - 120, H); ctx.stroke();
  // gauges
  const gauges = [
    { x: 430, y: H - 150, r: 62, label: 'AIRSPEED', val: s.speed / 180, text: Math.round(s.speed) + ' kt' },
    { x: 640, y: H - 168, r: 72, label: 'ATTITUDE', val: null, text: '' },
    { x: 850, y: H - 150, r: 62, label: 'ALTITUDE', val: (s.alt % 1000) / 1000, text: Math.round(s.alt * 3.28) + ' ft' },
    { x: 320, y: H - 84, r: 40, label: 'FUEL', val: s.fuel / 100, text: Math.round(s.fuel) + '%' },
    { x: 960, y: H - 84, r: 40, label: 'HEADING', val: ((s.heading % 360) + 360) % 360 / 360, text: String(Math.round(((s.heading % 360) + 360) % 360)).padStart(3, '0') + '°' },
  ];
  for (const gdef of gauges) {
    ctx.fillStyle = '#120c1e';
    ctx.beginPath(); ctx.arc(gdef.x, gdef.y, gdef.r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c9a35f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(gdef.x, gdef.y, gdef.r, 0, 7); ctx.stroke();
    if (gdef.label === 'ATTITUDE') {
      ctx.save();
      ctx.beginPath(); ctx.arc(gdef.x, gdef.y, gdef.r - 5, 0, 7); ctx.clip();
      ctx.translate(gdef.x, gdef.y); ctx.rotate(-roll * 0.8);
      ctx.fillStyle = '#3e7cb1'; ctx.fillRect(-gdef.r, -gdef.r + s.pitch * 60, gdef.r * 2, gdef.r);
      ctx.fillStyle = '#8a5a35'; ctx.fillRect(-gdef.r, s.pitch * 60, gdef.r * 2, gdef.r);
      ctx.restore();
      ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(gdef.x - 34, gdef.y); ctx.lineTo(gdef.x - 10, gdef.y); ctx.lineTo(gdef.x, gdef.y + 8);
      ctx.lineTo(gdef.x + 10, gdef.y); ctx.lineTo(gdef.x + 34, gdef.y); ctx.stroke();
    } else {
      for (let i = 0; i <= 10; i++) {
        const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
        ctx.strokeStyle = 'rgba(255,240,210,.8)'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(gdef.x + Math.cos(a) * (gdef.r - 12), gdef.y + Math.sin(a) * (gdef.r - 12));
        ctx.lineTo(gdef.x + Math.cos(a) * (gdef.r - 5), gdef.y + Math.sin(a) * (gdef.r - 5)); ctx.stroke();
      }
      const a = Math.PI * 0.75 + Math.max(0, Math.min(1, gdef.val)) * Math.PI * 1.5;
      ctx.strokeStyle = '#ffcf5c'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(gdef.x, gdef.y);
      ctx.lineTo(gdef.x + Math.cos(a) * (gdef.r - 16), gdef.y + Math.sin(a) * (gdef.r - 16)); ctx.stroke();
      ctx.fillStyle = '#ffe9b8'; ctx.beginPath(); ctx.arc(gdef.x, gdef.y, 5, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#d8c9a8'; ctx.font = '700 13px Verdana, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(gdef.label, gdef.x, gdef.y + gdef.r + 20);
    if (gdef.text) { ctx.fillStyle = '#fff3d0'; ctx.font = '700 17px Verdana, sans-serif'; ctx.fillText(gdef.text, gdef.x, gdef.y + gdef.r - 12); }
  }
  // yoke, turned with the bank
  ctx.save(); ctx.translate(W / 2, H - 58); ctx.rotate(roll * 0.7);
  ctx.strokeStyle = '#171020'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-118, -34); ctx.quadraticCurveTo(0, 26, 118, -34); ctx.stroke();
  ctx.strokeStyle = '#4a3560'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-118, -38); ctx.quadraticCurveTo(0, 20, 118, -38); ctx.stroke();
  ctx.fillStyle = '#c33d4e'; ctx.beginPath(); ctx.arc(0, 4, 17, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffe9b8'; ctx.font = '15px Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText('✉', 0, 10);
  ctx.restore();
  // throttle quadrant
  ctx.fillStyle = '#171020'; ctx.fillRect(1086, H - 196, 66, 150);
  ctx.strokeStyle = '#c9a35f'; ctx.lineWidth = 2; ctx.strokeRect(1086, H - 196, 66, 150);
  ctx.fillStyle = '#d8c9a8'; ctx.font = '700 12px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('THROTTLE', 1119, H - 208);
  const ty = H - 66 - s.throttle * 112;
  ctx.strokeStyle = '#8a6a9a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(1119, H - 52); ctx.lineTo(1119, ty); ctx.stroke();
  ctx.fillStyle = '#e2543e'; ctx.beginPath(); ctx.arc(1119, ty, 15, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(1114, ty - 5, 5, 0, 7); ctx.fill();
  // compass card on the glareshield
  ctx.fillStyle = 'rgba(18,12,30,.88)';
  ctx.beginPath(); ctx.ellipse(W / 2, 66, 92, 30, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#c9a35f'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffe9b8'; ctx.font = '700 24px Verdana, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(String(Math.round(((s.heading % 360) + 360) % 360)).padStart(3, '0') + '°', W / 2, 76);
}
