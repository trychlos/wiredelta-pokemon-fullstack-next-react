import 'server-only';

// src/lib/auth.ts
import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { prisma } from '@/lib/prisma';
import { verifyPassword } from '@/lib/password';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const email = String(credentials?.email ?? '');
        const password = String(credentials?.password ?? '');

        // MUST return null when invalid, and a user object when valid
        //const user = await yourCheckUser(email, password);
        //if (!user) return null;
        //return {
        //  id: String(user.id),
        //  email: user.email,
        //  name: user.name ?? user.email,
        //};
        const user = await prisma.user.findUnique({ where: { email } });
        console.debug( 'user', user );
        if (!user) return null;

        const ok = await verifyPassword(password, user.passwordHash);
        if (!ok) return null;

        return { id: user.id, email: user.email };
      },
    }),
  ],

  session: { strategy: 'jwt' },

  pages: {
    signIn: '/login',
    // optional: keep users on /login instead of /api/auth/error
    error: '/login',
  },
};
