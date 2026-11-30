import NextAuth, { type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { DEMO_EMAIL, DEMO_NAME, DEMO_USER_ID } from "@/lib/db";
import { getUserByEmail, upsertUser } from "@/lib/queries";

const googleId = process.env.AUTH_GOOGLE_ID?.trim();
const googleSecret = process.env.AUTH_GOOGLE_SECRET?.trim();
const demoEnabled = process.env.DEMO_LOGIN !== "false";

const providers: NextAuthConfig["providers"] = [];

if (googleId && googleSecret) {
  providers.push(
    Google({
      clientId: googleId,
      clientSecret: googleSecret,
      allowDangerousEmailAccountLinking: true,
    }),
  );
}

if (demoEnabled) {
  providers.push(
    Credentials({
      id: "demo",
      name: "Demo account",
      credentials: {},
      authorize: async () => ({
        id: DEMO_USER_ID,
        name: DEMO_NAME,
        email: DEMO_EMAIL,
        image: null,
      }),
    }),
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers,
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 30 },
  pages: { signIn: "/login", error: "/login" },
  trustHost: true,
  callbacks: {
    async signIn({ user, account }) {
      if (!user.email) return false;

      upsertUser({
        email: user.email,
        name: user.name ?? null,
        image: user.image ?? null,
        provider: account?.provider ?? "demo",
      });

      return true;
    },
    async jwt({ token }) {
      if (token.email) {
        const dbUser = getUserByEmail(token.email);
        if (dbUser) {
          token.uid = dbUser.id;
          token.name = dbUser.name ?? token.name;
          token.picture = dbUser.image ?? token.picture;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        if (typeof token.uid === "string") session.user.id = token.uid;
        if (typeof token.name === "string") session.user.name = token.name;
        if (typeof token.picture === "string") session.user.image = token.picture;
      }
      return session;
    },
  },
});
