// Score, combo and the 15 stage goals. Distance pays steadily; corn, close shaves, dodged lunges
// and successful hides pay more, multiplied by a combo (x1 to x5) that a hit resets. Each stage
// keeps its own stat sheet so its three goals and its medal can be judged when it ends.
import { SCORE } from '../core/config.js';
import { KINDS } from './hazards.js';

export const MEDALS = ['NONE', 'BRONZE', 'SILVER', 'GOLD'];

export function makeStageStats() {
  return {
    corn: 0, fence: 0, mud: 0, gravy: 0, hits: 0, crow: 0, beam: 0, pitchfork: 0, pumpkin: 0, barrel: 0, pin: 0, pie: 0,
    closeShave: 0, lungeDodge: 0, oven: 0, knife: 0, hideHay: 0, hideCornShock: 0, hideTable: 0, hideWoodpile: 0,
    hidden: 0, comboPeak: 1, feathersAtGate: 0, time: 0, reached: false, cleared: false,
  };
}

export function award(state, points, label, color = '#ffe28a') {
  const gained = Math.round(points * state.combo * state.diff.score * (state.route?.scoreMult ?? 1));
  state.score += gained;
  if (label) state.popup(`${label} +${gained}`, color);
  return gained;
}

export function bumpCombo(state) {
  state.combo = Math.min(SCORE.comboMax, state.combo + 1);
  state.comboT = SCORE.comboWindow;
  const st = state.stageStats[state.stage.index];
  st.comboPeak = Math.max(st.comboPeak, state.combo);
  if (state.combo === SCORE.comboMax) state.events.push({ type: 'comboMax' });
}

export function breakCombo(state) {
  state.combo = 1;
  state.comboT = 0;
}

export function stepScoring(state, dt) {
  const metres = Math.floor(state.turkey.x);
  if (metres > state.lastMetre) {
    state.score += Math.round((metres - state.lastMetre) * SCORE.perMetre * state.diff.score * (state.route?.scoreMult ?? 1));
    state.lastMetre = metres;
  }
  if (state.comboT > 0) {
    state.comboT -= dt;
    if (state.comboT <= 0) state.combo = 1;
  }
  state.stageStats[state.stage.index].time += dt;
}

/** Called when the turkey gets past a hazard: counts it, and pays a close shave if it was tight. */
export function scorePass(state, e) {
  const st = state.stageStats[state.stage.index];
  if (e.hitThis) return;
  const stat = e.thrown ? 'knife' : KINDS[e.kind]?.stat;
  if (stat && stat in st) st[stat] += 1;
  if (e.minGap < 24) {
    st.closeShave += 1;
    state.closeShaves += 1;
    bumpCombo(state);
    award(state, SCORE.closeShave, e.thrown ? 'KNIFE DODGED' : 'CLOSE SHAVE', '#ffe28a');
    state.events.push({ type: 'closeShave' });
  } else if (e.thrown) {
    bumpCombo(state);
    award(state, 30, 'KNIFE DODGED', '#ffe28a');
  }
}

export function goalProgress(goal, st) {
  const value = st[goal.stat] ?? 0;
  if (goal.mode === 'zero') return { value, target: 0, done: st.cleared ? value === 0 : false, live: value === 0 };
  return { value: Math.min(value, goal.target), target: goal.target, done: value >= goal.target, live: value >= goal.target };
}

/** A stage's medal from its goals: one goal bronze, two silver, all three gold. */
export function stageMedal(def, st) {
  if (!st.cleared) return 0;
  const done = def.goals.filter((g) => goalProgress(g, st).done).length;
  return done;
}
