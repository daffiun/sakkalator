import type { MatchState } from "../domain/MatchState";
import { processMinute } from "./processMinute";
import { RandomGenerator } from "./RandomGenerator";

export class MatchEngine {
  private state: MatchState;
  private random: RandomGenerator;

  constructor(state: MatchState, random: RandomGenerator) {
    this.state = state;
    this.random = random;
  }

  processNextMinute(): MatchState {
    if (this.state.isFinished) {
      return this.state;
    }

    this.state = processMinute(
      this.state,
      this.random,
    );

    return this.state;
  }

  simulateFullMatch(): MatchState {
    while (!this.state.isFinished) {
      this.processNextMinute();
    }

    return this.state;
  }
}
