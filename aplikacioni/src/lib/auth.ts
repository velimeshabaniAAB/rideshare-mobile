import "server-only";
import type { DefaultSession, NextAuthOptions } from "next-auth";
import GitHubProvider from "next-auth/providers/github";

// GitHub verifikon identitetin. Rolin e lexojmë veçmas nga Neon.
export const authOptions: NextAuthOptions = {
  // .trim(): heq hapesirat ose Enter-in qe ngjiten aksidentalisht te Vercel.
  secret: process.env.NEXTAUTH_SECRET?.trim(),
  providers: [GitHubProvider({
    clientId: (process.env.GITHUB_ID ?? "").trim(),
    clientSecret: (process.env.GITHUB_SECRET ?? "").trim(),
  })],
  session: { strategy: "jwt", maxAge: 2 * 60 * 60 },
  callbacks: {
    async session({ session, token }) {
      if (session.user && token.sub) session.user.id = token.sub;
      return session;
    },
  },
};

declare module "next-auth" {
  interface Session {
    user: { id: string } & DefaultSession["user"];
  }
}