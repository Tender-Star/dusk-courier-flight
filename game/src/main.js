// Dusk Courier — main loop and flight model.
// Throttle, bank and pitch trade against speed, altitude, fuel and the valley
// walls; each gate must be threaded in order before the landing back home.
import { VIEW, PLANE, COURSE } from './config.js';
import { drawSky, drawMountains, drawGround, drawRunway, project } from './terrain.js';
import { drawChasePlane, drawCockpit } from './aircraft.js';
import { buildCourse, drawGates, drawGuide } from './missions.js';
import { drawHud, drawTitleCard, drawEndCard, drawPauseCard } from './hud.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('sky');
const ctx = canvas.getContext('2d');
const gates = buildCourse();
const audio = createAudio();
const params = new URLSearchParams(location.search);
const shotMode = applyShotPending();

function freshState() {
  return {
    phase: 'title', view: 'chase', z: -500, x: 0, alt: 46, speed: 0, heading: 0,
    throttle: 0, roll: 0, pitch: 0, vspeed: 0, fuel: 100, damage: 0,
    score: 0, gatesDone: 0, gatesTotal: gates.length, nextGate: 0,
    wind: 6, stalled: false, elapsed: 0, flash: '', flashT: 0,
    grade: '—', endTitle: '', endLine: '', paused: false, airborne: false,
  };
}
let state = freshState();
function applyShotPending() { return params.get('shot'); }
if (shotMode) applyShot(state, gates, shotMode);

const input = createInput(canvas,
  () => { state.view = state.view === 'chase' ? 'cockpit' : 'chase'; },
  () => { if (state.phase === 'flying') state.paused = !state.paused; },
  () => restart(),
  () => audio.toggleMute());

function restart() {
  const view = state.view;
  state = freshState(); state.view = view; state.phase = 'flying';
  state.speed = 64; state.throttle = PLANE.cruiseThrottle; state.alt = 300; state.z = 200;
  audio.start();
}

function endRun(phase, title, line) {
  state.phase = phase; state.endTitle = title; state.endLine = line;
  const ratio = state.score / 4250;
  state.grade = ratio > 0.92 ? 'S' : ratio > 0.78 ? 'A' : ratio > 0.6 ? 'B' : ratio > 0.4 ? 'C' : 'D';
  if (phase === 'landed') audio.fanfare(); else audio.thud();
}

