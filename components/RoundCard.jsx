import { MODES } from "@/lib/gameLogic";

function respinLabel(label, mode, used) {
  if (mode === MODES.NORMAL) {
    return used ? `${label} Respin Used` : `Respin ${label} (1 left)`;
  }
  return used ? `${label} Used This Round` : `Respin ${label} (1 this round)`;
}

export default function RoundCard({ state, dispatch }) {
  const attribute = state.order[state.round - 1];
  const division = state.divisionForRound[state.round - 1];
  const isHard = state.mode === MODES.HARD;
  const isEasy = state.mode === MODES.EASY;

  const weightUsed = isEasy
    ? state.easyWeightRespinUsedThisRound
    : state.weightRespinUsed;
  const attrUsed = isEasy
    ? state.easyAttrRespinUsedThisRound
    : state.attrRespinUsed;
  const fighterUsed = isEasy
    ? state.easyFighterRespinUsedThisRound
    : state.fighterRespinUsed;

  return (
    <div className="round-card card">
      <div>
        <h2 className="attribute-name">{attribute.label}</h2>
        <p className="attribute-hint">{attribute.hint}</p>
      </div>

      <p className="division-name">{division.name}</p>

      {isHard ? (
        <span className="hard-mode-tag">Hard Mode — No Respins</span>
      ) : (
        <div className="respin-row">
          <button
            type="button"
            className="respin-button"
            disabled={weightUsed}
            onClick={() => dispatch({ type: "RESPIN_WEIGHT" })}
          >
            {respinLabel("Weight Class", state.mode, weightUsed)}
          </button>
          <button
            type="button"
            className="respin-button"
            disabled={attrUsed}
            onClick={() => dispatch({ type: "RESPIN_ATTRIBUTE" })}
          >
            {respinLabel("Attribute", state.mode, attrUsed)}
          </button>
          <button
            type="button"
            className="respin-button"
            disabled={fighterUsed}
            onClick={() => dispatch({ type: "RESPIN_FIGHTERS" })}
          >
            {respinLabel("Fighters", state.mode, fighterUsed)}
          </button>
        </div>
      )}

      <div className="fighter-options">
        {state.currentOptions.map((fighter) => (
          <button
            key={fighter.n}
            type="button"
            className="fighter-button"
            onClick={() => dispatch({ type: "MAKE_PICK", fighter })}
          >
            {fighter.n}
          </button>
        ))}
      </div>
    </div>
  );
}
