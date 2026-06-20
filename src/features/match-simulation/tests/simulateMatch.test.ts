import { describe, expect, it } from "vitest";
import { garudaFC, phoenixUnited } from "../data/teams";
import type { Tactic } from "../domain/Tactic";
import type { Team } from "../domain/Team";
import { calculateMatchDiagnostics } from "../engine/matchDiagnostics";
import { simulateMatch } from "../engine/simulateMatch";

const BALANCED_TACTIC: Tactic = {
  mentality: "balanced",
  pressing: "medium",
  tempo: "normal",
  passingStyle: "mixed",
};

function createTactic(overrides: Partial<Tactic>): Tactic {
  return { ...BALANCED_TACTIC, ...overrides };
}

function withTactic(team: Team, tactic: Tactic): Team {
  return { ...team, tactic };
}

function createComparableAwayTeam(tactic: Tactic): Team {
  return {
    ...garudaFC,
    id: "garuda-comparable-away",
    name: "Garuda Comparable Away",
    players: garudaFC.players.map((player) => ({
      ...player,
      id: `away-${player.id}`,
    })),
    tactic,
  };
}

function getAverageShots(
  homeTactic: Tactic,
  awayTactic: Tactic,
  matchCount = 300,
): { home: number; away: number; homeWins: number; awayWins: number } {
  const homeTeam = withTactic(garudaFC, homeTactic);
  const awayTeam = createComparableAwayTeam(awayTactic);
  let homeShots = 0;
  let awayShots = 0;
  let homeWins = 0;
  let awayWins = 0;

  for (let seed = 1; seed <= matchCount; seed += 1) {
    const result = simulateMatch(homeTeam, awayTeam, seed);

    homeShots += result.homeStats.shots;
    awayShots += result.awayStats.shots;

    if (result.homeScore > result.awayScore) {
      homeWins += 1;
    } else if (result.homeScore < result.awayScore) {
      awayWins += 1;
    }
  }

  return {
    home: homeShots / matchCount,
    away: awayShots / matchCount,
    homeWins,
    awayWins,
  };
}

function getPressingAverages(
  homePressing: Tactic["pressing"],
  awayPressing: Tactic["pressing"],
  matchCount = 200,
): { homeFouls: number; awayFouls: number; homeEnergy: number; awayEnergy: number } {
  const homeTeam = withTactic(
    garudaFC,
    createTactic({ pressing: homePressing }),
  );
  const awayTeam = createComparableAwayTeam(
    createTactic({ pressing: awayPressing }),
  );
  let homeFouls = 0;
  let awayFouls = 0;
  let homeEnergy = 0;
  let awayEnergy = 0;

  for (let seed = 1; seed <= matchCount; seed += 1) {
    const result = simulateMatch(homeTeam, awayTeam, seed);

    homeFouls += result.homeStats.fouls;
    awayFouls += result.awayStats.fouls;
    homeEnergy += Object.values(result.homeEnergy).reduce(
      (sum, energy) => sum + energy,
      0,
    ) / result.homeTeam.players.length;
    awayEnergy += Object.values(result.awayEnergy).reduce(
      (sum, energy) => sum + energy,
      0,
    ) / result.awayTeam.players.length;
  }

  return {
    homeFouls: homeFouls / matchCount,
    awayFouls: awayFouls / matchCount,
    homeEnergy: homeEnergy / matchCount,
    awayEnergy: awayEnergy / matchCount,
  };
}

