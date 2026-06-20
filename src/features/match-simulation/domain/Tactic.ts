export type Mentality = "attacking" | "balanced" | "defensive";
export type Pressing = "high" | "medium" | "low";
export type Tempo = "fast" | "normal" | "slow";
export type PassingStyle = "short" | "mixed" | "direct";

export interface Tactic {
  mentality: Mentality;
  pressing: Pressing;
  tempo: Tempo;
  passingStyle: PassingStyle;
}
