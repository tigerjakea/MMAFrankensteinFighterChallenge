import { TOTAL_ROUNDS } from "@/lib/gameLogic";

export default function ScoreStrip({ state }) {
  const doneCount = state.picks.length;
  const currentIndex = state.round - 1;

  return (
    <div className="score-strip">
      <span className="round-counter">
        ROUND {state.round} / {TOTAL_ROUNDS}
      </span>
      <div className="progress-dots">
        {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => {
          let dotClass = "upcoming";
          if (i < doneCount) dotClass = "filled";
          else if (i === currentIndex) dotClass = "current";
          return <span key={i} className={`dot ${dotClass}`} />;
        })}
      </div>
      <span className="score-display">SCORE: {state.score}</span>
    </div>
  );
}
