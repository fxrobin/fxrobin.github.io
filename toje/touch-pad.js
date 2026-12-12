// Touch pad: a stick on the left, two buttons on the right, multi-touch.
//
// The stick gives all-or-nothing directions, like a TO8 joystick (four
// contacts): the thumb's angle is cut into eight 45° sectors, with a dead zone
// in the middle so a resting thumb does not move anything.
//
// On glass there is no relief to find the centre by touch, so the stick floats:
// its centre is where the thumb lands, and it follows the thumb when the thumb
// goes past the rim (turning back then costs only one radius). Directions have
// hysteresis: a thumb resting on a sector edge, or on the dead-zone rim, does
// not flicker between two states.
//
// A button follows the finger, not the first element it touched: a thumb rolled
// from B to A presses A, and each finger releases only what it pressed.

const DEAD_ZONE = 0.28;            // fraction of the radius to leave the centre
const DEAD_ZONE_BACK = 0.22;       // ... and to come back to it
const SECTOR = Math.PI / 8;        // half of a 45° sector
const HYSTERESIS = Math.PI / 25;   // 7.2°: how far past an edge the angle must go
const BUTTON_REACH = 1.3;          // a button answers within 1.3 × its radius: no dead gap between B and A

/** Directions of angle a (radians, 0 = right, y down), as JOY bits. */
function directionsOf(a, joy) {
  let dirs = 0;
  const c = Math.cos(a);
  const s = Math.sin(a);
  // A component counts once the angle leaves the other axis' sector (±67.5°).
  if (c > Math.sin(SECTOR)) dirs |= joy.right;
  if (c < -Math.sin(SECTOR)) dirs |= joy.left;
  if (s > Math.sin(SECTOR)) dirs |= joy.down;
  if (s < -Math.sin(SECTOR)) dirs |= joy.up;
  return dirs;
}

/** Centre angle of a direction set (same frame as directionsOf). */
function angleOf(dirs, joy) {
  const x = (dirs & joy.right ? 1 : 0) - (dirs & joy.left ? 1 : 0);
  const y = (dirs & joy.down ? 1 : 0) - (dirs & joy.up ? 1 : 0);
  return Math.atan2(y, x);
}

/** Smallest absolute difference between two angles. */
function angleGap(a, b) {
  const d = Math.abs(a - b) % (2 * Math.PI);
  return d > Math.PI ? 2 * Math.PI - d : d;
}

function vibrate() {
  if (navigator.vibrate) navigator.vibrate(8);
}

/**
 * Wires the stick and the buttons; `state()` returns the current state
 * { dirs, a, b }, read on each frame by the loop.
 * `upsideDown`: the pad is drawn turned half a turn (second player, facing the
 * first). Directions stay in screen space: both players watch the same,
 * unturned game screen, so the sprite follows the thumb. Only the drawing,
 * inside the turned pad, takes the opposite offsets.
 */
export function createTouchPad(stickEl, fireEl, joy, { upsideDown = false } = {}) {
  const state = { dirs: 0, a: false, b: false };
  const base = stickEl.querySelector('.stick-base');
  const knob = stickEl.querySelector('.stick-knob');
  const sign = upsideDown ? -1 : 1;
  let stickPointer = null;
  let home = null;        // centre of the base at rest, screen px
  let origin = null;      // centre of the floating stick, screen px

  const shift = (el, x, y) => { el.style.transform = `translate(${sign * x}px, ${sign * y}px)`; };

  /** Next direction set for thumb offset (dx, dy), from the current one. */
  function nextDirs(dx, dy, radius) {
    const dist = Math.hypot(dx, dy);
    if (dist < radius * (state.dirs === 0 ? DEAD_ZONE : DEAD_ZONE_BACK)) return 0;
    const a = Math.atan2(dy, dx);
    if (state.dirs !== 0 && angleGap(a, angleOf(state.dirs, joy)) <= SECTOR + HYSTERESIS) return state.dirs;
    return directionsOf(a, joy);
  }

  function moveStick(e) {
    const radius = base.offsetWidth / 2;
    let dx = e.clientX - origin.x;
    let dy = e.clientY - origin.y;
    const dist = Math.hypot(dx, dy);
    if (dist > radius) {
      // Past the rim: the centre follows the thumb.
      origin.x += dx * (1 - radius / dist);
      origin.y += dy * (1 - radius / dist);
      dx = dx / dist * radius;
      dy = dy / dist * radius;
    }
    shift(base, origin.x - home.x, origin.y - home.y);
    shift(knob, dx, dy);
    const dirs = nextDirs(dx, dy, radius);
    if (dirs !== state.dirs && dirs !== 0) vibrate();
    state.dirs = dirs;
  }

  function releaseStick() {
    stickPointer = null;
    state.dirs = 0;
    base.style.transform = '';
    knob.style.transform = '';
  }

  stickEl.addEventListener('pointerdown', e => {
    if (stickPointer !== null) return;
    stickPointer = e.pointerId;
    stickEl.setPointerCapture(e.pointerId);
    base.style.transform = '';
    const r = base.getBoundingClientRect();
    home = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    origin = { x: e.clientX, y: e.clientY };
    moveStick(e);
    e.preventDefault();
  });
  stickEl.addEventListener('pointermove', e => {
    if (e.pointerId === stickPointer) moveStick(e);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    stickEl.addEventListener(type, e => { if (e.pointerId === stickPointer) releaseStick(); });
  }

  // Buttons: each finger in the button area presses the buttons under it, as
  // it moves. The TO8 keys chosen for the game (touch-keys.js) keep their own.
  const buttons = [...fireEl.querySelectorAll('.fire-pair .fire-btn')];
  const fingers = new Map();      // pointerId → buttons under that finger

  function under(x, y) {
    return buttons.filter(btn => {
      const r = btn.getBoundingClientRect();
      return Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2)) <= r.width / 2 * BUTTON_REACH;
    });
  }
  function showButtons() {
    for (const btn of buttons) {
      const which = btn.dataset.fire;
      const down = [...fingers.values()].some(list => list.includes(btn));
      if (down && !state[which]) vibrate();
      state[which] = down;
      btn.classList.toggle('down', down);
    }
  }

  fireEl.addEventListener('pointerdown', e => {
    if (e.target.closest('.touch-keys')) return;
    fireEl.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, under(e.clientX, e.clientY));
    showButtons();
    e.preventDefault();
  });
  fireEl.addEventListener('pointermove', e => {
    if (!fingers.has(e.pointerId)) return;
    fingers.set(e.pointerId, under(e.clientX, e.clientY));
    showButtons();
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    fireEl.addEventListener(type, e => {
      if (fingers.delete(e.pointerId)) showButtons();
    });
  }

  return {
    state: () => state,
    reset: () => { releaseStick(); fingers.clear(); showButtons(); },
  };
}
