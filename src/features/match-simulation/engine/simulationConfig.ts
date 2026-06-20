import type {
  Mentality,
  PassingStyle,
  Pressing,
  Tempo,
} from "../domain/Tactic";

export const SIMULATION_CONFIG = {
  possession: {
    baseChance: 0.5,
    homeAdvantage: 0.03,
    midfieldStrengthScale: 0.004,
    energyDifferenceScale: 0.001,
    minimumChance: 0.3,
    maximumChance: 0.7,
    passingRetention: {
      short: 0.015,
      mixed: 0,
      direct: -0.015,
    } satisfies Record<PassingStyle, number>,
    pressingRecovery: {
      high: 0.01,
      medium: 0,
      low: -0.01,
    } satisfies Record<Pressing, number>,
  },
  attack: {
    baseChance: 0.34,
    strengthDifferenceScale: 0.0035,
    energyScale: 0.001,
    energyBaseline: 70,
    minimumChance: 0.2,
    maximumChance: 0.52,
    mentalityFrequency: {
      attacking: 0.045,
      balanced: 0,
      defensive: -0.035,
    } satisfies Record<Mentality, number>,
    tempoFrequency: {
      fast: 0.025,
      normal: 0,
      slow: -0.02,
    } satisfies Record<Tempo, number>,
    passingTransition: {
      short: 0,
      mixed: 0,
      direct: 0.015,
    } satisfies Record<PassingStyle, number>,
    pressingEscape: {
      high: 0.016,
      medium: 0.006,
      low: 0,
    } satisfies Record<Pressing, number>,
    defensiveStability: {
      high: 0,
      medium: 0.005,
      low: 0.012,
    } satisfies Record<Pressing, number>,
  },
  shotCreation: {
    baseChance: 0.54,
    strengthDifferenceScale: 0.0025,
    minimumChance: 0.25,
    maximumChance: 0.62,
    tempoEfficiency: {
      fast: -0.015,
      normal: 0,
      slow: 0.01,
    } satisfies Record<Tempo, number>,
  },
  discipline: {
    foulChance: {
      high: 0.11,
      medium: 0.09,
      low: 0.07,
    } satisfies Record<Pressing, number>,
    yellowCardChance: {
      high: 0.15,
      medium: 0.12,
      low: 0.12,
    } satisfies Record<Pressing, number>,
    continuation: {
      stoppage: 0.45,
      advantage: 0.35,
      freeKick: 0.2,
    },
  },
  fatigue: {
    baseLoss: 0.18,
    minimumLoss: 0.08,
    staminaResistanceScale: 0.18,
    pressingCost: {
      high: 0.26,
      medium: 0.15,
      low: 0.07,
    } satisfies Record<Pressing, number>,
    tempoCost: {
      fast: 0.14,
      normal: 0.08,
      slow: 0.03,
    } satisfies Record<Tempo, number>,
  },
  chanceQuality: {
    lowThreshold: 0.43,
    mediumThreshold: 0.8,
    highThreshold: 0.95,
    lowRange: [0.03, 0.08],
    mediumRange: [0.08, 0.19],
    highRange: [0.18, 0.36],
    clearRange: [0.36, 0.65],
  },
  shooterQuality: {
    base: 0.7,
    shootingScale: 220,
    composureScale: 450,
  },
  defensivePressure: {
    strengthDifferenceScale: 200,
    minimumModifier: 0.75,
    maximumModifier: 1.25,
  },
  goalkeeperQuality: {
    baseModifier: 1.08,
    ratingScale: 500,
    minimumModifier: 0.85,
    maximumModifier: 1.02,
  },
  xg: {
    minimum: 0.01,
    maximum: 0.75,
  },
  onTarget: {
    baseChance: 0.22,
    shootingScale: 0.003,
    composureScale: 0.0015,
    minimumChance: 0.3,
    maximumChance: 0.72,
  },
  goalGivenOnTarget: {
    minimumChance: 0.01,
    maximumChance: 0.85,
  },
} as const;
