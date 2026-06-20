import { describe, expect, it } from "vitest";
import { garudaFC, phoenixUnited } from "../data/teams";
import { MatchSession } from "../engine/MatchSession";
import { simulateMatch } from "../engine/simulateMatch";

describe("MatchSession", () => {
  it("processes one minute and reaches the same result as instant simulation", () => {
    const seed = 12345;
    const session = new MatchSession(garudaFC, phoenixUnited, seed);

    expect(session.getState().minute).toBe(1);

    while (!session.processNextMinute().isFinished) {
      // Process the remaining minutes through the same session.
    }

    expect(session.processNextMinute()).toEqual(
      simulateMatch(garudaFC, phoenixUnited, seed),
    );
  });
});
