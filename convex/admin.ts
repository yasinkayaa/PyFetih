import { mutationGeneric, queryGeneric } from 'convex/server';
import { v } from 'convex/values';
import { isAdminIdentifier, requireAdminUser } from './lib/security';

export const getOverview = queryGeneric({
  args: {
    sessionToken: v.string(),
  },
  handler: async (ctx, args) => {
    await requireAdminUser(ctx.db, args.sessionToken);

    const [usersRaw, playersRaw, territoriesRaw, battlesRaw] = await Promise.all([
      ctx.db.query('users').take(1000),
      ctx.db.query('players').take(1000),
      ctx.db.query('territories').take(250),
      ctx.db.query('battles').take(1000),
    ]);

    const playerByUid = new Map<string, (typeof playersRaw)[number]>();
    for (const p of playersRaw) {
      playerByUid.set(String(p.uid), p);
    }

    const territoryCountByOwner = new Map<string, number>();
    for (const t of territoriesRaw) {
      const ownerId = String(t.ownerId);
      territoryCountByOwner.set(ownerId, (territoryCountByOwner.get(ownerId) ?? 0) + 1);
    }

    const users = usersRaw
      .map((u) => {
        const uid = String(u._id);
        const email = typeof u.email === 'string' ? u.email : '';
        const username = typeof u.username === 'string' ? u.username : '';
        const nickname = typeof u.nickname === 'string' ? u.nickname : '';
        const memberNames = typeof u.memberNames === 'string' ? u.memberNames : '';
        const player = playerByUid.get(uid);
        return {
          uid,
          email,
          nickname,
          memberNames,
          isAdmin: isAdminIdentifier([email, username, nickname]),
          createdAt: Number(u.createdAt ?? 0),
          hasCommander: Boolean(player),
          displayName: player ? String(player.displayName) : null,
          color: player ? String(player.color) : null,
          territoryCount: territoryCountByOwner.get(uid) ?? 0,
          level: player ? Number(player.level) : 0,
          wins: player ? Number(player.wins) : 0,
          losses: player ? Number(player.losses) : 0,
        };
      })
      .sort((a, b) => b.createdAt - a.createdAt);

    return {
      users,
      stats: {
        totalUsers: users.length,
        totalCommanders: playersRaw.length,
        totalTerritories: territoriesRaw.length,
        totalBattles: battlesRaw.length,
      },
    };
  },
});

export const deleteUser = mutationGeneric({
  args: {
    sessionToken: v.string(),
    targetUid: v.string(),
  },
  handler: async (ctx, args) => {
    const admin = await requireAdminUser(ctx.db, args.sessionToken);

    if (args.targetUid === admin.uid) {
      throw new Error('Kendi yönetici hesabını bu ekrandan silemezsin.');
    }

    const targetUserId = ctx.db.normalizeId('users', args.targetUid);
    if (!targetUserId) {
      throw new Error('Geçersiz kullanıcı kimliği.');
    }

    const targetUser = await ctx.db.get(targetUserId);
    if (!targetUser) {
      throw new Error('Kullanıcı zaten silinmiş.');
    }

    const targetEmail = typeof targetUser.email === 'string' ? targetUser.email : '';
    const targetUsername = typeof targetUser.username === 'string' ? targetUser.username : '';
    const targetNickname = typeof targetUser.nickname === 'string' ? targetUser.nickname : '';
    if (isAdminIdentifier([targetEmail, targetUsername, targetNickname])) {
      throw new Error('Yönetici yetkisine sahip bir hesap buradan silinemez.');
    }

    // 1. Free all territories owned by this user
    const ownedTerritories = await ctx.db
      .query('territories')
      .withIndex('by_owner', (q) => q.eq('ownerId', args.targetUid))
      .collect();
    for (const territory of ownedTerritories) {
      await ctx.db.delete(territory._id);
    }

    // 2. Delete commander profile if present
    const player = await ctx.db
      .query('players')
      .withIndex('by_uid', (q) => q.eq('uid', args.targetUid))
      .unique();
    if (player) {
      await ctx.db.delete(player._id);
    }

    // 3. Revoke all active sessions for this user
    const userSessions = await ctx.db
      .query('sessions')
      .withIndex('by_user', (q) => q.eq('userId', targetUserId))
      .collect();
    for (const session of userSessions) {
      await ctx.db.delete(session._id);
    }

    // 4. Delete user authentication record
    await ctx.db.delete(targetUserId);

    return {
      deletedLabel: targetNickname || targetEmail || 'Kullanıcı',
      freedTerritories: ownedTerritories.length,
    };
  },
});

export const resetWorld = mutationGeneric({
  args: {
    sessionToken: v.string(),
    deleteNonAdminUsers: v.boolean(),
  },
  handler: async (ctx, args) => {
    const admin = await requireAdminUser(ctx.db, args.sessionToken);

    const [territories, battles, players] = await Promise.all([
      ctx.db.query('territories').collect(),
      ctx.db.query('battles').collect(),
      ctx.db.query('players').collect(),
    ]);

    for (const t of territories) {
      await ctx.db.delete(t._id);
    }
    for (const b of battles) {
      await ctx.db.delete(b._id);
    }
    for (const p of players) {
      await ctx.db.delete(p._id);
    }

    let deletedUsers = 0;
    if (args.deleteNonAdminUsers) {
      const allUsers = await ctx.db.query('users').collect();
      for (const user of allUsers) {
        const uid = String(user._id);
        const email = typeof user.email === 'string' ? user.email : '';
        const username = typeof user.username === 'string' ? user.username : '';
        const nickname = typeof user.nickname === 'string' ? user.nickname : '';
        if (uid === admin.uid || isAdminIdentifier([email, username, nickname])) {
          continue;
        }
        const sessions = await ctx.db
          .query('sessions')
          .withIndex('by_user', (q) => q.eq('userId', user._id))
          .collect();
        for (const s of sessions) {
          await ctx.db.delete(s._id);
        }
        await ctx.db.delete(user._id);
        deletedUsers += 1;
      }
    }

    return {
      clearedTerritories: territories.length,
      clearedBattles: battles.length,
      clearedPlayers: players.length,
      deletedUsers,
    };
  },
});
