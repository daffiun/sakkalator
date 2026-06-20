import {
  garudaFC,
  phoenixUnited,
} from "../features/match-simulation/data/teams";
import { simulateMatch } from "../features/match-simulation/engine/simulateMatch";

const result = simulateMatch(
  garudaFC,
  phoenixUnited,
  12345,
);

const totalPossessionTicks =
  result.homeStats.possessionTicks +
  result.awayStats.possessionTicks;

const homePossession =
  (result.homeStats.possessionTicks /
    totalPossessionTicks) *
  100;

const awayPossession =
  (result.awayStats.possessionTicks /
    totalPossessionTicks) *
  100;

console.log("");
console.log(
  `${result.homeTeam.name} ${result.homeScore}-${result.awayScore} ${result.awayTeam.name}`,
);

console.table({
  homePossession: `${homePossession.toFixed(1)}%`,
  awayPossession: `${awayPossession.toFixed(1)}%`,

  homeShots: result.homeStats.shots,
  awayShots: result.awayStats.shots,

  homeShotsOnTarget:
    result.homeStats.shotsOnTarget,

  awayShotsOnTarget:
    result.awayStats.shotsOnTarget,

  homeXg: result.homeStats.xg.toFixed(2),
  awayXg: result.awayStats.xg.toFixed(2),

  homeFouls: result.homeStats.fouls,
  awayFouls: result.awayStats.fouls,

  homeYellowCards:
    result.homeStats.yellowCards,

  awayYellowCards:
    result.awayStats.yellowCards,
});

console.log("\nEvent penting:");

for (const event of result.events) {
  if (
    [
      "goal",
      "save",
      "yellow_card",
      "shot_on_target",
    ].includes(event.type)
  ) {
    console.log(
      `${event.minute}' ${event.description}`,
    );
  }
}
