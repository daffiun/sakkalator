import {
  garudaFC,
  phoenixUnited,
} from "../features/match-simulation/data/teams";
import type { Tactic } from "../features/match-simulation/domain/Tactic";
import type { Team } from "../features/match-simulation/domain/Team";
import { calculateMatchDiagnostics } from "../features/match-simulation/engine/matchDiagnostics";
import { simulateMatch } from "../features/match-simulation/engine/simulateMatch";

const MATCH_COUNT = 10_000;

const BALANCED_TACTIC: Tactic = {
  mentality: "balanced",
  pressing: "medium",
  tempo: "normal",
  passingStyle: "mixed",
};

interface TeamTotals {
  attacks: number;
  shots: number;
  shotsOnTarget: number;
  xg: number;
  goals: number;
}

interface BatchScenario {
  name: string;
  homeTeam: Team;
  awayTeam: Team;
}

interface ScenarioResult {
  scenario: string;
  summary: Record<string, string | number>;
  scoreDistribution: Map<string, number>;
}

function withBalancedTactic(team: Team): Team {
  return { ...team, tactic: BALANCED_TACTIC };
}

function createEmptyTotals(): TeamTotals {
  return {
    attacks: 0,
    shots: 0,
    shotsOnTarget: 0,
    xg: 0,
    goals: 0,
  };
}

function addTotals(
  totals: TeamTotals,
  diagnostics: ReturnType<typeof calculateMatchDiagnostics>["home"],
): void {
  totals.attacks += diagnostics.attacks;
  totals.shots += diagnostics.shots;
  totals.shotsOnTarget += diagnostics.shotsOnTarget;
  totals.xg += diagnostics.xg;
  totals.goals += diagnostics.goals;
}

function average(value: number): number {
  return value / MATCH_COUNT;
}

function rate(numerator: number, denominator: number): number {
  return denominator === 0 ? 0 : numerator / denominator;
}

function round(value: number): number {
  return Number(value.toFixed(3));
}

function percentage(value: number): string {
  return `${(value * 100).toFixed(2)}%`;
}

function runScenario(scenario: BatchScenario): ScenarioResult {
  const homeTotals = createEmptyTotals();
  const awayTotals = createEmptyTotals();
  const scoreDistribution = new Map<string, number>();
  let homeWins = 0;
  let draws = 0;
  let awayWins = 0;
  let homeCleanSheets = 0;
  let awayCleanSheets = 0;
  let scorelessDraws = 0;
  let matchesWithFiveGoals = 0;

  for (let seed = 1; seed <= MATCH_COUNT; seed += 1) {
    const result = simulateMatch(scenario.homeTeam, scenario.awayTeam, seed);
    const diagnostics = calculateMatchDiagnostics(result);
    const score = `${result.homeScore}-${result.awayScore}`;

    addTotals(homeTotals, diagnostics.home);
    addTotals(awayTotals, diagnostics.away);
    scoreDistribution.set(score, (scoreDistribution.get(score) ?? 0) + 1);

    if (result.homeScore > result.awayScore) {
      homeWins += 1;
    } else if (result.homeScore < result.awayScore) {
      awayWins += 1;
    } else {
      draws += 1;
    }

    if (result.awayScore === 0) {
      homeCleanSheets += 1;
    }

    if (result.homeScore === 0) {
      awayCleanSheets += 1;
    }

    if (result.homeScore === 0 && result.awayScore === 0) {
      scorelessDraws += 1;
    }

    if (result.homeScore + result.awayScore >= 5) {
      matchesWithFiveGoals += 1;
    }
  }

  return {
    scenario: scenario.name,
    summary: {
      scenario: scenario.name,
      matches: MATCH_COUNT,
      homeWins,
      draws,
      awayWins,
      goalsPerMatch: round(average(homeTotals.goals + awayTotals.goals)),
      homeAttacks: round(average(homeTotals.attacks)),
      awayAttacks: round(average(awayTotals.attacks)),
      homeShots: round(average(homeTotals.shots)),
      awayShots: round(average(awayTotals.shots)),
      homeShotsOnTarget: round(average(homeTotals.shotsOnTarget)),
      awayShotsOnTarget: round(average(awayTotals.shotsOnTarget)),
      homeXg: round(average(homeTotals.xg)),
      awayXg: round(average(awayTotals.xg)),
      homeGoalsPerXg: round(rate(homeTotals.goals, homeTotals.xg)),
      awayGoalsPerXg: round(rate(awayTotals.goals, awayTotals.xg)),
      homeConversion: percentage(rate(homeTotals.goals, homeTotals.shots)),
      awayConversion: percentage(rate(awayTotals.goals, awayTotals.shots)),
      homeCleanSheetRate: percentage(rate(homeCleanSheets, MATCH_COUNT)),
      awayCleanSheetRate: percentage(rate(awayCleanSheets, MATCH_COUNT)),
      scorelessDrawRate: percentage(rate(scorelessDraws, MATCH_COUNT)),
      fivePlusGoalRate: percentage(rate(matchesWithFiveGoals, MATCH_COUNT)),
    },
    scoreDistribution,
  };
}

const identicalAwayTeam: Team = {
  ...garudaFC,
  id: "garuda-identical-away",
  name: "Garuda FC Identical",
};

const scenarios: BatchScenario[] = [
  {
    name: "Identical teams",
    homeTeam: withBalancedTactic(garudaFC),
    awayTeam: withBalancedTactic(identicalAwayTeam),
  },
  {
    name: "Strong Garuda vs Phoenix",
    homeTeam: withBalancedTactic(garudaFC),
    awayTeam: withBalancedTactic(phoenixUnited),
  },
  {
    name: "Weak Phoenix vs Garuda",
    homeTeam: withBalancedTactic(phoenixUnited),
    awayTeam: withBalancedTactic(garudaFC),
  },
];

const results = scenarios.map(runScenario);

console.table(results.map((result) => result.summary));

console.table(
  results.flatMap((result) =>
    [...result.scoreDistribution.entries()]
      .sort(([, leftCount], [, rightCount]) => rightCount - leftCount)
      .slice(0, 5)
      .map(([score, matches]) => ({
        scenario: result.scenario,
        score,
        matches,
        rate: percentage(rate(matches, MATCH_COUNT)),
      })),
  ),
);
