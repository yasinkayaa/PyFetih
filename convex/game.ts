import { mutationGeneric, queryGeneric } from 'convex/server';
import { v } from 'convex/values';
import {
  assertValidCountryId,
  requireAuthenticatedUser,
  sanitizeColor,
  sanitizeDisplayName,
} from './lib/security';

export const getWorldSnapshot = queryGeneric({
  args: {
    sessionToken: v.string(),
  },
  handler: async (ctx, args) => {
    const auth = await requireAuthenticatedUser(ctx.db, args.sessionToken);

    const [playersRaw, territoriesRaw, battlesRaw] = await Promise.all([
      ctx.db.query('players').take(250),
      ctx.db.query('territories').take(250),
      ctx.db.query('battles').withIndex('by_created_at').order('desc').take(50),
    ]);

    const players = playersRaw.map((p) => ({
      uid: String(p.uid),
      displayName: String(p.displayName),
      color: String(p.color),
      capitalId: String(p.capitalId),
      territoryCount: Number(p.territoryCount),
      level: Number(p.level),
      xp: Number(p.xp),
      wins: Number(p.wins),
      losses: Number(p.losses),
      streak: Number(p.streak),
      createdAt: Number(p.createdAt),
      updatedAt: Number(p.updatedAt),
    }));

    const territories: Record<
      string,
      {
        countryId: string;
        ownerId: string;
        ownerName: string;
        ownerColor: string;
        defenseLevel: number;
        conqueredCount: number;
        isCapital: boolean;
        createdAt: number;
        updatedAt: number;
      }
    > = {};

    for (const t of territoriesRaw) {
      const countryId = String(t.countryId);
      territories[countryId] = {
        countryId,
        ownerId: String(t.ownerId),
        ownerName: String(t.ownerName),
        ownerColor: String(t.ownerColor),
        defenseLevel: Number(t.defenseLevel),
        conqueredCount: Number(t.conqueredCount),
        isCapital: Boolean(t.isCapital),
        createdAt: Number(t.createdAt),
        updatedAt: Number(t.updatedAt),
      };
    }

    const battles = battlesRaw.map((b) => ({
      id: String(b._id),
      attackerId: String(b.attackerId),
      attackerName: String(b.attackerName),
      attackerColor: String(b.attackerColor),
      defenderId: String(b.defenderId),
      defenderName: String(b.defenderName),
      countryId: String(b.countryId),
      attackType: b.attackType as 'neighbor' | 'distant' | 'claim' | 'fortify',
      outcome: b.outcome as 'victory' | 'defeat',
      questionsCorrect: Number(b.questionsCorrect),
      questionsTotal: Number(b.questionsTotal),
      createdAt: Number(b.createdAt),
    }));

    return { players, territories, battles, isAdmin: auth.isAdmin };
  },
});

export const registerCommander = mutationGeneric({
  args: {
    sessionToken: v.string(),
    displayName: v.string(),
    color: v.string(),
    startingCountryId: v.string(),
  },
  handler: async (ctx, args) => {
    const { uid } = await requireAuthenticatedUser(ctx.db, args.sessionToken);
    const displayName = sanitizeDisplayName(args.displayName);
    const color = sanitizeColor(args.color);
    const countryId = assertValidCountryId(args.startingCountryId);

    const existingPlayer = await ctx.db
      .query('players')
      .withIndex('by_uid', (q) => q.eq('uid', uid))
      .unique();

    if (existingPlayer) return;

    const allPlayers = await ctx.db.query('players').collect();
    const colorTakenBy = allPlayers.find(
      (p) => String(p.uid) !== uid && String(p.color).trim().toUpperCase() === color
    );
    if (colorTakenBy) {
      throw new Error(
        `Bu renk zaten "${String(colorTakenBy.displayName)}" tarafından seçildi. Lütfen müsait bir renk seç.`
      );
    }

    const existingTerritory = await ctx.db
      .query('territories')
      .withIndex('by_country', (q) => q.eq('countryId', countryId))
      .unique();

    const now = Date.now();
    await ctx.db.insert('players', {
      uid,
      displayName,
      color,
      capitalId: countryId,
      territoryCount: existingTerritory ? 0 : 1,
      level: 1,
      xp: 0,
      wins: 0,
      losses: 0,
      streak: 0,
      createdAt: now,
      updatedAt: now,
    });

    if (!existingTerritory) {
      await ctx.db.insert('territories', {
        countryId,
        ownerId: uid,
        ownerName: displayName,
        ownerColor: color,
        defenseLevel: 2,
        conqueredCount: 1,
        isCapital: true,
        createdAt: now,
        updatedAt: now,
      });

      await ctx.db.insert('battles', {
        attackerId: uid,
        attackerName: displayName,
        attackerColor: color,
        defenderId: 'neutral',
        defenderName: 'Tarafsız Bölge',
        countryId,
        attackType: 'claim',
        outcome: 'victory',
        questionsCorrect: 1,
        questionsTotal: 1,
        createdAt: now,
      });
    }
  },
});

