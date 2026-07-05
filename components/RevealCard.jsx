import { TOTAL_ROUNDS } from "@/lib/gameLogic";

function verdictFor(value) {
  if (value >= 90) return "Elite fit";
  if (value >= 80) return "Strong pick";
  if (value >= 70) return "Solid, not spectacular";
  return "Rough fit — that's going to get exposed";
}

export default function RevealCard({ state, dispatch }) {
  const reveal = state.lastReveal;
  if (!reveal) return null;

  const isFinalRound = state.round >= TOTAL_ROUNDS;

  return (
    <div className="reveal-card card">
      <p className="attribute-hint">{reveal.attrLabel}</p>
      <h2 className="reveal-fighter">{reveal.name}</h2>
      <p className="reveal-meta">{reveal.division}</p>

      <div className={`reveal-score ${reveal.isPerfect ? "perfect" : ""}`}>
        {reveal.value}
      </div>
      {reveal.isPerfect && (
        <p className="perfect-tag">99 / 99 — A True Outlier</p>
      )}

      <p className="verdict">{verdictFor(reveal.value)}</p>

      <button
        type="button"
        className="primary-button"
        onClick={() => dispatch({ type: "ADVANCE" })}
      >
        {isFinalRound ? "See Final Fighter →" : "Next Round →"}
      </button>
    </div>
  );
}
