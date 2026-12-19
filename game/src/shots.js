// Deterministic screenshot scenes: ?shot=1..4 poses the plane mid-sortie so the
// cover and gallery frames show the game at its most complete, every time.

export function applyShot(state, gates, shot) {
  if (!shot) return false;
  state.phase = 'flying';
  if (shot === '1') {          // cover: chase view, sunset, runway behind, gate ahead
    Object.assign(state, { z: 1500, x: 0, alt: 820, speed: 112, heading: 42, throttle: 0.68,
      roll: -0.14, pitch: 0.06, fuel: 86, damage: 0, score: 0, gatesDone: 0, view: 'chase' });
    state.nextGate = 0;
  } else if (shot === '2') {   // cockpit: lit gauges, gate framed in the windscreen
    Object.assign(state, { z: 4300, x: -90, alt: 1080, speed: 104, heading: 318, throttle: 0.6,
      roll: 0.22, pitch: 0.03, fuel: 74, damage: 6, score: 300, gatesDone: 1, view: 'cockpit' });
    state.nextGate = 1;
  } else if (shot === '3') {   // valley thread: banked hard toward the crosswind gate
    Object.assign(state, { z: 9300, x: 40, alt: 760, speed: 126, heading: 87, throttle: 0.78,
      roll: 0.62, pitch: -0.05, fuel: 55, damage: 12, score: 1550, gatesDone: 3, view: 'chase' });
    state.nextGate = 3;
  } else if (shot === '4') {   // final approach: runway lights, PAPI, gentle descent
    Object.assign(state, { z: 19600, x: 6, alt: 340, speed: 74, heading: 4, throttle: 0.34,
      roll: 0.05, pitch: -0.09, fuel: 31, damage: 12, score: 3250, gatesDone: 7, view: 'chase' });
    state.nextGate = 7;
  } else return false;
  state.wind = shot === '3' ? 14 : 6;
  state.flash = shot === '3' ? '+500  valley threaded' : '';
  state.flashT = shot === '3' ? 1 : 0;
  return true;
}
