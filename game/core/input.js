// Keyboard and mouse. Held keys are read every step; presses are latched until the next fixed
// step takes them, so a quick tap is never lost between frames. Clicks are mapped from the
// letterboxed canvas back to the 1280x800 view for the menu buttons and the corn decoy.
import { VIEW } from './config.js';

const KEYS = {
  right: ['ArrowRight', 'KeyD'],
  left: ['ArrowLeft', 'KeyA'],
  jump: ['Space', 'ArrowUp', 'KeyW'],
  down: ['ArrowDown', 'KeyS'],
  dash: ['ShiftLeft', 'ShiftRight', 'KeyK'],
  decoy: ['KeyE', 'KeyJ'],
  pick1: ['Digit1', 'Numpad1'],
  pick2: ['Digit2', 'Numpad2'],
};

export function makeInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  const clicks = [];
  let mouse = { x: 0, y: 0 };
  const toView = (ev) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((ev.clientX - r.left) / r.width) * VIEW.w, y: ((ev.clientY - r.top) / r.height) * VIEW.h };
  };
  addEventListener('keydown', (ev) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(ev.code)) ev.preventDefault();
    if (!held.has(ev.code)) pressed.add(ev.code);
    held.add(ev.code);
  });
  addEventListener('keyup', (ev) => held.delete(ev.code));
  addEventListener('blur', () => held.clear());
  canvas.addEventListener('mousedown', (ev) => {
    clicks.push({ ...toView(ev), button: ev.button });
    ev.preventDefault();
  });
  canvas.addEventListener('mousemove', (ev) => {
    mouse = toView(ev);
  });
  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

  const any = (list, set) => list.some((k) => set.has(k));
  return {
    get mouse() {
      return mouse;
    },
    /** The controls for one sim step; presses are used up. */
    controls(clickDecoy) {
      const c = {
        right: any(KEYS.right, held),
        left: any(KEYS.left, held),
        jumpHeld: any(KEYS.jump, held),
        down: any(KEYS.down, held),
        jumpPressed: any(KEYS.jump, pressed),
        downPressed: any(KEYS.down, pressed),
        dashPressed: any(KEYS.dash, pressed),
        decoyPressed: any(KEYS.decoy, pressed) || clickDecoy,
        choice: any(KEYS.pick1, pressed) ? 0 : any(KEYS.pick2, pressed) ? 1 : null,
      };
      for (const list of [KEYS.jump, KEYS.down, KEYS.dash, KEYS.decoy, KEYS.pick1, KEYS.pick2]) for (const k of list) pressed.delete(k);
      return c;
    },
    tapped(code) {
      if (pressed.has(code)) {
        pressed.delete(code);
        return true;
      }
      return false;
    },
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
    clearPresses() {
      pressed.clear();
    },
  };
}
