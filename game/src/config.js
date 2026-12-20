// Dusk Courier — Archipelago Mail Run: shared tuning constants.
export const W = 1280, H = 720;
export const HORIZON = 318;          // sea horizon line, px
export const FOCAL = 620;            // projection focal length
export const COURSE_LEN = 26000;     // metres of mail route
export const GATE_COUNT = 10;

// The mail route: each gate is a delivery point over the archipelago.
// x = lateral offset (m), y = altitude (m), z = distance along course (m).
export const GATES = [
  { z: 1400,  x: 0,    y: 250, r: 95,  kind: 'ring',  label: 'Gate 1 · Climb through the sunset ring' },
  { z: 3600,  x: -260, y: 190, r: 90,  kind: 'ring',  label: 'Gate 2 · Bank left over the harbour lights' },
  { z: 5800,  x: 240,  y: 300, r: 90,  kind: 'ring',  label: 'Gate 3 · Thread the valley, mind the crosswind' },
  { z: 8000,  x: 60,   y: 120, r: 85,  kind: 'low',   label: 'Gate 4 · Low pass — skim the lighthouse beam' },
  { z: 10200, x: -320, y: 330, r: 90,  kind: 'ring',  label: 'Gate 5 · Climb past the balloon regatta' },
  { z: 12400, x: 300,  y: 210, r: 85,  kind: 'ring',  label: 'Gate 6 · S-turn between the twin islands' },
  { z: 14600, x: -120, y: 140, r: 80,  kind: 'low',   label: 'Gate 7 · River checkpoint, stay low and fast' },
  { z: 16800, x: 180,  y: 360, r: 90,  kind: 'ring',  label: 'Gate 8 · High ring over the cloud sea' },
  { z: 19000, x: -200, y: 230, r: 85,  kind: 'ring',  label: 'Gate 9 · Last letters for the fishing town' },
  { z: 21200, x: 0,    y: 180, r: 100, kind: 'ring',  label: 'Gate 10 · Final ring — line up the runway' },
];
export const RUNWAY_Z = 23800;
