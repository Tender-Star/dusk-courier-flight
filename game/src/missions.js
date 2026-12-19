// The evening mail run: a chain of gates with different jobs — climb through the
// high ring, skim the river checkpoint, thread the valley, then land at home.
import { project } from './terrain.js';
import { COLORS, VIEW } from './config.js';

export function buildCourse() {
  return [
    { kind: 'ring', label: 'Gate 1 · Climb through the sunset ring', z: 2600, x: 0, alt: 950, radius: 150, points: 300 },
    { kind: 'ring', label: 'Gate 2 · Bank left over the pines', z: 5200, x: -170, alt: 1150, radius: 140, points: 350 },
    { kind: 'checkpoint', label: 'Checkpoint · Skim the river bend, stay low', z: 7800, x: -40, alt: 420, radius: 170, points: 450 },
    { kind: 'ring', label: 'Gate 3 · Thread the valley, mind the crosswind', z: 10400, x: 180, alt: 820, radius: 130, points: 500 },
    { kind: 'ring', label: 'Gate 4 · High gate over the ridge shoulder', z: 13000, x: -120, alt: 1500, radius: 140, points: 550 },
    { kind: 'checkpoint', label: 'Checkpoint · Village flypast, wings level', z: 15600, x: 60, alt: 640, radius: 165, points: 500 },
    { kind: 'ring', label: 'Gate 5 · Final turn onto the home stretch', z: 18200, x: 0, alt: 900, radius: 145, points: 600 },
    { kind: 'landing', label: 'Land on the lit runway, gentle and slow', z: 20800, x: 0, alt: 0, radius: 60, points: 1000 },
  ];
}

export function drawGates(ctx, state, gates, nextIndex, t) {
  // far gates first so the next one paints on top
  for (let i = gates.length - 1; i >= 0; i--) {
    const gate = gates[i];
    if (gate.kind === 'landing') continue;
    const p = project(state, gate.x, gate.alt, gate.z);
    if (!p || p.dz > 5200) continue;
    const r = Math.max(6, gate.radius * p.scale);
    const isNext = i === nextIndex, done = i < nextIndex;
    const color = done ? COLORS.ringDone : isNext ? COLORS.ringNext : COLORS.ringLater;
    ctx.save();
    ctx.globalAlpha = done ? 0.35 : isNext ? 1 : 0.72;
    // halo
    const halo = ctx.createRadialGradient(p.x, p.y, r * 0.7, p.x, p.y, r * 1.45);
    halo.addColorStop(0, 'rgba(255,209,102,0)');
    halo.addColorStop(0.78, isNext ? 'rgba(255,190,90,0.40)' : 'rgba(126,232,216,0.22)');
    halo.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.45, 0, Math.PI * 2); ctx.fill();
    // the ring itself, with chasing bulbs so it reads at thumbnail size
    ctx.strokeStyle = color; ctx.lineWidth = Math.max(3, r * 0.075);
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = Math.max(1.5, r * 0.028);
    ctx.beginPath(); ctx.arc(p.x, p.y, r * 0.93, 0, Math.PI * 2); ctx.stroke();
    const bulbs = 16;
    for (let b = 0; b < bulbs; b++) {
      const a = (b / bulbs) * Math.PI * 2 + (isNext ? t * 1.6 : 0);
      const lit = isNext ? (b + Math.floor(t * 6)) % 2 === 0 : true;
      ctx.fillStyle = lit ? '#fff6d8' : color;
      ctx.beginPath();
      ctx.arc(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, Math.max(2, r * 0.045), 0, Math.PI * 2);
      ctx.fill();
    }
    if (isNext && r > 26) {
      ctx.fillStyle = '#fff2cf'; ctx.font = `bold ${Math.min(30, r * 0.3)}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillText(gate.kind === 'checkpoint' ? 'CHECKPOINT' : 'GATE ' + (i + 1), p.x, p.y - r - 14);
    }
    ctx.restore();
  }
}

// Guidance arrow + distance to the next objective, pinned near the top centre.
export function drawGuide(ctx, state, gate) {
  if (!gate) return;
  const p = project(state, gate.x, Math.max(gate.alt, 60), gate.z);
  const dist = Math.max(0, Math.round(gate.z - state.z));
  ctx.save();
  ctx.fillStyle = 'rgba(12,16,28,0.72)';
  ctx.beginPath(); ctx.roundRect(VIEW.width / 2 - 150, 74, 300, 40, 20); ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.8)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 20px monospace'; ctx.textAlign = 'center';
  const arrow = !p ? '▲' : p.x < VIEW.width / 2 - 70 ? '◀' : p.x > VIEW.width / 2 + 70 ? '▶' : '▲';
  ctx.fillText(`${arrow}  ${dist} m to ${gate.kind === 'landing' ? 'runway' : 'next gate'}`, VIEW.width / 2, 101);
  ctx.restore();
}