function step(dt) {
  if (state.phase === 'title') {
    // gentle idle drift behind the title card
    state.z += 26 * dt; state.alt = 780 + Math.sin(performance.now() / 2400) * 40;
    state.speed = 96; state.heading = 42; state.throttle = 0.62;
    if (state.z > 1200) state.z = -500;
    return;
  }
  if (state.phase !== 'flying' || state.paused) return;
  const ctl = input.read();
  state.elapsed += dt;
  state.throttle = Math.max(0, Math.min(1, state.throttle + ctl.throttle * dt));
  // bank and pitch ease toward the pilot's input, then settle back to level
  state.roll += ((ctl.roll * PLANE.maxRoll) - state.roll) * Math.min(1, dt * 3.2);
  state.pitch += ((ctl.pitch * PLANE.maxPitch) - state.pitch) * Math.min(1, dt * 2.6);
  // crosswind gusts grow deeper into the valley
  state.wind = Math.sin(state.z * 0.00045) * 13 + Math.sin(state.elapsed * 0.7) * 4;
  // speed: engine pushes toward throttle speed, climbing bleeds it, diving gains
  const targetSpeed = 34 + state.throttle * (PLANE.maxSpeed - 34) - (ctl.brake ? 26 : 0);
  state.speed += (targetSpeed - state.speed) * dt * 0.55 - state.pitch * 26 * dt;
  state.speed = Math.max(0, Math.min(PLANE.maxSpeed + 22, state.speed));
  state.stalled = state.speed < PLANE.minSpeed && state.alt > 30;
  if (state.stalled) { state.pitch -= dt * 0.55; if (Math.random() < dt * 0.8) audio.warn(); }
  // heading follows bank; lateral drift follows heading and the wind
  state.heading = (state.heading + state.roll * 34 * dt + 360) % 360;
  state.x += (Math.sin(state.roll) * state.speed * 0.85 + state.wind * 1.6) * dt;
  state.x = Math.max(-COURSE.valleyHalfWidth - 160, Math.min(COURSE.valleyHalfWidth + 160, state.x));
  // vertical: pitch and speed make climb; a stall drops the nose and the plane
  const climb = state.pitch * state.speed * 9.5 - (state.stalled ? 620 : 0)
    - Math.max(0, 62 - state.speed) * 7;
  state.vspeed += (climb - state.vspeed) * Math.min(1, dt * 2.2);
  state.alt += state.vspeed * dt / 60 * 3.4;
  state.alt = Math.min(COURSE.ceiling, state.alt);
  state.z += state.speed * 1.55 * dt;
  // fuel burns with throttle; an empty tank means a glide and a forced landing
  state.fuel = Math.max(0, state.fuel - dt * PLANE.fuelBurnCruise * (0.35 + state.throttle * 1.5));
  if (state.fuel <= 0) state.throttle = Math.max(0, state.throttle - dt * 0.4);
  if (state.flashT > 0) state.flashT -= dt * 0.7;

  // gate threading: crossing the gate plane inside its radius scores
  const gate = gates[state.nextGate];
  if (gate && gate.kind !== 'landing' && state.z >= gate.z) {
    const dx = state.x - gate.x, dAlt = (state.alt - gate.alt) * 0.42;
    const miss = Math.hypot(dx, dAlt);
    if (miss <= gate.radius) {
      const centreBonus = Math.round((1 - miss / gate.radius) * 150);
      state.score += gate.points + centreBonus;
      state.gatesDone++; state.flash = `+${gate.points + centreBonus}  ${gate.kind === 'checkpoint' ? 'checkpoint' : 'gate'} clean`;
      state.flashT = 1.4; audio.gate();
    } else {
      state.flash = 'gate missed — the mail still goes on';
      state.flashT = 1.4; audio.warn();
    }
    state.nextGate++;
  }

  // ground contact: runway landing, rough field, or the valley wall
  if (state.alt <= 4) {
    state.alt = 4;
    const landingGate = gates[gates.length - 1];
    const onRunway = Math.abs(state.x) < 40 && state.z > landingGate.z - 120 && state.z < landingGate.z + 900;
    const gentle = state.vspeed > -520 && state.speed < 96 && Math.abs(state.roll) < 0.4;
    if (onRunway && gentle && state.nextGate >= gates.length - 1) {
      state.gatesDone = gates.length;
      state.score += landingGate.points + Math.round(state.fuel) * 6 - Math.round(state.damage) * 4;
      endRun('landed', 'MAIL DELIVERED', 'Wheels kiss the lit runway as the last light leaves the valley.');
    } else if (onRunway && !gentle) {
      state.damage = Math.min(100, state.damage + 38); state.alt = 90; state.vspeed = 260;
      state.flash = 'hard bounce! go around and try again'; state.flashT = 1.6; audio.thud();
      if (state.damage >= 100) endRun('crashed', 'GEAR COLLAPSED', 'The little plane slews off the runway into the dusk grass.');
    } else if (state.speed < 58 && Math.abs(state.x) < 200) {
      endRun('crashed', 'FORCED LANDING', 'Down in a field short of home — mail intact, pride dented.');
    } else {
      state.damage = Math.min(100, state.damage + 55); state.alt = 140; state.vspeed = 320;
      state.flash = 'ground strike! climb, climb'; state.flashT = 1.6; audio.thud();
      if (state.damage >= 100) endRun('crashed', 'DOWN IN THE VALLEY', 'The valley wins this evening. The mail waits for dawn.');
    }
  }
  if (Math.abs(state.x) > COURSE.valleyHalfWidth + 120 && state.alt < 700) {
    state.damage = Math.min(100, state.damage + dt * 9);
    state.flash = 'valley wall! turn back to the river'; state.flashT = 0.4;
    if (state.damage >= 100) endRun('crashed', 'INTO THE RIDGE', 'The pines were closer than they looked.');
  }
  audio.update(state);
}

function draw(t) {
  ctx.save();
  // the whole world rolls a little against the bank, so turns feel physical
  ctx.translate(VIEW.width / 2, VIEW.height / 2);
  ctx.rotate(state.roll * 0.16);
  ctx.translate(-VIEW.width / 2, -VIEW.height / 2);
  drawSky(ctx, state, t);
  drawMountains(ctx, state);
  drawGround(ctx, state);
  drawRunway(ctx, state, -500);                    // departure strip behind
  drawRunway(ctx, state, gates[gates.length - 1].z); // home runway ahead
  drawGates(ctx, state, gates, state.nextGate, t);
  // plane shadow racing over the fields
  const shadow = project(state, state.x, 0, state.z + 260);
  if (shadow && state.view === 'chase') {
    ctx.fillStyle = 'rgba(10,20,14,0.4)';
    ctx.beginPath();
    ctx.ellipse(shadow.x, Math.min(VIEW.height - 30, shadow.y + 120), 90, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  if (state.view === 'cockpit' && state.phase !== 'title') drawCockpit(ctx, state);
  else drawChasePlane(ctx, state, t);
  const gate = gates[state.nextGate];
  if (state.phase === 'flying') {
    drawGuide(ctx, state, gate);
    drawHud(ctx, state, gate ? gate.label : '');
  }
  if (state.phase === 'title') drawTitleCard(ctx, state);
  if (state.phase === 'landed' || state.phase === 'crashed') { drawHud(ctx, state, ''); drawEndCard(ctx, state); }
  if (state.paused) drawPauseCard(ctx);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shotMode) {
    if (state.phase === 'title' && input.read().anyKey) restart();
    step(dt);
  }
  draw(now / 1000);
  if (shotMode) {
    window.__shotReady = true;
    // ?shot=N&dl=1 saves this exact frame as a JPEG: how the entry screenshots were taken
    if (params.get('dl')) {
      const names = { 1: '1-cover.jpg', 2: '2-cockpit.jpg', 3: '3-valley.jpg', 4: '4-landing.jpg' };
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/jpeg', 0.88);
      a.download = names[shotMode] || 'shot.jpg';
      a.click();
    }
    return;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
