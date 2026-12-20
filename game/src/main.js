// Dusk Courier — Archipelago Mail Run.
// Fly ten delivery gates over a sunset archipelago, manage fuel, wind and
// damage, then land on the lit runway before dark. Keyboard + mouse, static.
import { W, H, GATES, RUNWAY_Z } from './config.js';
import { drawSky, drawGround, drawGate, drawRunway } from './world.js';
import { drawPlaneChase, drawCockpit } from './plane.js';
import { drawHud, drawTitle, drawEnd } from './hud.js';
import { initAudio, setEngine, toggleMute, sfx } from './audio.js';

const canvas = document.getElementById('sky');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

const keys = {};
let mouseX = null, mouseY = null;
addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  initAudio();
  if (e.code === 'Enter' && state.phase === 'title') startRun();
  if (e.code === 'KeyR' && state.phase !== 'title') startRun();
  if (e.code === 'KeyC') state.cockpit = !state.cockpit;
  if (e.code === 'KeyM') toggleMute();
  if (e.code === 'KeyP' && state.phase === 'fly') state.paused = !state.paused;
});
addEventListener('keyup', (e) => { keys[e.code] = false; });
canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  mouseX = (e.clientX - r.left) / r.width;
  mouseY = (e.clientY - r.top) / r.height;
});
canvas.addEventListener('mousedown', () => { initAudio(); if (state.phase === 'title') startRun(); });

function freshState() {
  return {
    phase: 'title', paused: false, cockpit: false,
    x: 0, alt: 250, z: 0, vx: 0, vy: 0,
    speed: 112, throttle: 0.68, roll: 0, pitch: 0, heading: 42,
    fuel: 100, damage: 0, wind: -6, stall: false,
    gateIdx: 0, gatesDone: 0, combo: 0, score: 0, time: 0,
    landing: false, landed: false, crashed: false, finished: false,
    banner: GATES[0].label, popups: [], shake: 0, warnAt: 0,
  };
}
let state = freshState();
function startRun() { const cock = state.cockpit; state = freshState(); state.phase = 'fly'; state.cockpit = cock; }

// Deterministic poses for screenshots (?shot=1..4): rich, readable frames.
function poseShot(n) {
  state = freshState(); state.phase = 'fly';
  if (n === 1) { Object.assign(state, { z: 620, alt: 252, x: -14, speed: 118, throttle: 0.72, fuel: 92, heading: 42, roll: 0.10 }); }
  if (n === 2) { Object.assign(state, { z: 7400, alt: 150, x: 30, speed: 124, throttle: 0.78, fuel: 64, heading: 68, roll: -0.16, gateIdx: 3, gatesDone: 3, score: 2100, cockpit: true, banner: GATES[3].label }); }
  if (n === 3) { Object.assign(state, { z: 11200, alt: 318, x: -180, speed: 132, throttle: 0.84, fuel: 47, damage: 9, heading: 96, roll: 0.52, pitch: -0.12, gateIdx: 5, gatesDone: 5, score: 3950, banner: GATES[5].label, wind: -14 });
    state.popups = [{ text: '+650  island threaded', x: 0, age: 0.25 }]; }
  if (n === 4) { Object.assign(state, { z: RUNWAY_Z - 1500, alt: 128, x: 8, speed: 88, throttle: 0.42, fuel: 21, heading: 42, roll: 0.04, pitch: 0.16, gateIdx: 10, gatesDone: 10, score: 6200, landing: true, banner: 'Final approach — runway lights ahead, flare gently' }); }
}
if (shotMode) poseShot(Number(shotMode) || 1);

