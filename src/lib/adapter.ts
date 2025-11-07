// src/lib/auth/adapter.ts
import { PrismaClient, User } from "@prisma/client"
import { Adapter } from "next-auth/adapters"

export function CustomAdapter(prisma: PrismaClient): Adapter {
  return {
    async createUser(user) {
      const createdUser = await prisma.user.create({
        data: {
          email: user.email!,
          name: user.name,
          image: user.image,
          password: user.password,
          emailVerified: user.emailVerified,
        },
      })
      return createdUser
    },

    async getUser(id) {
      return prisma.user.findUnique({ where: { id } })
    },

    async getUserByEmail(email) {
      return prisma.user.findUnique({ where: { email } })
    },

    async getUserByAccount({ provider, providerAccountId }) {
      const account = await prisma.account.findUnique({
        where: {
          provider_providerAccountId: {
            provider,
            providerAccountId,
          },
        },
        include: {
          user: true,
        },
      })
      return account?.user ?? null
    },

    async updateUser(user) {
      return prisma.user.update({
        where: { id: user.id },
        data: user,
      })
    },

    async deleteUser(userId) {
      await prisma.user.delete({ where: { id: userId } })
    },

    async linkAccount(account) {
      await prisma.account.create({
        data: {
          ...account,
          userId: account.userId,
        },
      })
    },

    async unlinkAccount({ provider, providerAccountId }) {
      await prisma.account.delete({
        where: {
          provider_providerAccountId: {
            provider,
            providerAccountId,
          },
        },
      })
    },

    async createSession(session) {
      return prisma.session.create({ data: session })
    },

    async getSessionAndUser(sessionToken) {
      const session = await prisma.session.findUnique({
        where: { sessionToken },
        include: { user: true },
      })

      if (!session) return null

      const { user, ...rest } = session

      return {
        session: rest,
        user,
      }
    },

    async updateSession(session) {
      return prisma.session.update({
        where: { sessionToken: session.sessionToken },
        data: session,
      })
    },

    async deleteSession(sessionToken) {
      await prisma.session.delete({ where: { sessionToken } })
    },

    async createVerificationToken(data) {
      return prisma.verificationToken.create({ data })
    },

    async useVerificationToken({ identifier, token }) {
      try {
        return await prisma.verificationToken.delete({
          where: { identifier_token: { identifier, token } },
        })
      } catch {
        return null
      }
    },
  }
}
