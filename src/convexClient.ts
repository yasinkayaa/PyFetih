import { ConvexReactClient } from 'convex/react';
import { makeFunctionReference } from 'convex/server';
import type {
  AttackType,
  BattleDoc,
  BattleOutcome,
  PlayerProfile,
  TerritoryDoc,
} from './types/game';

const convexUrl = (import.meta.env.VITE_CONVEX_URL as string | undefined)?.trim() ?? '';

function isValidConvexUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      (parsed.protocol === 'https:' || parsed.protocol === 'http:') &&
      !url.includes('YOUR-DEPLOYMENT-NAME')
    );
  } catch {
    return false;
  }
}

export const isConvexConfigured: boolean = isValidConvexUrl(convexUrl);

export const convexClient: ConvexReactClient | null = isConvexConfigured
  ? new ConvexReactClient(convexUrl)
  : null;

export interface AuthSessionResult {
  sessionToken: string;
  uid: string;
  defaultName: string;
}

export interface WorldSnapshot {
  players: PlayerProfile[];
  territories: Record<string, TerritoryDoc>;
  battles: BattleDoc[];
}

export const convexApi = {
  auth: {
    signUp: makeFunctionReference<
      'mutation',
      { email: string; password: string },
      AuthSessionResult
    >('auth:signUp'),
    signIn: makeFunctionReference<
      'mutation',
      { email: string; password: string },
      AuthSessionResult
    >('auth:signIn'),
    signOut: makeFunctionReference<'mutation', { sessionToken: string }, void>('auth:signOut'),
    me: makeFunctionReference<
      'query',
      { sessionToken: string },
      { uid: string; defaultName: string } | null
    >('auth:me'),
  },
  game: {
    getWorldSnapshot: makeFunctionReference<
      'query',
      { sessionToken: string },
      WorldSnapshot
    >('game:getWorldSnapshot'),
    registerCommander: makeFunctionReference<
      'mutation',
      {
        sessionToken: string;
        displayName: string;
        color: string;
        startingCountryId: string;
      },
      void
    >('game:registerCommander'),
    resolveBattle: makeFunctionReference<
      'mutation',
      {
        sessionToken: string;
        countryId: string;
        attackType: AttackType;
        outcome: BattleOutcome;
        questionsCorrect: number;
        questionsTotal: number;
      },
      void
    >('game:resolveBattle'),
    updateCommanderProfile: makeFunctionReference<
      'mutation',
      {
        sessionToken: string;
        displayName: string;
        color: string;
      },
      void
    >('game:updateCommanderProfile'),
  },
} as const;
