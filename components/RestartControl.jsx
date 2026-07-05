"use client";

import { useEffect, useRef, useState } from "react";

const CONFIRM_WINDOW_MS = 3000;

export default function RestartControl({ dispatch }) {
  const [armed, setArmed] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timeoutRef.current);
  }, []);

  function handleClick() {
    if (!armed) {
      setArmed(true);
      timeoutRef.current = setTimeout(() => setArmed(false), CONFIRM_WINDOW_MS);
      return;
    }
    clearTimeout(timeoutRef.current);
    setArmed(false);
    dispatch({ type: "RESTART" });
  }

  return (
    <div className="restart-control">
      <button
        type="button"
        className={armed ? "armed" : ""}
        onClick={handleClick}
      >
        {armed ? "Click Again to Confirm" : "Restart"}
      </button>
    </div>
  );
}
