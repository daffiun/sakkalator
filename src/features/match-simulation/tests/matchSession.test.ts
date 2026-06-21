import { describe, expect, it } from "vitest";
import { garudaFC, phoenixUnited } from "../data/teams";
import { MatchSession } from "../engine/MatchSession";
import { simulateMatch } from "../engine/simulateMatch";

describe("MatchSession", () => {
  it("processes one minute and reaches the same result as instant simulation", () => {
    const seed = 12345;
    const session = new MatchSession(garudaFC, phoenixUnited, seed);

    expect(session.getState().minute).toBe(0);

    while (!session.processNextMinute().isFinished) {
      // Process the remaining minutes through the same session.
    }

    expect(session.processNextMinute()).toEqual(
      simulateMatch(garudaFC, phoenixUnited, seed),
    );
  });

  it("applies the same scheduled tactic command in step and instant modes", () => {
    const seed = 24680;
    const command = { id: "home-attack", minute: 30, teamId: garudaFC.id, type: "change_tactic" as const, payload: { mentality: "attacking" as const, pressing: "high" as const, tempo: "fast" as const, passingStyle: "short" as const } };
    const stepped = new MatchSession(garudaFC, phoenixUnited, seed);
    const instant = new MatchSession(garudaFC, phoenixUnited, seed);

    stepped.scheduleCommand(command);
    instant.scheduleCommand(command);
    while (!stepped.processNextMinute().isFinished) {
      // Advance the same command schedule one minute at a time.
    }

    expect(stepped.getState()).toEqual(instant.simulateInstant());
    expect(stepped.getState().homeTeam.tactic).toEqual(command.payload);
  });
});
