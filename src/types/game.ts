export type AttackType = 'neighbor' | 'distant' | 'claim' | 'fortify';
export type BattleOutcome = 'victory' | 'defeat';

export const BLUEPRINT_LIMITS = {
  DISPLAY_NAME_MIN: 2,
  DISPLAY_NAME_MAX: 32,
  UID_MAX: 128,
  HEX_COLOR_PATTERN: /^#[0-9A-Fa-f]{6}$/,
  COUNTRY_ID_PATTERN: /^[A-Z]{3}$/,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  MIN_DEFENSE_LEVEL: 1,
  MAX_DEFENSE_LEVEL: 3,
} as const;

export interface PlayerProfile {
  uid: string;
  displayName: string;
  color: string;
  capitalId: string;
  territoryCount: number;
  level: number;
  xp: number;
  wins: number;
  losses: number;
  streak: number;
  createdAt?: number | null;
  updatedAt?: number | null;
}

export interface TerritoryDoc {
  countryId: string;
  ownerId: string;
  ownerName: string;
  ownerColor: string;
  defenseLevel: number;
  conqueredCount: number;
  isCapital: boolean;
  createdAt?: number | null;
  updatedAt?: number | null;
}

export interface BattleDoc {
  id: string;
  attackerId: string;
  attackerName: string;
  attackerColor: string;
  defenderId: string;
  defenderName: string;
  countryId: string;
  attackType: AttackType;
  outcome: BattleOutcome;
  questionsCorrect: number;
  questionsTotal: number;
  createdAt?: number | null;
}

export interface ActiveBattleSession {
  countryId: string;
  attackType: AttackType;
  defenderId: string;
  defenderName: string;
  defenderColor?: string;
  defenseLevel: number;
  existingTerritory: TerritoryDoc | null;
}
