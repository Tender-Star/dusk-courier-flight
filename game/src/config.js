// Dusk Courier: fly the evening mail run through glowing gates over the valley,
// then bring the little plane home to the lit runway before the fuel runs dry.

export const VIEW = { width: 1280, height: 720, horizon: 318, focal: 620 };

export const PLANE = {
  minSpeed: 52,        // knots: below this the wing stalls
  maxSpeed: 168,
  cruiseThrottle: 0.62,
  maxRoll: 0.95,       // radians of bank
  maxPitch: 0.42,
  fuelBurnCruise: 0.55, // percent per second at cruise throttle
};

export const COURSE = {
  runwayZ: 0,          // home runway sits at the start of the course
  runwayLength: 900,
  valleyHalfWidth: 260,
  ceiling: 2400,       // feet
};

export const COLORS = {
  skyTop: '#1c1440', skyMid: '#5a2a6e', skyLow: '#e86a4e', sunCore: '#ffd98a',
  ridgeFar: '#4a3068', ridgeNear: '#33204e',
  fieldA: '#3d6b35', fieldB: '#5c8a3c', fieldC: '#8a7a34', river: '#3e7ea6',
  ringNext: '#ffd166', ringLater: '#7ee8d8', ringDone: '#8be28b',
  hudGreen: '#8dffb0', hudAmber: '#ffcf6e', hudRed: '#ff7a6e', panel: 'rgba(12,16,28,0.82)',
};
