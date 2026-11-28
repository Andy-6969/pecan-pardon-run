// One run of Pecan's Pardon Run as plain state, advanced by fixed 1/120 s steps: the turkey moves,
// hazards move and are checked, the farmer chases, hiding resolves, pickups and score count, the
// stage changes at each gate, and the run ends CAUGHT (grabbed or out of feathers) or ESCAPED at
// the Governor's Pardon Gate. Deterministic for a given seed and input, so tests replay runs.
import { buildCourse, refreshNear, stageAt } from './course.js';
import { makeFarmer, stepFarmer, distractFarmer } from './farmer-ai.js';
import { stepHiding, yankFromHiding } from './hiding.js';
import { stepHazards, collideHazards, floorZoneAt } from './hazards.js';
import { makeTurkey, stepTurkey, hurtTurkey } from './turkey.js';
import { makeStageStats, award, bumpCombo, breakCombo, stepScoring, scorePass } from './scoring.js';
import { offerGambit, chooseGambit } from './gambits.js';
import { DIFFICULTIES, FARMER } from '../core/config.js';
import { makeRng } from '../core/rng.js';

export function makeRun({ seed = 1, difficulty = 'fair', startStage = 0 } = {}) {
  const diff = DIFFICULTIES[difficulty] ?? DIFFICULTIES.fair;
  const rng = makeRng(seed);
  const course = buildCourse(rng, diff);
  const turkey = makeTurkey(diff.feathers);
  const first = course.stages[startStage] ?? course.stages[0];
  turkey.x = first.start + 4;
  const state = {
    seed, difficulty, diff, rng, course, turkey,
    farmer: makeFarmer(turkey.x - 9),
    knives: [], events: [], popups: [], time: 0,
    score: 0, combo: 1, comboT: 0, lastMetre: Math.floor(turkey.x), closeShaves: 0, cornBank: 0,
    stage: first, stageStats: course.stages.map(() => makeStageStats()),
    banner: { title: `STAGE ${first.index + 1}/5 · ${first.def.name}`, sub: first.def.tagline, t: 0 },
    floorZone: null, hidePrompt: null, result: null, endT: 0, practice: startStage > 0,
  };
  state.stageStats[first.index].reached = true;
  state.route = { name: '', kind: null, scoreMult: 1, farmerMod: 1, throwMod: 1, tag: '' };
  offerGambit(state);
  state.popup =(text, color = '#ffe28a') => state.popups.push({ text, color, t: 0, x: state.turkey.x, y: state.turkey.y + 130 + (state.popups.length % 3) * 26 });
  refreshNear(course, turkey.x);
  return state;
}

function endRun(state, kind, cause) {
  if (state.result) return;
  const st = state.stageStats[state.stage.index];
  state.result = {
    kind, cause, stage: state.stage.def.name, stageIndex: state.stage.index,
    distance: Math.floor(state.turkey.x), score: state.score, time: state.time,
  };
  if (kind === 'escaped') {
    st.feathersAtGate = state.turkey.feathers;
    st.cleared = true;
  }
  state.events.push({ type: kind });
}