describe("simulateMatch", () => {
  it("produces a completed 90-minute match", () => {
    const result = simulateMatch(garudaFC, phoenixUnited, 12345);

    expect(result.minute).toBe(90);
    expect(result.isFinished).toBe(true);
    expect(result.homeStats.possessionTicks + result.awayStats.possessionTicks).toBe(90);
  });

  it("is deterministic for the same seed", () => {
    const firstResult = simulateMatch(garudaFC, phoenixUnited, 42);
    const secondResult = simulateMatch(garudaFC, phoenixUnited, 42);

    expect(secondResult).toEqual(firstResult);
  });

  it("reports diagnostics from the completed match state", () => {
    const result = simulateMatch(garudaFC, phoenixUnited, 12345);
    const diagnostics = calculateMatchDiagnostics(result);

    expect(
      diagnostics.home.possessionPercentage +
        diagnostics.away.possessionPercentage,
    ).toBeCloseTo(100);
    expect(diagnostics.home.attacks).toBeGreaterThanOrEqual(0);
    expect(diagnostics.away.attacks).toBeGreaterThanOrEqual(0);
    expect(diagnostics.home.shotsOnTarget).toBeLessThanOrEqual(
      diagnostics.home.shots,
    );
    expect(diagnostics.away.shotsOnTarget).toBeLessThanOrEqual(
      diagnostics.away.shots,
    );
    expect(diagnostics.home.remainingEnergy).toBeLessThan(100);
    expect(diagnostics.away.remainingEnergy).toBeLessThan(100);
  });

  it("keeps identical balanced tactics relatively even", () => {
    const results = getAverageShots(BALANCED_TACTIC, BALANCED_TACTIC, 500);

    expect(Math.abs(results.homeWins - results.awayWins)).toBeLessThan(100);
    expect(Math.max(results.home, results.away) / Math.min(results.home, results.away)).toBeLessThan(1.3);
  });

  it.each([
    [
      "mentality",
      createTactic({ mentality: "attacking" }),
      createTactic({ mentality: "defensive" }),
    ],
    [
      "pressing",
      createTactic({ pressing: "high" }),
      createTactic({ pressing: "low" }),
    ],
    [
      "tempo",
      createTactic({ tempo: "fast" }),
      createTactic({ tempo: "slow" }),
    ],
    [
      "passing style",
      createTactic({ passingStyle: "short" }),
      createTactic({ passingStyle: "direct" }),
    ],
  ])("keeps a single %s difference below a 2:1 shot ratio", (_, homeTactic, awayTactic) => {
    const results = getAverageShots(homeTactic, awayTactic);
    const shotRatio = Math.max(results.home, results.away) / Math.min(results.home, results.away);

    expect(shotRatio).toBeLessThan(2);
  });

  it("can award advantage and continue the attacking action after a foul", () => {
    const result = simulateMatch(
      withTactic(garudaFC, createTactic({ pressing: "high" })),
      withTactic(phoenixUnited, createTactic({ pressing: "high" })),
      12345,
    );
    const advantage = result.events.find(
      (event) => event.type === "advantage",
    );

    expect(advantage).toBeDefined();
    expect(
      result.events.some(
        (event) =>
          event.type === "attack" &&
          event.minute === advantage?.minute &&
          event.teamId === advantage.teamId,
      ),
    ).toBe(true);
  });

  it("does not let every foul stop the attack", () => {
    const result = simulateMatch(
      withTactic(garudaFC, createTactic({ pressing: "high" })),
      withTactic(phoenixUnited, createTactic({ pressing: "high" })),
      42,
    );
    const continuationFouls = result.events.filter(
      (event) =>
        event.type === "foul" &&
        event.foulOutcome !== "stoppage",
    );

    expect(continuationFouls.length).toBeGreaterThan(0);
    expect(continuationFouls.length).toBeLessThan(
      result.events.filter((event) => event.type === "foul").length,
    );
  });

  it("makes high pressing cost more energy and create more fouls", () => {
    const averages = getPressingAverages("high", "low");

    expect(averages.homeFouls).toBeGreaterThan(averages.awayFouls);
    expect(averages.homeEnergy).toBeLessThan(averages.awayEnergy);
  });

  it("keeps low-pressing teams capable of creating attacks", () => {
    const results = getAverageShots(
      createTactic({ pressing: "low" }),
      createTactic({ pressing: "low" }),
      100,
    );

    expect(results.home).toBeGreaterThan(1);
    expect(results.away).toBeGreaterThan(1);
  });

  it("keeps foul and yellow-card statistics aligned with timeline events", () => {
    const result = simulateMatch(garudaFC, phoenixUnited, 12345);
    const homeFouls = result.events.filter(
      (event) => event.type === "foul" && event.teamId === result.homeTeam.id,
    ).length;
    const awayFouls = result.events.filter(
      (event) => event.type === "foul" && event.teamId === result.awayTeam.id,
    ).length;
    const homeCards = result.events.filter(
      (event) =>
        event.type === "yellow_card" && event.teamId === result.homeTeam.id,
    ).length;
    const awayCards = result.events.filter(
      (event) =>
        event.type === "yellow_card" && event.teamId === result.awayTeam.id,
    ).length;

    expect(result.homeStats.fouls).toBe(homeFouls);
    expect(result.awayStats.fouls).toBe(awayFouls);
    expect(result.homeStats.yellowCards).toBe(homeCards);
    expect(result.awayStats.yellowCards).toBe(awayCards);
  });

  it("records xG from every shot before its goal or save outcome", () => {
    const result = simulateMatch(garudaFC, phoenixUnited, 12345);
    const homeXgFromShots = result.events
      .filter(
        (event) =>
          event.teamId === result.homeTeam.id &&
          (event.type === "shot" || event.type === "shot_on_target"),
      )
      .reduce((total, event) => total + (event.xg ?? 0), 0);
    const awayXgFromShots = result.events
      .filter(
        (event) =>
          event.teamId === result.awayTeam.id &&
          (event.type === "shot" || event.type === "shot_on_target"),
      )
      .reduce((total, event) => total + (event.xg ?? 0), 0);
    const homeGoals = result.events.filter(
      (event) => event.type === "goal" && event.teamId === result.homeTeam.id,
    ).length;
    const awayGoals = result.events.filter(
      (event) => event.type === "goal" && event.teamId === result.awayTeam.id,
    ).length;

    expect(homeXgFromShots).toBeCloseTo(result.homeStats.xg);
    expect(awayXgFromShots).toBeCloseTo(result.awayStats.xg);
    expect(homeGoals).toBe(result.homeScore);
    expect(awayGoals).toBe(result.awayScore);
  });

  it("lets the stronger Garuda roster win more often without certainty", () => {
    const homeTeam = withTactic(garudaFC, BALANCED_TACTIC);
    const awayTeam = withTactic(phoenixUnited, BALANCED_TACTIC);
    let garudaWins = 0;
    let phoenixWins = 0;
    let draws = 0;

    for (let seed = 1; seed <= 300; seed += 1) {
      const result = simulateMatch(homeTeam, awayTeam, seed);

      if (result.homeScore > result.awayScore) {
        garudaWins += 1;
      } else if (result.homeScore < result.awayScore) {
        phoenixWins += 1;
      } else {
        draws += 1;
      }
    }

    expect(garudaWins).toBeGreaterThan(phoenixWins);
    expect(phoenixWins).toBeGreaterThan(0);
    expect(draws).toBeGreaterThan(0);
  });
});
