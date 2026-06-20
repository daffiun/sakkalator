import type { MatchState } from "../domain/MatchState";
import type { Team } from "../domain/Team";
import { createInitialMatchState } from "./createInitialMatchState";
import { MatchEngine } from "./MatchEngine";
import { RandomGenerator } from "./RandomGenerator";

export class MatchSession {
  private readonly engine: MatchEngine;

  constructor(homeTeam: Team, awayTeam: Team, seed: number) {
    const initialState = createInitialMatchState(homeTeam, awayTeam);
    this.engine = new MatchEngine(initialState, new RandomGenerator(seed));
  }

  getState(): MatchState {
    return this.engine.processNextMinute();
  }

  processNextMinute(): MatchState {
    return this.engine.processNextMinute();
  }

  simulateInstant(): MatchState {
    return this.engine.simulateFullMatch();
  }
}
