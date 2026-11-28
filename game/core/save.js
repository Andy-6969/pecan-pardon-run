// What carries over between runs, kept in localStorage: best score and distance, the best medal
// per stage, the stages reached (they open as practice starts), unlocked plumes, the chosen plume
// and difficulty, and the last five runs for the ledger.
import { PLUMES } from './config.js';

const KEY = 'pecan-pardon-run/v1';

export function blankSave() {
  return { best: 0, bestDistance: 0, medals: [0, 0, 0, 0, 0], reached: 1, plume: 'harvest', difficulty: 'fair', runs: [], escapes: 0, totalRuns: 0 };
}

export function loadSave(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(KEY);
    return raw ? { ...blankSave(), ...JSON.parse(raw) } : blankSave();
  } catch {
    return blankSave();
  }
}

export function writeSave(save, storage = globalThis.localStorage) {
  try {
    storage?.setItem(KEY, JSON.stringify(save));
  } catch {
    // private mode or full storage: the run still counts for this session
  }
}

/** Folds a finished run into the save and says what it newly earned. */
export function recordRun(save, run) {
  const news = [];
  save.totalRuns += 1;
  if (run.score > save.best) {
    save.best = run.score;
    news.push('NEW BEST SCORE!');
  }
  save.bestDistance = Math.max(save.bestDistance, run.distance);
  run.medals.forEach((m, i) => {
    if (m > save.medals[i]) save.medals[i] = m;
  });
  if (run.reached > save.reached) {
    save.reached = run.reached;
    news.push(`PRACTICE START UNLOCKED: STAGE ${run.reached}`);
  }
  if (run.kind === 'escaped') save.escapes += 1;
  for (const p of PLUMES) {
    if (p.unlock > 0 && save.best >= p.unlock && !(save.unlocked ?? []).includes(p.id)) {
      save.unlocked = [...(save.unlocked ?? []), p.id];
      news.push(`PLUME UNLOCKED: ${p.name.toUpperCase()}`);
    }
  }
  save.runs = [{ kind: run.kind, stage: run.stage, distance: run.distance, score: run.score }, ...save.runs].slice(0, 5);
  return news;
}

export function plumeUnlocked(save, plume) {
  return plume.unlock === 0 || save.best >= plume.unlock;
}
