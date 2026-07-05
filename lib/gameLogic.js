// Pure game logic — no React, no DOM. Ported directly from the original
// single-file game so the rules behave identically:
//   - three modes with independently-tracked respins (see MODES below)
//   - a division is never left showing zero eligible fighters
//   - "respin attribute" keeps the exact same fighter lineup on screen
//   - "respin fighters" guarantees a different lineup when possible

import { ATTRIBUTES, TOTAL_ROUNDS } from "@/data/attributes";
import { DIVISIONS } from "@/data/divisions";

export { TOTAL_ROUNDS };

export const MODES = { EASY: "easy", NORMAL: "normal", HARD: "hard" };

export function gradeFor(avg) {
  if (avg >= 90) return "S";
  if (avg >= 82) return "A";
  if (avg >= 74) return "B";
  if (avg >= 66) return "C";
  if (avg >= 58) return "D";
  return "F";
}

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getEligiblePool(division, usedFighters) {
  return division.fighters.filter((f) => !usedFighters.has(f.n));
}

// Picks a random division that still has at least one un-used fighter, so a
// round never gets stuck reusing an already-picked fighter.
function pickDivisionWithFighters(usedFighters, excludeName) {
  let choices = DIVISIONS.filter(
    (d) => d.name !== excludeName && d.fighters.some((f) => !usedFighters.has(f.n))
  );
  if (choices.length === 0) {
    choices = DIVISIONS.filter((d) => d.fighters.some((f) => !usedFighters.has(f.n)));
  }
  if (choices.length === 0) choices = DIVISIONS; // last resort, shouldn't happen
  return choices[Math.floor(Math.random() * choices.length)];
}

// Returns up to 5 fighter options for a division, or null if the division
// has no eligible fighters left at all (caller should reroll the division).
function computeOptions(division, usedFighters, { excludeNames, forceNames } = {}) {
  const pool = getEligiblePool(division, usedFighters);
  if (pool.length === 0) return null;

  if (forceNames && forceNames.length) {
    const byName = new Map(pool.map((f) => [f.n, f]));
    const kept = forceNames.map((n) => byName.get(n)).filter(Boolean);
    return kept.length > 0 ? kept : shuffle(pool).slice(0, Math.min(5, pool.length));
  }

  let workingPool = pool;
  if (excludeNames && excludeNames.length) {
    const trimmed = pool.filter((f) => !excludeNames.includes(f.n));
    if (trimmed.length > 0) workingPool = trimmed;
  }
  return shuffle(workingPool).slice(0, Math.min(5, workingPool.length));
}

// Picks a division and resolves its fighter options together, automatically
// rerolling the division (up to 10 tries) if it turns out to have zero
// eligible fighters left — mirrors the original's auto-reroll-on-empty-pool.
function resolveDivisionAndOptions(usedFighters, excludeDivisionName, respinOpts) {
  let division = pickDivisionWithFighters(usedFighters, excludeDivisionName);
  let options = computeOptions(division, usedFighters, respinOpts);
  let attempts = 0;
  while (options === null && attempts < 10) {
    division = pickDivisionWithFighters(usedFighters, division.name);
    options = computeOptions(division, usedFighters, respinOpts);
    attempts++;
  }
  return { division, options: options || [] };
}

export function createInitialState(mode = MODES.NORMAL) {
  return {
    screen: "intro", // 'intro' | 'round' | 'reveal' | 'final'
    mode,
    round: 0,
    score: 0,
    picks: [],
    usedFighters: new Set(),
    order: shuffle(ATTRIBUTES),
    divisionForRound: [],
    currentOptions: [],
    weightRespinUsed: false,
    attrRespinUsed: false,
    fighterRespinUsed: false,
    easyWeightRespinUsedThisRound: false,
    easyFighterRespinUsedThisRound: false,
    easyAttrRespinUsedThisRound: false,
    lastReveal: null,
  };
}

