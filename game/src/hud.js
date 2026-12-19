// The heads-up display: altitude / speed / heading tapes that stay readable when
// shrunk, fuel and damage bars, score, mission banner and the title/help cards.
import { VIEW, COLORS } from './config.js';

function tape(ctx, x, y, w, label, value, unit, frac, color) {
  ctx.fillStyle = COLORS.panel;
  ctx.beginPath(); ctx.roundRect(x, y, w, 74, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.65)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#cdbf9e'; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'left';
  ctx.fillText(label, x + 14, y + 24);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 32px monospace';
  ctx.fillText(value, x + 14, y + 58);
  ctx.fillStyle = '#cdbf9e'; ctx.font = 'bold 15px monospace';
  ctx.fillText(unit, x + w - 44, y + 58);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x + 14, y + 64, w - 28, 5);
  ctx.fillStyle = color; ctx.fillRect(x + 14, y + 64, (w - 28) * Math.max(0, Math.min(1, frac)), 5);
}

export function drawHud(ctx, state, missionLabel) {
  // heading strip across the top
  ctx.fillStyle = COLORS.panel;
  ctx.beginPath(); ctx.roundRect(VIEW.width / 2 - 230, 16, 460, 46, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.65)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 17px monospace'; ctx.textAlign = 'center';
  for (let d = -60; d <= 60; d += 15) {
    const hdg = ((Math.round(state.heading / 15) * 15 + d) % 360 + 360) % 360;
    const x = VIEW.width / 2 + d * 3.4 - (state.heading % 15) * 3.4;
    const label = hdg === 0 ? 'N' : hdg === 90 ? 'E' : hdg === 180 ? 'S' : hdg === 270 ? 'W' : String(hdg / 10);
    ctx.globalAlpha = d === 0 ? 1 : 0.65;
    ctx.fillText(label, x, 46);
    ctx.fillRect(x - 1, 50, 2, 8);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.hudAmber;
  ctx.beginPath(); ctx.moveTo(VIEW.width / 2 - 8, 14); ctx.lineTo(VIEW.width / 2 + 8, 14);
  ctx.lineTo(VIEW.width / 2, 26); ctx.closePath(); ctx.fill();
  ctx.font = 'bold 19px monospace';
  ctx.fillText(String(Math.round(state.heading)).padStart(3, '0') + '°', VIEW.width / 2 + 196, 46);

  tape(ctx, 26, 120, 196, 'ALTITUDE', String(Math.round(state.alt)), 'ft', state.alt / 2400, COLORS.hudGreen);
  tape(ctx, 26, 208, 196, 'AIRSPEED', String(Math.round(state.speed)), 'kt',
    state.speed / 180, state.speed < 58 ? COLORS.hudRed : COLORS.hudGreen);
  tape(ctx, VIEW.width - 222, 120, 196, 'FUEL', String(Math.round(state.fuel)), '%',
    state.fuel / 100, state.fuel < 25 ? COLORS.hudRed : COLORS.hudAmber);
  tape(ctx, VIEW.width - 222, 208, 196, 'DAMAGE', String(Math.round(state.damage)), '%',
    state.damage / 100, state.damage > 60 ? COLORS.hudRed : COLORS.hudAmber);

  // throttle lever readout, bottom left
  ctx.fillStyle = COLORS.panel;
  ctx.beginPath(); ctx.roundRect(26, VIEW.height - 118, 196, 92, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.65)'; ctx.stroke();
  ctx.fillStyle = '#cdbf9e'; ctx.font = 'bold 14px monospace'; ctx.textAlign = 'left';
  ctx.fillText('THROTTLE  SHIFT/CTRL', 40, VIEW.height - 92);
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(40, VIEW.height - 80, 168, 16);
  ctx.fillStyle = COLORS.hudAmber; ctx.fillRect(40, VIEW.height - 80, 168 * state.throttle, 16);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 24px monospace';
  ctx.fillText(Math.round(state.throttle * 100) + '%', 40, VIEW.height - 38);
  ctx.fillStyle = '#cdbf9e'; ctx.font = 'bold 14px monospace';
  ctx.fillText(state.wind > 0 ? `crosswind → ${Math.abs(Math.round(state.wind))} kt` : `crosswind ← ${Math.abs(Math.round(state.wind))} kt`, 104, VIEW.height - 38);

  // score and mission, bottom right
  ctx.fillStyle = COLORS.panel;
  ctx.beginPath(); ctx.roundRect(VIEW.width - 322, VIEW.height - 118, 296, 92, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.65)'; ctx.stroke();
  ctx.fillStyle = '#cdbf9e'; ctx.font = 'bold 14px monospace';
  ctx.fillText('MAIL RUN SCORE', VIEW.width - 308, VIEW.height - 92);
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 34px monospace';
  ctx.fillText(String(state.score), VIEW.width - 308, VIEW.height - 54);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 16px monospace';
  ctx.fillText(`gates ${state.gatesDone}/${state.gatesTotal}   ${state.view === 'cockpit' ? 'COCKPIT' : 'CHASE'} view (C)`, VIEW.width - 308, VIEW.height - 34);

  // mission banner
  if (missionLabel) {
    ctx.fillStyle = 'rgba(20,14,40,0.78)';
    ctx.beginPath(); ctx.roundRect(VIEW.width / 2 - 320, VIEW.height - 66, 640, 46, 23); ctx.fill();
    ctx.strokeStyle = 'rgba(126,232,216,0.8)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#eafff8'; ctx.font = 'bold 21px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(missionLabel, VIEW.width / 2, VIEW.height - 36);
  }
  // warnings
  const warn = state.stalled ? '⚠ STALL — nose down, add power'
    : state.fuel < 18 && state.phase === 'flying' ? '⚠ LOW FUEL — head for the runway'
    : state.damage > 70 ? '⚠ AIRFRAME DAMAGE — land soon' : '';
  if (warn) {
    ctx.fillStyle = 'rgba(120,20,16,0.85)';
    ctx.beginPath(); ctx.roundRect(VIEW.width / 2 - 280, 126, 560, 44, 22); ctx.fill();
    ctx.fillStyle = '#ffe2dc'; ctx.font = 'bold 22px monospace'; ctx.textAlign = 'center';
    ctx.fillText(warn, VIEW.width / 2, 155);
  }
  if (state.flash && state.flashT > 0) {
    ctx.globalAlpha = Math.min(1, state.flashT);
    ctx.fillStyle = '#fff2cf'; ctx.font = 'bold 44px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(state.flash, VIEW.width / 2, 240);
    ctx.globalAlpha = 1;
  }
}

export function drawTitleCard(ctx, state) {
  ctx.fillStyle = 'rgba(16,10,36,0.55)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText('DUSK COURIER', VIEW.width / 2, 196);
  ctx.fillStyle = '#fff2cf'; ctx.font = 'italic 27px Georgia, serif';
  ctx.fillText('the evening mail run — gates, river, runway, home before dark', VIEW.width / 2, 242);
  const lines = [
    'A / D or ← →   bank and turn        W / S   climb and descend',
    'SHIFT / CTRL   throttle up / down    SPACE   brake & flaps',
    'Hold mouse     steer toward pointer  C  cockpit view    P  pause',
    'Fly every glowing gate, mind fuel, stall and crosswind, then land gently.',
  ];
  ctx.font = 'bold 23px monospace'; ctx.fillStyle = '#eafff8';
  lines.forEach((line, i) => ctx.fillText(line, VIEW.width / 2, 330 + i * 40));
  ctx.fillStyle = '#8dffb0'; ctx.font = 'bold 30px monospace';
  ctx.fillText('press any key to take off', VIEW.width / 2, 560);
}

export function drawEndCard(ctx, state) {
  ctx.fillStyle = 'rgba(16,10,36,0.62)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  const won = state.phase === 'landed';
  ctx.fillStyle = won ? '#8dffb0' : '#ff9a8a'; ctx.font = 'bold 68px Georgia, serif';
  ctx.fillText(won ? 'MAIL DELIVERED' : state.endTitle || 'DOWN IN THE VALLEY', VIEW.width / 2, 230);
  ctx.fillStyle = '#fff2cf'; ctx.font = 'italic 27px Georgia, serif';
  ctx.fillText(state.endLine || '', VIEW.width / 2, 282);
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 40px monospace';
  ctx.fillText(`score ${state.score}   ·   gates ${state.gatesDone}/${state.gatesTotal}   ·   grade ${state.grade}`, VIEW.width / 2, 360);
  ctx.fillStyle = '#eafff8'; ctx.font = 'bold 24px monospace';
  ctx.fillText(`fuel left ${Math.round(state.fuel)}%   damage ${Math.round(state.damage)}%   time ${Math.round(state.elapsed)}s`, VIEW.width / 2, 410);
  ctx.fillStyle = '#8dffb0'; ctx.font = 'bold 29px monospace';
  ctx.fillText('press R to fly the run again', VIEW.width / 2, 500);
}

export function drawPauseCard(ctx) {
  ctx.fillStyle = 'rgba(16,10,36,0.55)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffd166'; ctx.font = 'bold 60px Georgia, serif';
  ctx.fillText('PAUSED', VIEW.width / 2, 330);
  ctx.fillStyle = '#eafff8'; ctx.font = 'bold 24px monospace';
  ctx.fillText('P to resume · R to restart · M for sound', VIEW.width / 2, 390);
}
