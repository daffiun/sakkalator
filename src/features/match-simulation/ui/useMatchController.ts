import { useCallback, useEffect, useRef, useState } from "react";
import type { MatchState } from "../domain/MatchState";
import type { Team } from "../domain/Team";
import { MatchSession } from "../engine/MatchSession";

export type MatchStatus = "setup" | "running" | "paused" | "finished";
export type MatchSpeed = "slow" | "normal" | "fast";

const SPEED_DELAY: Record<MatchSpeed, number> = {
  slow: 1_000,
  normal: 500,
  fast: 150,
};

function createDisplayState(state: MatchState): MatchState {
  return {
    ...state,
    homeStats: { ...state.homeStats },
    awayStats: { ...state.awayStats },
    homeEnergy: { ...state.homeEnergy },
    awayEnergy: { ...state.awayEnergy },
    events: [...state.events],
  };
}

export function useMatchController() {
  const sessionRef = useRef<MatchSession | null>(null);
  const [state, setState] = useState<MatchState | null>(null);
  const [status, setStatus] = useState<MatchStatus>("setup");
  const [speed, setSpeed] = useState<MatchSpeed>("normal");

  const processNextMinute = useCallback(() => {
    const session = sessionRef.current;

    if (!session) {
      return;
    }

    const nextState = session.processNextMinute();
    setState(createDisplayState(nextState));

    if (nextState.isFinished) {
      setStatus("finished");
    }
  }, []);

  useEffect(() => {
    if (status !== "running") {
      return undefined;
    }

    const timerId = window.setInterval(processNextMinute, SPEED_DELAY[speed]);

    return () => window.clearInterval(timerId);
  }, [processNextMinute, speed, status]);

  const startMatch = useCallback((homeTeam: Team, awayTeam: Team, seed: number) => {
    sessionRef.current = new MatchSession(homeTeam, awayTeam, seed);
    setState(createDisplayState(sessionRef.current.getState()));
    setStatus("running");
  }, []);

  const pauseMatch = useCallback(() => setStatus("paused"), []);
  const resumeMatch = useCallback(() => setStatus("running"), []);

  const skipToResult = useCallback(() => {
    const session = sessionRef.current;

    if (!session) {
      return;
    }

    setState(createDisplayState(session.simulateInstant()));
    setStatus("finished");
  }, []);

  const resetMatch = useCallback(() => {
    sessionRef.current = null;
    setState(null);
    setStatus("setup");
  }, []);

  return {
    state,
    status,
    speed,
    setSpeed,
    startMatch,
    pauseMatch,
    resumeMatch,
    skipToResult,
    resetMatch,
  };
}
