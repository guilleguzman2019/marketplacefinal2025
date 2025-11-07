// src/lib/auth/auth.ts
import NextAuth, { getServerSession } from "next-auth"
import GoogleProvider from "next-auth/providers/google"
import CredentialsProvider from "next-auth/providers/credentials"
import { CustomAdapter } from "./adapter"
import { prisma } from "@/lib/prisma"
import { compare } from "bcryptjs" // para validar contraseña

export const authOptions = {
  adapter: CustomAdapter(prisma),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: "Email y contraseña",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Contraseña", type: "password" },
      },
      async authorize(credentials) {

        const user = await prisma.user.findUnique({
          where: { email: credentials?.email },
        })

        if (!user || !user.password) return null

        const passwordMatch = await compare(credentials.password, user.password)

        if (!passwordMatch) return null

        return user
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
    if (user) {
      token.id = user.id
      token.role = user.role
    }
    return token
  },
  async session({ session, token }) {
    if (session.user && token.id) {
      session.user.id = token.id
      session.user.role = token.role as Role;
    }
    return session
  },
  },
}

export async function auth() {
  return await getServerSession(authOptions)
}


