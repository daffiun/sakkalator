import type { Player, PlayerPosition } from "../domain/Player";
import type { Team } from "../domain/Team";

const slots: Record<PlayerPosition, Array<[number, number]>> = {
  GK: [[50, 92]], RB: [[82, 77]], CB: [[38, 80], [62, 80]], LB: [[18, 77]],
  CDM: [[50, 65]], CM: [[36, 53], [64, 53]], CAM: [[50, 42]], LM: [[23, 48]],
  RM: [[77, 48]], LW: [[25, 27]], RW: [[75, 27]], CF: [[50, 17]], ST: [[50, 17]],
};

function Players({ team, home }: { team: Team; home: boolean }) {
  const counts = new Map<PlayerPosition, number>();
  return team.players.map((player: Player) => {
    const index = counts.get(player.position) ?? 0;
    counts.set(player.position, index + 1);
    const [x, y] = slots[player.position][index % slots[player.position].length];
    const point = home ? [x, y] : [100 - x, 100 - y];
    return <div className={`pitch-player ${home ? "home-player" : "away-player"}`} key={player.id} style={{ left: `${point[0]}%`, top: `${point[1]}%` }}><span>{player.position}</span><strong>{player.name}</strong></div>;
  });
}

export function PitchLineup({ homeTeam, awayTeam }: { homeTeam: Team; awayTeam: Team }) {
  return <section className="pitch-wrap"><div className="pitch-heading"><span>{awayTeam.name}</span><small>LIVE FORMATION</small><span>{homeTeam.name}</span></div><div className="pitch"><i className="halfway" /><i className="circle" /><Players team={awayTeam} home={false} /><Players team={homeTeam} home /></div></section>;
}
