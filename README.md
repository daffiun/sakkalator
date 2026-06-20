# Sakkalator

Sakkalator is a TypeScript football-match simulation project. It models two teams, applies their player attributes and tactics over 90 simulated minutes, and returns a match result, statistics, and an event timeline.

The repository also includes a Vite + React application shell, ready to become the simulation's user interface.

## Project scope

The current scope is a deterministic, single-match simulator. Given the same home team, away team, and random seed, it produces the same result every time.

The simulation currently covers:

- Team and player data, including positions and core ratings.
- Tactical choices: mentality, pressing, tempo, and passing style.
- Possession, attacks, shots, saves, goals, fouls, yellow cards, and player fatigue.
- Match statistics: score, possession, shots, shots on target, expected goals, fouls, and yellow cards.
- A seedable pseudo-random generator for repeatable simulations and tests.
- Command-line scripts for one match, calibrated batch reports, and engine benchmarks.

Out of scope for now are a complete gameplay UI, leagues and standings, persistence, transfers, substitutions, injuries, offside rules, and live external football data.

## Source layout

```text
src/
  features/match-simulation/
    domain/       Core entities and simulation types
    engine/       Match progression, helpers, configuration, and outcome logic
    data/         Example teams
    tests/        Simulation tests
  scripts/        Command-line simulation runners
  App.tsx         React application shell
  main.tsx        Browser entry point
```

## Models

The simulator uses a small set of domain models:

- `Player` represents one footballer, including position and ratings for passing, shooting, dribbling, defending, pace, stamina, composure, and goalkeeping.
- `Team` groups a team's identity, players, and selected `Tactic`.
- `Tactic` defines mentality (`attacking`, `balanced`, or `defensive`), pressing level, tempo, and passing style.
- `MatchState` is the evolving match snapshot: minute, teams, score, statistics, player-energy maps, events, and completion status.
- `MatchEvent` records a notable action such as an attack, shot, save, goal, foul, or yellow card.

## How the engine works

`simulateMatch(homeTeam, awayTeam, seed)` creates a fresh `MatchState` and seeded random generator, then advances the match one minute at a time until minute 90.

The public engine API is deliberately small:

```ts
simulateMatch(homeTeam, awayTeam, seed)
```

All balancing values live in `engine/simulationConfig.ts`. Shared helpers in `engine/simulationHelpers.ts` select state for a side, calculate average player energy, count events, and apply safe numeric clamps.

For every minute, the engine:

1. Calculates possession from midfield strength, passing style, pressing, home advantage, and current player energy.
2. Resolves a defending foul as a stoppage, advantage, or simple free-kick continuation; a foul can also create a yellow card.
3. Calculates open-play attack frequency from team strength, tactics, defensive stability, and energy.
4. Resolves a potential shot through chance quality, shooter quality, defensive pressure, goalkeeper quality, on-target probability, and finally a goal roll. xG is calculated before the outcome and is recorded for the shot.
5. Applies fatigue to both teams, making stamina and high-intensity tactics matter later in the match.

The random generator is seeded, so identical teams and a matching seed always produce the same events and final result. That makes results reproducible and straightforward to test.

## Engine targets

The current calibrated engine targets approximately:

- 2.2–3.0 total goals per match.
- 8–14 shots per team.
- 3–6 shots on target per team.
- Plausible xG-to-goal ratios, clean sheets, scoreless draws, narrow wins, and upsets.

The 10,000-match calibration scenarios currently produce about 2.6–2.8 goals per match, 8.1–10.0 shots per team, and 4.2–5.5 shots on target per team.

## Commands

Install dependencies with `npm install`, then use:

```bash
npm run dev              # Start the Vite development server
npm run build            # Type-check and build the web app
npm run lint             # Run ESLint
npm run test             # Run simulation tests
npm run simulate         # Simulate one example match
npm run simulate:batch   # Run 10,000-match calibration scenarios
npm run benchmark        # Benchmark 100, 1,000, and 10,000 direct engine simulations
```

## Next sensible steps

1. Connect the React shell to the simulator and display the result and event timeline.
2. Add team-selection and tactic controls.
3. Expand rules only when the product needs them, keeping the engine deterministic and covered by tests.
