import { useMemo, useState } from "react";
import { garudaFC, phoenixUnited } from "./features/match-simulation/data/teams";
import type { Tactic } from "./features/match-simulation/domain/Tactic";
import type { Team } from "./features/match-simulation/domain/Team";
import { PitchLineup } from "./features/match-simulation/ui/PitchLineup";
import { useMatchController } from "./features/match-simulation/ui/useMatchController";
import "./App.css";

const TEAMS = [garudaFC, phoenixUnited];

function createSeed(): number {
  return window.crypto.getRandomValues(new Uint32Array(1))[0];
}

function App() {
  const controller = useMatchController();
  const [homeId, setHomeId] = useState(garudaFC.id);
  const [awayId, setAwayId] = useState(phoenixUnited.id);
  const [homeTactic, setHomeTactic] = useState<Tactic>(garudaFC.tactic);
  const [awayTactic, setAwayTactic] = useState<Tactic>(phoenixUnited.tactic);
  const [seed, setSeed] = useState("12345");
  const [error, setError] = useState("");

  const homeTeam = useMemo(() => TEAMS.find((team) => team.id === homeId), [homeId]);
  const awayTeam = useMemo(() => TEAMS.find((team) => team.id === awayId), [awayId]);
  const state = controller.state;

  function buildTeam(team: Team, tactic: Tactic): Team {
    return { ...team, tactic: { ...tactic } };
  }

  function startMatch() {
    const numericSeed = Number(seed);

    if (!homeTeam || !awayTeam || homeTeam.id === awayTeam.id) {
      setError("Pilih dua tim yang berbeda.");
      return;
    }

    if (!Number.isSafeInteger(numericSeed) || numericSeed < 0) {
      setError("Seed harus berupa bilangan bulat positif.");
      return;
    }

    setError("");
    controller.startMatch(
      buildTeam(homeTeam, homeTactic),
      buildTeam(awayTeam, awayTactic),
      numericSeed,
    );
  }

  if (!state) {
    return <main className="app-shell"><section className="panel setup"><p className="eyebrow">SAKKALATOR</p><h1>Single Match</h1><p>Pilih tim, atur taktik, lalu mainkan pertandingan deterministik.</p><div className="setup-grid"><TeamSetup label="Home" teamId={homeId} tactic={homeTactic} onTeamChange={setHomeId} onTacticChange={setHomeTactic} /><TeamSetup label="Away" teamId={awayId} tactic={awayTactic} onTeamChange={setAwayId} onTacticChange={setAwayTactic} /></div><label>Seed<input value={seed} onChange={(event) => setSeed(event.target.value)} inputMode="numeric" /></label><button type="button" className="secondary" onClick={() => setSeed(String(createSeed()))}>Seed baru</button>{error && <p className="error">{error}</p>}<button type="button" className="primary" onClick={startMatch}>Start Match</button></section></main>;
  }

  const totalPossession = state.homeStats.possessionTicks + state.awayStats.possessionTicks;
  const homePossession = totalPossession ? (state.homeStats.possessionTicks / totalPossession) * 100 : 0;
  const awayPossession = 100 - homePossession;
  const importantEvents = state.events.filter((event) => ["goal", "save", "yellow_card", "advantage", "free_kick"].includes(event.type)).slice(-12).reverse();

  return <main className="app-shell"><section className="panel match"><p className="eyebrow">{controller.status.toUpperCase()} · {state.minute}'</p><div className="scoreboard"><strong>{state.homeTeam.name}</strong><b>{state.homeScore} — {state.awayScore}</b><strong>{state.awayTeam.name}</strong></div><PitchLineup homeTeam={state.homeTeam} awayTeam={state.awayTeam} /><div className="controls">{controller.status === "running" ? <button type="button" onClick={controller.pauseMatch}>Pause</button> : controller.status === "paused" ? <button type="button" onClick={controller.resumeMatch}>Resume</button> : null}<label>Speed<select value={controller.speed} onChange={(event) => controller.setSpeed(event.target.value as "slow" | "normal" | "fast")}><option value="slow">Slow</option><option value="normal">Normal</option><option value="fast">Fast</option></select></label>{controller.status !== "finished" && <button type="button" onClick={controller.skipToResult}>Skip result</button>}</div><div className="stats"><Stat label="Possession" home={`${homePossession.toFixed(0)}%`} away={`${awayPossession.toFixed(0)}%`} /><Stat label="Attacks" home={state.events.filter((event) => event.type === "attack" && event.teamId === state.homeTeam.id).length} away={state.events.filter((event) => event.type === "attack" && event.teamId === state.awayTeam.id).length} /><Stat label="Shots" home={state.homeStats.shots} away={state.awayStats.shots} /><Stat label="On target" home={state.homeStats.shotsOnTarget} away={state.awayStats.shotsOnTarget} /><Stat label="xG" home={state.homeStats.xg.toFixed(2)} away={state.awayStats.xg.toFixed(2)} /><Stat label="Fouls / cards" home={`${state.homeStats.fouls} / ${state.homeStats.yellowCards}`} away={`${state.awayStats.fouls} / ${state.awayStats.yellowCards}`} /></div><section className="timeline"><h2>Commentary</h2>{importantEvents.length ? importantEvents.map((event, index) => <p key={`${event.minute}-${event.type}-${index}`}>{event.minute}' {event.description}</p>) : <p>Belum ada event penting.</p>}</section>{controller.status === "finished" && <section className="result"><h2>Full Time</h2><p>Seed {seed}</p><button type="button" className="primary" onClick={startMatch}>Rematch</button><button type="button" onClick={() => { setSeed(String(createSeed())); controller.resetMatch(); }}>New seed</button><button type="button" onClick={controller.resetMatch}>Back to setup</button></section>}</section></main>;
}

function TeamSetup({ label, teamId, tactic, onTeamChange, onTacticChange }: { label: string; teamId: string; tactic: Tactic; onTeamChange: (value: string) => void; onTacticChange: (value: Tactic) => void }) {
  function update<Key extends keyof Tactic>(key: Key, value: Tactic[Key]) { onTacticChange({ ...tactic, [key]: value }); }
  return <fieldset><legend>{label}</legend><label>Team<select value={teamId} onChange={(event) => onTeamChange(event.target.value)}>{TEAMS.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}</select></label><label>Mentality<select value={tactic.mentality} onChange={(event) => update("mentality", event.target.value as Tactic["mentality"])}><option value="attacking">Attacking</option><option value="balanced">Balanced</option><option value="defensive">Defensive</option></select></label><label>Pressing<select value={tactic.pressing} onChange={(event) => update("pressing", event.target.value as Tactic["pressing"])}><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></label><label>Tempo<select value={tactic.tempo} onChange={(event) => update("tempo", event.target.value as Tactic["tempo"])}><option value="fast">Fast</option><option value="normal">Normal</option><option value="slow">Slow</option></select></label><label>Passing<select value={tactic.passingStyle} onChange={(event) => update("passingStyle", event.target.value as Tactic["passingStyle"])}><option value="short">Short</option><option value="mixed">Mixed</option><option value="direct">Direct</option></select></label></fieldset>;
}

function Stat({ label, home, away }: { label: string; home: string | number; away: string | number }) { return <div><span>{home}</span><small>{label}</small><span>{away}</span></div>; }

export default App;