export const resolveBattle = mutationGeneric({
  args: {
    sessionToken: v.string(),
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
  },
  handler: async (ctx, args) => {
    const { uid } = await requireAuthenticatedUser(ctx.db, args.sessionToken);
    const countryId = assertValidCountryId(args.countryId);

    const total = Math.max(1, Math.min(10, Math.floor(args.questionsTotal)));
    const correct = Math.max(0, Math.min(total, Math.floor(args.questionsCorrect)));

    const player = await ctx.db
      .query('players')
      .withIndex('by_uid', (q) => q.eq('uid', uid))
      .unique();

    if (!player) {
      throw new Error('Komutan profili bulunamadı.');
    }

    const territory = await ctx.db
      .query('territories')
      .withIndex('by_country', (q) => q.eq('countryId', countryId))
      .unique();

    const now = Date.now();
    const defenderId = territory ? String(territory.ownerId) : 'neutral';
    const defenderName = territory ? String(territory.ownerName) : 'Tarafsız Bölge';
    const prevOwnerId = territory ? String(territory.ownerId) : null;

    const myTerritoriesBefore = await ctx.db
      .query('territories')
      .withIndex('by_owner', (q) => q.eq('ownerId', uid))
      .collect();

    let nextCapitalId = String(player.capitalId);
    let xpGain = correct * 15;

    if (args.outcome === 'victory') {
      if (args.attackType === 'claim' && !territory) {
        const makeCapital = myTerritoriesBefore.length === 0;
        if (makeCapital) nextCapitalId = countryId;

        await ctx.db.insert('territories', {
          countryId,
          ownerId: uid,
          ownerName: String(player.displayName),
          ownerColor: String(player.color),
          defenseLevel: makeCapital ? 2 : 1,
          conqueredCount: 1,
          isCapital: makeCapital,
          createdAt: now,
          updatedAt: now,
        });
        xpGain += 50;
      } else if (
        (args.attackType === 'neighbor' || args.attackType === 'distant') &&
        territory &&
        String(territory.ownerId) !== uid
      ) {
        const makeCapital = myTerritoriesBefore.length === 0;
        if (makeCapital) nextCapitalId = countryId;

        await ctx.db.patch(territory._id, {
          ownerId: uid,
          ownerName: String(player.displayName),
          ownerColor: String(player.color),
          defenseLevel: makeCapital ? 2 : 1,
          conqueredCount: Number(territory.conqueredCount) + 1,
          isCapital: makeCapital,
          updatedAt: now,
        });
        xpGain += args.attackType === 'distant' ? 140 : 90;
      } else if (
        args.attackType === 'fortify' &&
        territory &&
        String(territory.ownerId) === uid
      ) {
        const nextDefense = Math.min(3, Number(territory.defenseLevel) + 1);
        await ctx.db.patch(territory._id, {
          defenseLevel: nextDefense,
          ownerName: String(player.displayName),
          ownerColor: String(player.color),
          updatedAt: now,
        });
        xpGain += 45;
      }

      const myTerritoriesAfter = await ctx.db
        .query('territories')
        .withIndex('by_owner', (q) => q.eq('ownerId', uid))
        .collect();

      const nextCount = myTerritoriesAfter.length;
      await ctx.db.patch(player._id, {
        capitalId: nextCapitalId,
        territoryCount: nextCount,
        level: Math.max(1, nextCount),
        xp: Number(player.xp) + xpGain,
        wins: Number(player.wins) + 1,
        streak: Number(player.streak) + 1,
        updatedAt: now,
      });

      // Also keep defeated defender's territoryCount & level in sync on server
      if (prevOwnerId && prevOwnerId !== uid) {
        const prevOwnerPlayer = await ctx.db
          .query('players')
          .withIndex('by_uid', (q) => q.eq('uid', prevOwnerId))
          .unique();

        if (prevOwnerPlayer) {
          const prevOwnerTerritories = await ctx.db
            .query('territories')
            .withIndex('by_owner', (q) => q.eq('ownerId', prevOwnerId))
            .collect();
          const prevCount = prevOwnerTerritories.length;
          await ctx.db.patch(prevOwnerPlayer._id, {
            territoryCount: prevCount,
            level: Math.max(1, prevCount),
            updatedAt: now,
          });
        }
      }
    } else {
      const myCount = myTerritoriesBefore.length;
      await ctx.db.patch(player._id, {
        territoryCount: myCount,
        level: Math.max(1, myCount),
        xp: Number(player.xp) + correct * 10,
        losses: Number(player.losses) + 1,
        streak: 0,
        updatedAt: now,
      });
    }

    await ctx.db.insert('battles', {
      attackerId: uid,
      attackerName: String(player.displayName),
      attackerColor: String(player.color),
      defenderId,
      defenderName,
      countryId,
      attackType: args.attackType,
      outcome: args.outcome,
      questionsCorrect: correct,
      questionsTotal: total,
      createdAt: now,
    });
  },
});

export const updateCommanderProfile = mutationGeneric({
  args: {
    sessionToken: v.string(),
    displayName: v.string(),
    color: v.string(),
  },
  handler: async (ctx, args) => {
    const { uid } = await requireAuthenticatedUser(ctx.db, args.sessionToken);
    const displayName = sanitizeDisplayName(args.displayName);
    const color = sanitizeColor(args.color);

    const player = await ctx.db
      .query('players')
      .withIndex('by_uid', (q) => q.eq('uid', uid))
      .unique();

    if (!player) {
      throw new Error('Komutan profili bulunamadı.');
    }

    const allPlayers = await ctx.db.query('players').collect();
    const colorTakenBy = allPlayers.find(
      (p) => String(p.uid) !== uid && String(p.color).trim().toUpperCase() === color
    );
    if (colorTakenBy) {
      throw new Error(
        `Bu renk zaten "${String(colorTakenBy.displayName)}" tarafından kullanılıyor. Lütfen başka bir renk seç.`
      );
    }

    const now = Date.now();
    await ctx.db.patch(player._id, {
      displayName,
      color,
      updatedAt: now,
    });

    const owned = await ctx.db
      .query('territories')
      .withIndex('by_owner', (q) => q.eq('ownerId', uid))
      .collect();

    for (const territory of owned) {
      await ctx.db.patch(territory._id, {
        ownerName: displayName,
        ownerColor: color,
        updatedAt: now,
      });
    }
  },
});