function update(dt, t) {
  const s = state;
  if (s.phase !== 'fly' || s.paused || shotMode) return;
  s.time += dt;
  // --- controls: keyboard first, mouse as a gentle stick ---
  let steer = 0, pitchIn = 0;
  if (keys.KeyA || keys.ArrowLeft) steer -= 1;
  if (keys.KeyD || keys.ArrowRight) steer += 1;
  if (keys.KeyW || keys.ArrowUp) pitchIn -= 1;      // push: nose down
  if (keys.KeyS || keys.ArrowDown) pitchIn += 1;    // pull: climb
  if (mouseX !== null && steer === 0) steer = Math.max(-1, Math.min(1, (mouseX - 0.5) * 2.6));
  if (mouseY !== null && pitchIn === 0) pitchIn = Math.max(-1, Math.min(1, (0.52 - mouseY) * 2.4));
  if (keys.ShiftLeft || keys.ShiftRight) s.throttle = Math.min(1, s.throttle + dt * 0.55);
  if (keys.ControlLeft || keys.ControlRight) s.throttle = Math.max(0, s.throttle - dt * 0.55);
  const braking = keys.Space;

  // --- flight model: energy, stall, wind gusts ---
  s.wind = Math.sin(s.z / 1700) * 13 + Math.sin(t * 0.7) * 4;
  const targetSpeed = 42 + s.throttle * 128 - (braking ? 34 : 0) - pitchIn * 16;
  s.speed += (targetSpeed - s.speed) * Math.min(1, dt * 0.55);
  s.stall = s.speed < 60 && s.alt > 26;
  if (s.stall) { pitchIn = -0.85; if (t - s.warnAt > 1.1) { s.warnAt = t; sfx.warn(); } }
  const lift = s.speed / 112;
  s.vy += ((pitchIn * 26 * lift) - s.vy) * Math.min(1, dt * 2.2);
  s.alt += s.vy * dt;
  s.roll += (steer * 0.78 - s.roll) * Math.min(1, dt * 3.2);
  s.pitch += (pitchIn * 0.34 - s.pitch) * Math.min(1, dt * 3);
  s.vx += ((steer * 58 * lift + s.wind * 1.15) - s.vx) * Math.min(1, dt * 1.7);
  s.x += s.vx * dt;
  s.heading = 42 + s.roll * 46 + Math.sin(s.z / 2600) * 9;
  s.z += (s.speed * 0.514) * dt * 2.15;             // knots -> course metres, game-paced
  s.fuel = Math.max(0, s.fuel - dt * (0.32 + s.throttle * 0.85));
  if (s.fuel <= 0) { s.throttle = 0; s.vy -= dt * 9; }
  s.x = Math.max(-980, Math.min(980, s.x));
  s.alt = Math.min(460, s.alt);
  setEngine(s.throttle, s.speed);

  // --- gates ---
  const gate = GATES[s.gateIdx];
  if (gate && s.z >= gate.z) {
    const dx = s.x - gate.x, dy = s.alt - gate.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= gate.r) {
      s.combo += 1; s.gatesDone += 1;
      const centred = dist < gate.r * 0.38;
      const pts = (gate.kind === 'low' ? 650 : 500) + (centred ? 200 : 0) + (s.combo - 1) * 75;
      s.score += pts;
      s.popups.push({ text: `+${pts}${centred ? '  dead centre!' : gate.kind === 'low' ? '  low pass!' : '  delivered'}`, x: 0, age: 0 });
      sfx.gate(s.combo);
    } else {
      s.combo = 0; s.damage = Math.min(100, s.damage + 4);
      s.popups.push({ text: 'missed — letters scattered', x: 0, age: 0 });
      sfx.miss(); s.shake = 0.35;
    }
    s.gateIdx += 1;
    if (s.gateIdx >= GATES.length) {
      s.landing = true;
      s.banner = 'All letters delivered — land on the lit runway';
      s.score += Math.round(s.fuel) * 6;
    } else s.banner = GATES[s.gateIdx].label;
  }
  s.popups = s.popups.filter((p) => (p.age += dt) < 1.7);

  // --- ground, sea and landing ---
  if (s.alt <= 4) {
    const onRunway = s.landing && Math.abs(s.x) < 95 && s.z > RUNWAY_Z - 260 && s.z < RUNWAY_Z + 1500;
    if (onRunway && s.speed < 108 && s.vy > -17) {
      s.landed = true; s.finished = true; s.phase = 'end';
      s.score += 900 + Math.max(0, Math.round((108 - s.speed) * 6));
      sfx.thud(); setTimeout(() => sfx.fanfare(), 260);
    } else if (s.z > 400) {
      s.crashed = true; s.finished = true; s.phase = 'end'; s.shake = 1;
      sfx.crash();
    } else s.alt = 4;
  }
  if (s.damage >= 100 && s.phase === 'fly') {
    s.crashed = true; s.finished = true; s.phase = 'end'; sfx.crash();
  }
  if (s.z > RUNWAY_Z + 2600 && s.phase === 'fly') {   // overshot the field
    s.finished = true; s.phase = 'end';
  }
  s.shake = Math.max(0, s.shake - dt * 1.6);
}

function render(t) {
  const s = state;
  const cam = { x: s.x * 0.82, y: s.alt + 34, z: s.z - 120 };
  ctx.save();
  // horizon tilts against the bank; shake on impacts
  ctx.translate(W / 2, H / 2);
  ctx.rotate(-s.roll * 0.16);
  if (s.shake > 0) ctx.translate((Math.random() - 0.5) * 22 * s.shake, (Math.random() - 0.5) * 16 * s.shake);
  ctx.scale(1.06, 1.06);
  ctx.translate(-W / 2, -H / 2);
  drawSky(ctx, t, cam);
  drawGround(ctx, cam, t);
  // gates far-to-near so nearer rings paint over farther ones
  for (let i = GATES.length - 1; i >= 0; i--) {
    const g = { ...GATES[i], n: i + 1 };
    if (g.z - s.z > -300 && g.z - s.z < 9500)
      drawGate(ctx, cam, g, i < s.gateIdx ? 'done' : i === s.gateIdx ? 'active' : 'next', t);
  }
  if (RUNWAY_Z - s.z < 11000) drawRunway(ctx, cam, RUNWAY_Z, t);
  ctx.restore();

  if (s.cockpit && s.phase !== 'title') drawCockpit(ctx, t, s.roll, s);
  else if (s.phase !== 'end') drawPlaneChase(ctx, t, s.roll, s.pitch, s.throttle, s.damage);

  if (s.phase === 'title') { drawHud(ctx, s, t); drawTitle(ctx, t); }
  else if (s.phase === 'end') { drawHud(ctx, s, t); drawEnd(ctx, s); }
  else {
    drawHud(ctx, s, t);
    if (s.paused) {
      ctx.fillStyle = 'rgba(12,6,30,.55)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff6e0'; ctx.font = '800 54px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('Paused — the post waits', W / 2, H / 2);
      ctx.font = '600 24px Verdana, sans-serif'; ctx.fillStyle = '#ffd9a8';
      ctx.fillText('Press P to fly on', W / 2, H / 2 + 52);
    }
  }
  // vignette
  const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  vg.addColorStop(0, 'rgba(10,4,26,0)'); vg.addColorStop(1, 'rgba(10,4,26,.42)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = shotMode ? 12.5 : now / 1000;
  update(dt, t);
  render(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
