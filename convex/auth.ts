import { mutationGeneric, queryGeneric } from 'convex/server';
import { v } from 'convex/values';
import {
  generateRandomHex,
  getSessionExpiry,
  hashPassword,
  isAdminIdentifier,
  normalizeLoginKey,
  sanitizeMemberNames,
  sanitizeNickname,
  sha256Hex,
  verifyPassword,
} from './lib/security';

export const signUp = mutationGeneric({
  args: {
    memberNames: v.string(),
    nickname: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const memberNames = sanitizeMemberNames(args.memberNames);
    const nickname = sanitizeNickname(args.nickname);
    const username = normalizeLoginKey(nickname);

    if (args.password.length < 6 || args.password.length > 128) {
      throw new Error('Şifre 6 ile 128 karakter arasında olmalıdır.');
    }

    const existingByUsername = await ctx.db
      .query('users')
      .withIndex('by_username', (q) => q.eq('username', username))
      .unique();

    if (existingByUsername) {
      throw new Error('Bu takma ad / ekip adı zaten kullanılıyor. Farklı bir ad seç veya giriş yap.');
    }

    const emailCandidate = nickname.trim().toLowerCase();
    const existingByEmail = emailCandidate.includes('@')
      ? await ctx.db
          .query('users')
          .withIndex('by_email', (q) => q.eq('email', emailCandidate))
          .unique()
      : null;

    if (existingByEmail) {
      throw new Error('Bu hesap zaten kayıtlı. Giriş yapmayı dene.');
    }

    const { hash, salt } = await hashPassword(args.password);
    const now = Date.now();
    const userId = await ctx.db.insert('users', {
      username,
      nickname,
      memberNames,
      ...(emailCandidate.includes('@') ? { email: emailCandidate } : {}),
      passwordHash: hash,
      passwordSalt: salt,
      createdAt: now,
    });

    const sessionToken = generateRandomHex(32);
    const tokenHash = await sha256Hex(sessionToken);
    await ctx.db.insert('sessions', {
      tokenHash,
      userId,
      expiresAt: getSessionExpiry(),
      createdAt: now,
    });

    return {
      sessionToken,
      uid: String(userId),
      defaultName: nickname.slice(0, 28) || 'Komutan',
      isAdmin: isAdminIdentifier([username, nickname, emailCandidate.includes('@') ? emailCandidate : undefined]),
    };
  },
});

export const signIn = mutationGeneric({
  args: {
    identifier: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const rawIdentifier = args.identifier.trim();
    if (!rawIdentifier || !args.password || args.password.length > 128) {
      throw new Error('Takma ad / ekip adı veya şifre hatalı.');
    }

    const usernameKey = normalizeLoginKey(rawIdentifier);
    let user = await ctx.db
      .query('users')
      .withIndex('by_username', (q) => q.eq('username', usernameKey))
      .unique();

    if (!user) {
      const emailKey = rawIdentifier.toLowerCase();
      user = await ctx.db
        .query('users')
        .withIndex('by_email', (q) => q.eq('email', emailKey))
        .unique();
    }

    if (!user) {
      throw new Error('Takma ad / ekip adı veya şifre hatalı.');
    }

    const valid = await verifyPassword(
      args.password,
      String(user.passwordHash),
      String(user.passwordSalt)
    );
    if (!valid) {
      throw new Error('Takma ad / ekip adı veya şifre hatalı.');
    }

    const now = Date.now();
    const sessionToken = generateRandomHex(32);
    const tokenHash = await sha256Hex(sessionToken);
    await ctx.db.insert('sessions', {
      tokenHash,
      userId: user._id,
      expiresAt: getSessionExpiry(),
      createdAt: now,
    });

    const emailStr = typeof user.email === 'string' ? user.email : '';
    const nicknameStr = typeof user.nickname === 'string' ? user.nickname : '';
    const usernameStr = typeof user.username === 'string' ? user.username : '';
    const defaultName =
      nicknameStr || (emailStr ? emailStr.split('@')[0] : '') || 'Komutan';

    return {
      sessionToken,
      uid: String(user._id),
      defaultName: defaultName.slice(0, 28),
      isAdmin: isAdminIdentifier([emailStr, usernameStr, nicknameStr]),
    };
  },
});

export const signOut = mutationGeneric({
  args: {
    sessionToken: v.string(),
  },
  handler: async (ctx, args) => {
    if (!args.sessionToken) return;
    const tokenHash = await sha256Hex(args.sessionToken);
    const session = await ctx.db
      .query('sessions')
      .withIndex('by_token_hash', (q) => q.eq('tokenHash', tokenHash))
      .unique();

    if (session) {
      await ctx.db.delete(session._id);
    }
  },
});

export const me = queryGeneric({
  args: {
    sessionToken: v.string(),
  },
  handler: async (ctx, args) => {
    if (!args.sessionToken) return null;
    const tokenHash = await sha256Hex(args.sessionToken);
    const session = await ctx.db
      .query('sessions')
      .withIndex('by_token_hash', (q) => q.eq('tokenHash', tokenHash))
      .unique();

    if (!session || typeof session.expiresAt !== 'number' || session.expiresAt < Date.now()) {
      return null;
    }

    const user = await ctx.db.get(session.userId);
    if (!user) return null;

    const emailStr = typeof user.email === 'string' ? user.email : '';
    const nicknameStr = typeof user.nickname === 'string' ? user.nickname : '';
    const usernameStr = typeof user.username === 'string' ? user.username : '';
    const defaultName =
      nicknameStr || (emailStr ? emailStr.split('@')[0] : '') || 'Komutan';

    return {
      uid: String(user._id),
      defaultName: defaultName.slice(0, 28),
      isAdmin: isAdminIdentifier([emailStr, usernameStr, nicknameStr]),
    };
  },
});