export function gameReducer(state, action) {
  switch (action.type) {
    case "SET_MODE":
      return { ...state, mode: action.mode };

    case "START_ROUND": {
      const round = state.round + 1;
      const { division, options } = resolveDivisionAndOptions(state.usedFighters, null);
      const divisionForRound = state.divisionForRound.slice();
      divisionForRound[round - 1] = division;
      return {
        ...state,
        screen: "round",
        round,
        divisionForRound,
        currentOptions: options,
        // Easy Mode respins are strictly per-round — reset every round, unconditionally.
        easyWeightRespinUsedThisRound: false,
        easyFighterRespinUsedThisRound: false,
        easyAttrRespinUsedThisRound: false,
      };
    }

    case "RESPIN_WEIGHT": {
      if (state.mode === MODES.HARD) return state;
      const isEasy = state.mode === MODES.EASY;
      const alreadyUsed = isEasy ? state.easyWeightRespinUsedThisRound : state.weightRespinUsed;
      if (alreadyUsed) return state;

      const current = state.divisionForRound[state.round - 1];
      const { division, options } = resolveDivisionAndOptions(state.usedFighters, current.name);
      const divisionForRound = state.divisionForRound.slice();
      divisionForRound[state.round - 1] = division;

      return {
        ...state,
        divisionForRound,
        currentOptions: options,
        weightRespinUsed: isEasy ? state.weightRespinUsed : true,
        easyWeightRespinUsedThisRound: isEasy ? true : state.easyWeightRespinUsedThisRound,
      };
    }

    case "RESPIN_FIGHTERS": {
      if (state.mode === MODES.HARD) return state;
      const isEasy = state.mode === MODES.EASY;
      const alreadyUsed = isEasy ? state.easyFighterRespinUsedThisRound : state.fighterRespinUsed;
      if (alreadyUsed) return state;

      const division = state.divisionForRound[state.round - 1];
      const excludeNames = state.currentOptions.map((f) => f.n);
      const options =
        computeOptions(division, state.usedFighters, { excludeNames }) || state.currentOptions;

      return {
        ...state,
        currentOptions: options,
        fighterRespinUsed: isEasy ? state.fighterRespinUsed : true,
        easyFighterRespinUsedThisRound: isEasy ? true : state.easyFighterRespinUsedThisRound,
      };
    }

    case "RESPIN_ATTRIBUTE": {
      if (state.mode === MODES.HARD) return state;
      const isEasy = state.mode === MODES.EASY;
      const alreadyUsed = isEasy ? state.easyAttrRespinUsedThisRound : state.attrRespinUsed;
      if (alreadyUsed) return state;

      const currentIndex = state.round - 1;
      const order = state.order.slice();
      const swappable = [];
      for (let i = currentIndex; i < order.length; i++) {
        if (i !== currentIndex) swappable.push(i);
      }
      if (swappable.length > 0) {
        const swapWith = swappable[Math.floor(Math.random() * swappable.length)];
        [order[currentIndex], order[swapWith]] = [order[swapWith], order[currentIndex]];
      }

      // Keep the exact same fighter lineup on screen — only the attribute changes.
      const division = state.divisionForRound[state.round - 1];
      const forceNames = state.currentOptions.map((f) => f.n);
      const options =
        computeOptions(division, state.usedFighters, { forceNames }) || state.currentOptions;

      return {
        ...state,
        order,
        currentOptions: options,
        attrRespinUsed: isEasy ? state.attrRespinUsed : true,
        easyAttrRespinUsedThisRound: isEasy ? true : state.easyAttrRespinUsedThisRound,
      };
    }

    case "MAKE_PICK": {
      const fighter = action.fighter;
      const attr = state.order[state.round - 1];
      const division = state.divisionForRound[state.round - 1];
      const value = fighter.r[attr.key];

      const usedFighters = new Set(state.usedFighters);
      usedFighters.add(fighter.n);

      const picks = state.picks.concat([
        { attr: attr.label, name: fighter.n, division: division.name, value },
      ]);

      return {
        ...state,
        screen: "reveal",
        usedFighters,
        picks,
        score: state.score + value,
        lastReveal: {
          attrLabel: attr.label,
          name: fighter.n,
          division: division.name,
          value,
          isPerfect: value === 99,
        },
      };
    }

    case "ADVANCE": {
      if (state.round < TOTAL_ROUNDS) {
        return gameReducer(state, { type: "START_ROUND" });
      }
      return { ...state, screen: "final" };
    }

    case "RESTART": {
      return createInitialState(state.mode);
    }

    default:
      return state;
  }
}
