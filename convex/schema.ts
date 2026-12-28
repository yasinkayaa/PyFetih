import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  // Private authentication records (never returned to clients)
  users: defineTable({
    email: v.optional(v.string()),
    username: v.optional(v.string()),
    nickname: v.optional(v.string()),
    memberNames: v.optional(v.string()),
    passwordHash: v.string(),
    passwordSalt: v.string(),
    createdAt: v.number(),
  })
    .index('by_email', ['email'])
    .index('by_username', ['username']),

  // Server-verified opaque session hashes
  sessions: defineTable({
    tokenHash: v.string(),
    userId: v.id('users'),
    expiresAt: v.number(),
    createdAt: v.number(),
  })
    .index('by_token_hash', ['tokenHash'])
    .index('by_user', ['userId']),

  // Public commander profiles (zero PII)
  players: defineTable({
    uid: v.string(),
    displayName: v.string(),
    color: v.string(),
    capitalId: v.string(),
    territoryCount: v.number(),
    level: v.number(),
    xp: v.number(),
    wins: v.number(),
    losses: v.number(),
    streak: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index('by_uid', ['uid']),

  // 50 playable world map territories
  territories: defineTable({
    countryId: v.string(),
    ownerId: v.string(),
    ownerName: v.string(),
    ownerColor: v.string(),
    defenseLevel: v.number(),
    conqueredCount: v.number(),
    isCapital: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index('by_country', ['countryId'])
    .index('by_owner', ['ownerId']),

  // Immutable global conquest and fortification log
  battles: defineTable({
    attackerId: v.string(),
    attackerName: v.string(),
    attackerColor: v.string(),
    defenderId: v.string(),
    defenderName: v.string(),
    countryId: v.string(),
    attackType: v.union(
      v.literal('neighbor'),
      v.literal('distant'),
      v.literal('claim'),
      v.literal('fortify')
    ),
    outcome: v.union(v.literal('victory'), v.literal('defeat')),
    questionsCorrect: v.number(),
    questionsTotal: v.number(),
    createdAt: v.number(),
  }).index('by_created_at', ['createdAt']),
});
