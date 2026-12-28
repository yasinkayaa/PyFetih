import { mutationGeneric, queryGeneric } from 'convex/server';
import { v } from 'convex/values';
import {
  generateRandomHex,
  getSessionExpiry,
  hashPassword,
  isAdminEmail,
  normalizeEmail,
  sha256Hex,
  verifyPassword,
} from './lib/security';

export const signUp = mutationGeneric({
  args: {
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const email = normalizeEmail(args.email);
    if (args.password.length < 6 || args.password.length > 128) {
      throw new Error('Şifre 6 ile 128 karakter arasında olmalıdır.');
    }

    const existing = await ctx.db
      .query('users')
      .withIndex('by_email', (q) => q.eq('email', email))
      .unique();

    if (existing) {
      throw new Error('Bu e-posta adresi zaten kayıtlı. Giriş yapmayı dene.');
    }

    const { hash, salt } = await hashPassword(args.password);
    const now = Date.now();
    const userId = await ctx.db.insert('users', {
      email,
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
      defaultName: email.split('@')[0].slice(0, 24) || 'Komutan',
      isAdmin: isAdminEmail(email),
    };
  },
});

export const signIn = mutationGeneric({
  args: {
    email: v.string(),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const email = normalizeEmail(args.email);
    if (!args.password || args.password.length > 128) {
      throw new Error('E-posta veya şifre hatalı.');
    }

    const user = await ctx.db
      .query('users')
      .withIndex('by_email', (q) => q.eq('email', email))
      .unique();

    if (!user) {
      throw new Error('E-posta veya şifre hatalı.');
    }

    const valid = await verifyPassword(
      args.password,
      String(user.passwordHash),
      String(user.passwordSalt)
    );
    if (!valid) {
      throw new Error('E-posta veya şifre hatalı.');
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

    return {
      sessionToken,
      uid: String(user._id),
      defaultName: email.split('@')[0].slice(0, 24) || 'Komutan',
      isAdmin: isAdminEmail(email),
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

    const emailStr = String(user.email ?? '');
    return {
      uid: String(user._id),
      defaultName: emailStr.split('@')[0].slice(0, 24) || 'Komutan',
      isAdmin: isAdminEmail(emailStr),
    };
  },
});
