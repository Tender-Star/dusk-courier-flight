// Keyboard and mouse controls. Keys steer the plane; the mouse, when held down,
// drags it toward the pointer. Every control also shows on the help card.

export function createInput(canvas, onToggleView, onPause, onRestart, onMute) {
  const keys = new Set();
  const mouse = { down: false, x: 0, y: 0 };
  addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (k === 'c') onToggleView();
    else if (k === 'p' || k === 'escape') onPause();
    else if (k === 'r') onRestart();
    else if (k === 'm') onMute();
    keys.add(k);
  });
  addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  canvas.addEventListener('pointerdown', (e) => { mouse.down = true; setMouse(e); });
  addEventListener('pointerup', () => { mouse.down = false; });
  canvas.addEventListener('pointermove', setMouse);
  function setMouse(e) {
    const r = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    mouse.y = ((e.clientY - r.top) / r.height) * 2 - 1;
  }
  return {
    // rollInput/pitchInput in -1..1, throttleDelta per second, brake held or not
    read() {
      let roll = 0, pitch = 0, throttle = 0;
      if (keys.has('a') || keys.has('arrowleft')) roll -= 1;
      if (keys.has('d') || keys.has('arrowright')) roll += 1;
      if (keys.has('w') || keys.has('arrowup')) pitch += 1;   // W climbs
      if (keys.has('s') || keys.has('arrowdown')) pitch -= 1;
      if (keys.has('shift')) throttle += 0.55;
      if (keys.has('control')) throttle -= 0.55;
      if (mouse.down) { roll += mouse.x * 1.2; pitch += -mouse.y * 1.1; }
      return {
        roll: Math.max(-1, Math.min(1, roll)),
        pitch: Math.max(-1, Math.min(1, pitch)),
        throttle,
        brake: keys.has(' '),
        anyKey: keys.size > 0 || mouse.down,
      };
    },
  };
}
