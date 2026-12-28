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
  isAdmin: boolean;
}

export interface WorldSnapshot {
  players: PlayerProfile[];
  territories: Record<string, TerritoryDoc>;
  battles: BattleDoc[];
  isAdmin: boolean;
}

export interface AdminUserSummary {
  uid: string;
  email: string;
  nickname: string;
  memberNames: string;
  isAdmin: boolean;
  createdAt: number;
  hasCommander: boolean;
  displayName: string | null;
  color: string | null;
  territoryCount: number;
  level: number;
  wins: number;
  losses: number;
}

export interface AdminOverview {
  users: AdminUserSummary[];
  stats: {
    totalUsers: number;
    totalCommanders: number;
    totalTerritories: number;
    totalBattles: number;
  };
}

export const convexApi = {
  auth: {
    signUp: makeFunctionReference<
      'mutation',
      { memberNames: string; nickname: string; password: string },
      AuthSessionResult
    >('auth:signUp'),
    signIn: makeFunctionReference<
      'mutation',
      { identifier: string; password: string },
      AuthSessionResult
    >('auth:signIn'),
    signOut: makeFunctionReference<'mutation', { sessionToken: string }, void>('auth:signOut'),
    me: makeFunctionReference<
      'query',
      { sessionToken: string },
      { uid: string; defaultName: string; isAdmin: boolean } | null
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
  admin: {
    getOverview: makeFunctionReference<
      'query',
      { sessionToken: string },
      AdminOverview
    >('admin:getOverview'),
    deleteUser: makeFunctionReference<
      'mutation',
      { sessionToken: string; targetUid: string },
      { deletedLabel: string; freedTerritories: number }
    >('admin:deleteUser'),
    resetWorld: makeFunctionReference<
      'mutation',
      { sessionToken: string; deleteNonAdminUsers: boolean },
      {
        clearedTerritories: number;
        clearedBattles: number;
        clearedPlayers: number;
        deletedUsers: number;
      }
    >('admin:resetWorld'),
  },
} as const;
