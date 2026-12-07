import { io } from 'next/cache';
import type {
  Adapter,
  AdapterAccount,
  AdapterSession,
  AdapterUser,
  VerificationToken,
} from 'next-auth/adapters';
import { db as defaultDb } from '@/prisma/db';

const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;

function isValidObjectId(value: string): boolean {
  return OBJECT_ID_PATTERN.test(value);
}

type PrismaDbClient = typeof defaultDb;

function toAdapterUser(user: {
  id: string;
  name: string | null;
  email: string;
  emailVerified: Date | null;
  image: string | null;
}): AdapterUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    emailVerified: user.emailVerified,
    image: user.image,
  };
}

function toAdapterSession(session: {
  sessionToken: string;
  userId: string;
  expires: Date;
}): AdapterSession {
  return {
    sessionToken: session.sessionToken,
    userId: session.userId,
    expires: session.expires,
  };
}

function toVerificationToken(token: {
  identifier: string;
  token: string;
  expires: Date;
}): VerificationToken {
  return {
    identifier: token.identifier,
    token: token.token,
    expires: token.expires,
  };
}

export function createPrismaAuthAdapter(db: PrismaDbClient = defaultDb): Adapter {
  return {
    async createUser(user: Omit<AdapterUser, 'id'>) {
      const created = await db.orm.users.create({
        name: user.name ?? null,
        email: user.email,
        emailVerified: user.emailVerified ?? null,
        image: user.image ?? null,
        defaultCurrency: 'BRL',
      });

      return toAdapterUser(created);
    },

    async getUser(id) {
      if (!isValidObjectId(id)) {
        return null;
      }

      await io();
      const user = await db.orm.users.where({ id }).first();
      return user ? toAdapterUser(user) : null;
    },

    async getUserByEmail(email) {
      await io();
      const user = await db.orm.users.where({ email }).first();
      return user ? toAdapterUser(user) : null;
    },

    async getUserByAccount({ provider, providerAccountId }) {
      await io();
      const account = await db.orm.accounts
        .where({ provider, providerAccountId })
        .include('user')
        .first();

      return account?.user ? toAdapterUser(account.user) : null;
    },

    async updateUser(user) {
      const payload: {
        name?: string | null;
        email?: string;
        emailVerified?: Date | null;
        image?: string | null;
      } = {};

      if (user.name !== undefined) payload.name = user.name;
      if (user.email !== undefined) payload.email = user.email;
      if (user.emailVerified !== undefined) payload.emailVerified = user.emailVerified;
      if (user.image !== undefined) payload.image = user.image;

      const updated = await db.orm.users.where({ id: user.id }).update(payload);
      if (!updated) {
        throw new Error(`Usuário ${user.id} não encontrado para atualização.`);
      }

      return toAdapterUser(updated);
    },

    async deleteUser(userId) {
      if (!isValidObjectId(userId)) {
        return null;
      }

      await db.orm.sessions.where({ userId }).deleteAndCount();
      await db.orm.accounts.where({ userId }).deleteAndCount();

      const deleted = await db.orm.users.where({ id: userId }).delete();
      return deleted ? toAdapterUser(deleted) : null;
    },

    async linkAccount(account: AdapterAccount) {
      await db.orm.accounts.create({
        userId: account.userId,
        type: account.type,
        provider: account.provider,
        providerAccountId: account.providerAccountId,
        refresh_token: account.refresh_token ?? null,
        access_token: account.access_token ?? null,
        expires_at: account.expires_at ?? null,
        token_type: account.token_type ?? null,
        scope: account.scope ?? null,
        id_token: account.id_token ?? null,
        session_state: account.session_state ?? null,
      });

      return account;
    },

    async unlinkAccount({
      provider,
      providerAccountId,
    }: Pick<AdapterAccount, 'provider' | 'providerAccountId'>) {
      await db.orm.accounts.where({ provider, providerAccountId }).delete();
    },

    async createSession(session) {
      const created = await db.orm.sessions.create({
        sessionToken: session.sessionToken,
        userId: session.userId,
        expires: session.expires,
      });

      return toAdapterSession(created);
    },

    async getSessionAndUser(sessionToken) {
      await io();
      const sessionWithUser = await db.orm.sessions
        .where({ sessionToken })
        .include('user')
        .first();

      if (!sessionWithUser || !sessionWithUser.user) {
        return null;
      }

      return {
        session: toAdapterSession(sessionWithUser),
        user: toAdapterUser(sessionWithUser.user),
      };
    },

    async updateSession(session) {
      const payload: {
        expires?: Date;
        userId?: string;
      } = {};

      if (session.expires !== undefined) payload.expires = session.expires;
      if (session.userId !== undefined) payload.userId = session.userId;

      const updated = await db.orm.sessions
        .where({ sessionToken: session.sessionToken })
        .update(payload);

      return updated ? toAdapterSession(updated) : null;
    },

    async deleteSession(sessionToken) {
      const deleted = await db.orm.sessions.where({ sessionToken }).delete();
      return deleted ? toAdapterSession(deleted) : null;
    },

    async createVerificationToken(verificationToken) {
      const created = await db.orm.verification_tokens.create({
        identifier: verificationToken.identifier,
        token: verificationToken.token,
        expires: verificationToken.expires,
      });

      return toVerificationToken(created);
    },

    async useVerificationToken({ identifier, token }) {
      const existing = await db.orm.verification_tokens
        .where({ identifier, token })
        .first();

      if (!existing) {
        return null;
      }

      await db.orm.verification_tokens.where({ id: existing.id }).delete();
      return toVerificationToken(existing);
    },
  };
}
