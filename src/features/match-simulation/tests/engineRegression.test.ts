import { describe, expect, it } from "vitest";
import { garudaFC, phoenixUnited } from "../data/teams";
import type { Tactic } from "../domain/Tactic";
import type { Team } from "../domain/Team";
import { createInitialMatchState } from "../engine/createInitialMatchState";
import { calculateMatchDiagnostics } from "../engine/matchDiagnostics";
import { MatchEngine } from "../engine/MatchEngine";
import { RandomGenerator } from "../engine/RandomGenerator";
import { simulateMatch } from "../engine/simulateMatch";

const SERIES_MATCHES = 200;

const BALANCED_TACTIC: Tactic = {
  mentality: "balanced",
  pressing: "medium",
  tempo: "normal",
  passingStyle: "mixed",
};

interface SeriesResult {
  homeWins: number;
  awayWins: number;
  homeAttacks: number;
  awayAttacks: number;
  homeFouls: number;
  homeEnergy: number;
  homePossession: number;
}

function createTactic(overrides: Partial<Tactic>): Tactic {
  return { ...BALANCED_TACTIC, ...overrides };
}

function withTactic(team: Team, tactic: Tactic): Team {
  return { ...team, tactic };
}

function createComparableAwayTeam(tactic: Tactic): Team {
  return {
    ...garudaFC,
    id: "regression-comparable-away",
    name: "Regression Comparable Away",
    players: garudaFC.players.map((player) => ({
      ...player,
      id: `regression-away-${player.id}`,
    })),
    tactic,
  };
}

function runComparableSeries(
  homeTactic: Tactic,
  awayTactic: Tactic,
  matchCount = SERIES_MATCHES,
): SeriesResult {
  const homeTeam = withTactic(garudaFC, homeTactic);
  const awayTeam = createComparableAwayTeam(awayTactic);
  let homeWins = 0;
  let awayWins = 0;
  let homeAttacks = 0;
  let awayAttacks = 0;
  let homeFouls = 0;
  let homeEnergy = 0;
  let homePossession = 0;

  for (let seed = 1; seed <= matchCount; seed += 1) {
    const result = simulateMatch(homeTeam, awayTeam, seed);
    const diagnostics = calculateMatchDiagnostics(result);

    homeAttacks += diagnostics.home.attacks;
    awayAttacks += diagnostics.away.attacks;
    homeFouls += diagnostics.home.fouls;
    homeEnergy += diagnostics.home.remainingEnergy;
    homePossession += diagnostics.home.possessionPercentage;

    if (result.homeScore > result.awayScore) {
      homeWins += 1;
    } else if (result.homeScore < result.awayScore) {
      awayWins += 1;
    }
  }

  return {
    homeWins,
    awayWins,
    homeAttacks: homeAttacks / matchCount,
    awayAttacks: awayAttacks / matchCount,
    homeFouls: homeFouls / matchCount,
    homeEnergy: homeEnergy / matchCount,
    homePossession: homePossession / matchCount,
  };
}

