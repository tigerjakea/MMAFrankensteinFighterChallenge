import { MODES } from "@/lib/gameLogic";

const MODE_ORDER = [MODES.EASY, MODES.NORMAL, MODES.HARD];

const MODE_LABEL = {
  [MODES.EASY]: "Easy",
  [MODES.NORMAL]: "Normal",
  [MODES.HARD]: "Hard",
};

const MODE_DESCRIPTION = {
  [MODES.EASY]:
    "One respin each — weight class, fighters, attribute — every single round, no carryover.",
  [MODES.NORMAL]:
    "One respin each — weight class, fighters, attribute — for the entire challenge.",
  [MODES.HARD]: "Zero respins of any kind. Every roll is final.",
};

export default function IntroScreen({ state, dispatch }) {
  return (
    <div className="intro-screen card">
      <h1 className="game-title">
        MMA <span className="accent">Frankenstein</span>
      </h1>
      <p className="game-subtitle">
        Build a composite fighter from 11 rounds of real UFC talent. Each
        round, pick the fighter who best fits that round&apos;s attribute —
        then see what you&apos;ve built.
      </p>

      <div className="mode-toggle">
        {MODE_ORDER.map((mode) => (
          <button
            key={mode}
            type="button"
            className={state.mode === mode ? "active" : ""}
            onClick={() => dispatch({ type: "SET_MODE", mode })}
          >
            {MODE_LABEL[mode]}
          </button>
        ))}
      </div>

      <p className="mode-description">{MODE_DESCRIPTION[state.mode]}</p>

      <ul className="rules-list">
        <li>11 rounds total, one per fight attribute.</li>
        <li>
          Each round shows a random weight class and 5 real fighters from it.
        </li>
        <li>No fighter can appear twice across the whole run.</li>
        <li>
          Final score is the average of all 11 picks, graded S down to F.
        </li>
      </ul>

      <button
        type="button"
        className="primary-button"
        onClick={() => dispatch({ type: "START_ROUND" })}
      >
        Roll Weight Class →
      </button>
    </div>
  );
}
