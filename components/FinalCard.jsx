import { gradeFor, TOTAL_ROUNDS } from "@/lib/gameLogic";

export default function FinalCard({ state, dispatch }) {
  const average = state.score / TOTAL_ROUNDS;
  const grade = gradeFor(average);

  return (
    <div className="final-card card">
      <h2 className="final-grade">{grade}</h2>
      <p className="final-average">{average.toFixed(1)} / 99</p>
      <p className="final-mode">{state.mode} mode</p>

      <ul className="final-tape">
        {state.picks.map((pick, i) => (
          <li key={i} className="pick-item">
            <span className="pick-attr">{pick.attr}</span>
            <span className="pick-name">{pick.name}</span>
            <span className="pick-division">{pick.division}</span>
            <span className="pick-value mono">{pick.value}</span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        className="primary-button"
        onClick={() => dispatch({ type: "RESTART" })}
      >
        Build Another Fighter
      </button>
    </div>
  );
}