describe("match engine regression invariants", () => {
  it("preserves completed-match state and event invariants", () => {
    for (let seed = 1; seed <= 50; seed += 1) {
      const result = simulateMatch(garudaFC, phoenixUnited, seed);
      const homeGoals = result.events.filter(
        (event) => event.type === "goal" && event.teamId === result.homeTeam.id,
      ).length;
      const awayGoals = result.events.filter(
        (event) => event.type === "goal" && event.teamId === result.awayTeam.id,
      ).length;
      const homeFouls = result.events.filter(
        (event) => event.type === "foul" && event.teamId === result.homeTeam.id,
      ).length;
      const awayFouls = result.events.filter(
        (event) => event.type === "foul" && event.teamId === result.awayTeam.id,
      ).length;
      const homeYellowCards = result.events.filter(
        (event) =>
          event.type === "yellow_card" && event.teamId === result.homeTeam.id,
      ).length;
      const awayYellowCards = result.events.filter(
        (event) =>
          event.type === "yellow_card" && event.teamId === result.awayTeam.id,
      ).length;

      expect(result.minute).toBe(90);
      expect(result.isFinished).toBe(true);
      expect(result.homeStats.shotsOnTarget).toBeLessThanOrEqual(result.homeStats.shots);
      expect(result.awayStats.shotsOnTarget).toBeLessThanOrEqual(result.awayStats.shots);
      expect(result.homeScore).toBeLessThanOrEqual(result.homeStats.shotsOnTarget);
      expect(result.awayScore).toBeLessThanOrEqual(result.awayStats.shotsOnTarget);
      expect(
        result.homeStats.possessionTicks + result.awayStats.possessionTicks,
      ).toBe(result.minute);
      expect(result.homeScore).toBe(homeGoals);
      expect(result.awayScore).toBe(awayGoals);
      expect(result.homeStats.fouls).toBe(homeFouls);
      expect(result.awayStats.fouls).toBe(awayFouls);
      expect(result.homeStats.yellowCards).toBe(homeYellowCards);
      expect(result.awayStats.yellowCards).toBe(awayYellowCards);
      expect(Object.values(result.homeEnergy).every((energy) => energy >= 0)).toBe(true);
      expect(Object.values(result.awayEnergy).every((energy) => energy >= 0)).toBe(true);
      expect(result.homeStats.xg).toBeGreaterThanOrEqual(0);
      expect(result.awayStats.xg).toBeGreaterThanOrEqual(0);
      expect(
        result.events.every(
          (event) => event.minute >= 1 && event.minute <= 90,
        ),
      ).toBe(true);
    }
  });

  it("produces identical state and events for a matching seed", () => {
    const firstResult = simulateMatch(garudaFC, phoenixUnited, 98_765);
    const secondResult = simulateMatch(garudaFC, phoenixUnited, 98_765);

    expect(secondResult).toEqual(firstResult);
  });

  it("does not mutate source teams during simulation", () => {
    const originalHomeTeam = structuredClone(garudaFC);
    const originalAwayTeam = structuredClone(phoenixUnited);

    simulateMatch(garudaFC, phoenixUnited, 12_345);

    expect(garudaFC).toEqual(originalHomeTeam);
    expect(phoenixUnited).toEqual(originalAwayTeam);
  });

  it("creates isolated team snapshots for match state", () => {
    const state = createInitialMatchState(garudaFC, phoenixUnited);

    expect(state.homeTeam).not.toBe(garudaFC);
    expect(state.awayTeam).not.toBe(phoenixUnited);
    expect(state.homeTeam.tactic).not.toBe(garudaFC.tactic);
    expect(state.awayTeam.tactic).not.toBe(phoenixUnited.tactic);
    expect(state.homeTeam.players[0]).not.toBe(garudaFC.players[0]);
    expect(state.awayTeam.players[0]).not.toBe(phoenixUnited.players[0]);
  });

  it("matches full simulation when processing one minute at a time", () => {
    const seed = 54_321;
    const initialState = createInitialMatchState(garudaFC, phoenixUnited);
    const engine = new MatchEngine(initialState, new RandomGenerator(seed));

    while (!engine.processNextMinute().isFinished) {
      // The match engine advances exactly one minute for each call.
    }

    expect(engine.processNextMinute()).toEqual(
      simulateMatch(garudaFC, phoenixUnited, seed),
    );
  });
});

describe("match engine statistical regression", () => {
  it("keeps identical teams relatively even with bounded home advantage", () => {
    const results = runComparableSeries(BALANCED_TACTIC, BALANCED_TACTIC);
    const homeAdvantage =
      (results.homeWins - results.awayWins) / SERIES_MATCHES;

    expect(Math.abs(homeAdvantage)).toBeLessThan(0.15);
    expect(results.homeWins).toBeGreaterThan(results.awayWins);
  });

  it("lets the stronger roster win more often", () => {
    const homeTeam = withTactic(garudaFC, BALANCED_TACTIC);
    const awayTeam = withTactic(phoenixUnited, BALANCED_TACTIC);
    let garudaWins = 0;
    let phoenixWins = 0;

    for (let seed = 1; seed <= SERIES_MATCHES; seed += 1) {
      const result = simulateMatch(homeTeam, awayTeam, seed);

      if (result.homeScore > result.awayScore) {
        garudaWins += 1;
      } else if (result.homeScore < result.awayScore) {
        phoenixWins += 1;
      }
    }

    expect(garudaWins).toBeGreaterThan(phoenixWins);
  });

  it("applies tactic effects without fragile exact-value assertions", () => {
    const baseline = runComparableSeries(BALANCED_TACTIC, BALANCED_TACTIC);
    const attacking = runComparableSeries(
      createTactic({ mentality: "attacking" }),
      BALANCED_TACTIC,
    );
    const defensive = runComparableSeries(
      createTactic({ mentality: "defensive" }),
      BALANCED_TACTIC,
    );
    const highPressing = runComparableSeries(
      createTactic({ pressing: "high" }),
      BALANCED_TACTIC,
    );
    const fastTempo = runComparableSeries(
      createTactic({ tempo: "fast" }),
      BALANCED_TACTIC,
    );
    const shortPassing = runComparableSeries(
      createTactic({ passingStyle: "short" }),
      BALANCED_TACTIC,
    );
    const directPassing = runComparableSeries(
      createTactic({ passingStyle: "direct" }),
      BALANCED_TACTIC,
    );

    expect(attacking.homeAttacks).toBeGreaterThan(baseline.homeAttacks);
    expect(defensive.homeAttacks).toBeLessThan(baseline.homeAttacks);
    expect(highPressing.homeFouls).toBeGreaterThan(baseline.homeFouls);
    expect(highPressing.homeEnergy).toBeLessThan(baseline.homeEnergy);
    expect(fastTempo.homeAttacks).toBeGreaterThan(baseline.homeAttacks);
    expect(fastTempo.homeEnergy).toBeLessThan(baseline.homeEnergy);
    expect(shortPassing.homePossession).toBeGreaterThan(baseline.homePossession);
    expect(directPassing.homeAttacks).toBeGreaterThan(5);
    expect(directPassing.awayAttacks).toBeGreaterThan(5);
  });
});
