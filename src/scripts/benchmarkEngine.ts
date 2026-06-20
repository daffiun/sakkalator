import {
  garudaFC,
  phoenixUnited,
} from "../features/match-simulation/data/teams";
import { simulateMatch } from "../features/match-simulation/engine/simulateMatch";

interface BenchmarkResult {
  label: string;
  matches: number;
  elapsedMs: number;
  matchesPerSecond: number;
  homeWins: number;
  draws: number;
  awayWins: number;
  averageGoals: number;
  averageHomeShots: number;
  averageAwayShots: number;
  averageHomeXg: number;
  averageAwayXg: number;
  scoreDistribution: Map<string, number>;
}

function round(value: number): number {
  return Number(value.toFixed(3));
}

function runBenchmark(label: string, matches: number): BenchmarkResult {
  let homeWins = 0;
  let draws = 0;
  let awayWins = 0;
  let goals = 0;
  let homeShots = 0;
  let awayShots = 0;
  let homeXg = 0;
  let awayXg = 0;
  const scoreDistribution = new Map<string, number>();
  const startedAt = performance.now();

  for (let seed = 1; seed <= matches; seed += 1) {
    const result = simulateMatch(garudaFC, phoenixUnited, seed);
    const score = `${result.homeScore}-${result.awayScore}`;

    goals += result.homeScore + result.awayScore;
    homeShots += result.homeStats.shots;
    awayShots += result.awayStats.shots;
    homeXg += result.homeStats.xg;
    awayXg += result.awayStats.xg;
    scoreDistribution.set(score, (scoreDistribution.get(score) ?? 0) + 1);

    if (result.homeScore > result.awayScore) {
      homeWins += 1;
    } else if (result.homeScore < result.awayScore) {
      awayWins += 1;
    } else {
      draws += 1;
    }
  }

  const elapsedMs = performance.now() - startedAt;

  return {
    label,
    matches,
    elapsedMs: round(elapsedMs),
    matchesPerSecond: round((matches / elapsedMs) * 1_000),
    homeWins,
    draws,
    awayWins,
    averageGoals: round(goals / matches),
    averageHomeShots: round(homeShots / matches),
    averageAwayShots: round(awayShots / matches),
    averageHomeXg: round(homeXg / matches),
    averageAwayXg: round(awayXg / matches),
    scoreDistribution,
  };
}

const benchmarks = [
  runBenchmark("100-match matchweek", 100),
  runBenchmark("1,000 matches", 1_000),
  runBenchmark("10,000 matches", 10_000),
];

console.table(
  benchmarks.map((benchmark) => ({
    label: benchmark.label,
    matches: benchmark.matches,
    elapsedMs: benchmark.elapsedMs,
    matchesPerSecond: benchmark.matchesPerSecond,
    homeWins: benchmark.homeWins,
    draws: benchmark.draws,
    awayWins: benchmark.awayWins,
    averageGoals: benchmark.averageGoals,
    averageHomeShots: benchmark.averageHomeShots,
    averageAwayShots: benchmark.averageAwayShots,
    averageHomeXg: benchmark.averageHomeXg,
    averageAwayXg: benchmark.averageAwayXg,
  })),
);

const longestBenchmark = benchmarks.at(-1);

if (longestBenchmark) {
  console.table(
    [...longestBenchmark.scoreDistribution.entries()]
      .sort(([, left], [, right]) => right - left)
      .slice(0, 5)
      .map(([score, matches]) => ({
        score,
        matches,
        rate: `${((matches / longestBenchmark.matches) * 100).toFixed(2)}%`,
      })),
  );
}
