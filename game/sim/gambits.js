// The Escape Gambit: at the start of every stage the run pauses on a choice of two routes from that
// stage's file. The bold route pays double score but the farmer runs faster and throws the knife
// more often; the sneaky route clears a third of the stage's hazards and slows him, at plain score.

export const ROUTE_EFFECTS = {
  bold: { scoreMult: 2, farmerMod: 1.06, throwMod: 1.4, tag: 'x2 SCORE' },
  sneaky: { scoreMult: 1, farmerMod: 0.95, throwMod: 0.7, tag: 'SAFER' },
};

export function offerGambit(state) {
  state.gambit = { stageIndex: state.stage.index, options: state.stage.def.gambits, t: 0 };
}

/** Applies the chosen route (0 bold, 1 sneaky) to the current stage. */
export function chooseGambit(state, pick) {
  const g = state.gambit;
  if (!g) return;
  const option = g.options[pick];
  const fx = ROUTE_EFFECTS[option.kind];
  state.route = { name: option.name, kind: option.kind, ...fx };
  if (option.kind === 'sneaky') {
    // clear every third hazard of this stage, the ones nearest the turkey first
    const s = state.stage;
    let n = 0;
    for (const e of state.course.entities) {
      if (e.x < s.start || e.x >= s.end || !['block', 'oven', 'rack'].includes(e.role)) continue;
      n += 1;
      if (n % 3 === 0) e.alive = false;
    }
  }
  state.stageStats[state.stage.index].route = option.kind;
  state.gambit = null;
  state.banner = { title: `STAGE ${state.stage.index + 1}/5 · ${state.stage.def.name}`, sub: `${option.name}: ${option.text}`, t: 0 };
  state.events.push({ type: 'gambit', kind: option.kind });
}

export function gambitText(kind) {
  return kind === 'bold' ? 'x2 score · farmer faster · more knives' : '1/3 of hazards cleared · farmer slower';
}