export function stepRun(state, c, dt) {
  if (state.result) {
    state.endT += dt;
    tickEffects(state, dt);
    return;
  }
  if (state.gambit) {
    // the run waits on the Escape Gambit card
    state.gambit.t += dt;
    if (c.choice === 0 || c.choice === 1) chooseGambit(state, c.choice);
    return;
  }
  state.time += dt;
  const t = state.turkey;
  refreshNear(state.course, t.x);
  state.floorZone = floorZoneAt(state);
  const st = () => state.stageStats[state.stage.index];
  const hurt = (cause) => {
    st().hits += 1;
    breakCombo(state);
    if (hurtTurkey(state, cause)) endRun(state, 'caught', 'plucked');
  };

  stepHiding(state, c, dt, {
    hid: (spot) => {
      const stat = { hay: 'hideHay', cornShock: 'hideCornShock', table: 'hideTable', woodpile: 'hideWoodpile' }[spot.kind];
      if (stat) st()[stat] += 1;
    },
  });
  stepTurkey(state, c, dt);

  if (c.decoyPressed && !t.hidden) {
    if (state.cornBank >= 5 && t.x - state.farmer.x < 12 && distractFarmer(state)) {
      state.cornBank -= 5;
      state.decoy = { x: t.x - 1, y: 90, vy: 300, t: 0 };
      state.events.push({ type: 'decoy' });
      state.popup('CORN DECOY!', '#ffd166');
    } else if (state.cornBank < 5) {
      state.popup('NEED 5 CORN FOR A DECOY', '#e9d9c0');
    }
  }
  if (state.decoy) {
    state.decoy.t += dt;
    state.decoy.vy -= 1600 * dt;
    state.decoy.y = Math.max(0, state.decoy.y + state.decoy.vy * dt);
    if (state.decoy.t > 1.6) state.decoy = null;
  }

  stepHazards(state, dt);
  collideHazards(state, (e) => {
    if (e.kind === 'mud') return;
    state.popup(e.kind === 'oven' ? 'SCORCHED! -1 FEATHER' : e.thrown || e.kind === 'knifeRack' ? 'NICKED BY THE KNIFE!' : 'OUCH! -1 FEATHER', '#ff6b5a');
    hurt(e.kind);
  }, (e) => scorePass(state, e));

  if (state.floorZone === 'mud' && t.onGround && !state.inMud) {
    st().mud += 1;
    state.events.push({ type: 'splash' });
  }
  state.inMud = state.floorZone === 'mud' && t.onGround;
  if (state.floorZone === 'gravy' && t.onGround && !state.inGravy) state.popup('GRAVY SKID!', '#e0a96d');
  state.inGravy = state.floorZone === 'gravy' && t.onGround;

  // Pickups: corn and the stage's spare feather.
  const ty1 = t.y + 82;
  for (const e of state.course.near) {
    if (!e.alive || e.role !== 'pickup' || t.hidden) continue;
    if (Math.abs(e.x - t.x) < 0.85 && e.y > t.y - 16 && e.y < ty1 + 22) {
      e.alive = false;
      if (e.kind === 'corn') {
        st().corn += 1;
        state.cornBank += 1;
        award(state, 25, null);
        state.events.push({ type: 'corn' });
      } else {
        if (t.feathers < t.maxFeathers) {
          t.feathers += 1;
          state.popup('+1 FEATHER', '#9be36b');
        } else {
          award(state, 300, 'SPARE FEATHER', '#9be36b');
        }
        state.events.push({ type: 'feather' });
      }
    }
  }

  stepFarmer(state, dt, {
    caught: (why) => endRun(state, 'caught', why),
    lungeDodged: () => {
      st().lungeDodge += 1;
      bumpCombo(state);
      award(state, 150, 'DODGED THE LUNGE', '#8fe3ff');
    },
    searchFailed: () => {
      st().hidden += 1;
      bumpCombo(state);
      award(state, 200, 'HIDDEN! HE LOST YOU', '#b8f28a');
    },
    yanked: () => yankFromHiding(state, hurt),
  });
  if (state.result) return;

  stepScoring(state, dt);

  // Stage gates and the Pardon Gate.
  if (t.x >= state.course.total) {
    award(state, 2000, 'PARDONED!', '#9be36b');
    endRun(state, 'escaped', 'gate');
  } else if (t.x >= state.stage.end) {
    st().cleared = true;
    award(state, 500, `${state.stage.def.name} CLEARED`, '#9be36b');
    state.stage = stageAt(state.course, t.x);
    st().reached = true;
    state.banner = null;
    state.farmer.throwCd = Math.max(state.farmer.throwCd, 2);
    offerGambit(state);
    state.events.push({ type: 'stage', index: state.stage.index });
  }
  tickEffects(state, dt);
}

function tickEffects(state, dt) {
  for (const p of state.popups) p.t += dt;
  state.popups = state.popups.filter((p) => p.t < 1.3);
  if (state.banner) {
    state.banner.t += dt;
    if (state.banner.t > 3.2) state.banner = null;
  }
}

/** How far behind the farmer is, in metres, and whether he is close enough to be a danger. */
export function farmerGap(state) {
  const gap = state.turkey.x - state.farmer.x;
  return { gap, danger: gap < FARMER.lungeGap + 1.5 };
}
