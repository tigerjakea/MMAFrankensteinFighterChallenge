"use client";

import { useReducer } from "react";
import { gameReducer, createInitialState, MODES } from "@/lib/gameLogic";
import IntroScreen from "./IntroScreen";
import ScoreStrip from "./ScoreStrip";
import PicksSoFar from "./PicksSoFar";
import RestartControl from "./RestartControl";
import RoundCard from "./RoundCard";
import RevealCard from "./RevealCard";
import FinalCard from "./FinalCard";

export default function Game() {
  const [state, dispatch] = useReducer(
    gameReducer,
    MODES.NORMAL,
    createInitialState
  );

  return (
    <div className="app-shell">
      {state.screen === "intro" && (
        <IntroScreen state={state} dispatch={dispatch} />
      )}

      {(state.screen === "round" || state.screen === "reveal") && (
        <>
          <ScoreStrip state={state} />
          {state.screen === "round" && (
            <RoundCard state={state} dispatch={dispatch} />
          )}
          {state.screen === "reveal" && (
            <RevealCard state={state} dispatch={dispatch} />
          )}
          <PicksSoFar picks={state.picks} />
          <RestartControl dispatch={dispatch} />
        </>
      )}

      {state.screen === "final" && (
        <FinalCard state={state} dispatch={dispatch} />
      )}
    </div>
  );
}
