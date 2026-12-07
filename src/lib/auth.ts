import type { AuthOptions } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import { createPrismaAuthAdapter } from '@/lib/prisma-auth-adapter';
import { db } from '@/prisma/db';

function getRequiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`A variável de ambiente ${name} não está definida.`);
  }
  return value;
}

export const authOptions: AuthOptions = {
  adapter: createPrismaAuthAdapter(db),
  session: {
    strategy: 'database',
  },
  pages: {
    signIn: '/login',
  },
  providers: [
    GoogleProvider({
      clientId: getRequiredEnv('GOOGLE_CLIENT_ID'),
      clientSecret: getRequiredEnv('GOOGLE_CLIENT_SECRET'),
    }),
  ],
  callbacks: {
    async session({ session, user }) {
      if (session.user && user) {
        session.user.id = user.id;
      }
      return session;
    },
  },
  secret: getRequiredEnv('NEXTAUTH_SECRET'),
};