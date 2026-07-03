import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Mật khẩu', type: 'password' },
      },
      authorize: async (credentials, request) => {
        const email = credentials?.email
        const password = credentials?.password
        if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
          return null
        }

        const user = await prisma.user.findUnique({ where: { email } })
        if (!user) return null
        if (user.status === 'LOCKED') {
          throw new Error('Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.')
        }

        const passwordValid = await bcrypt.compare(password, user.password)
        if (!passwordValid) return null

        await prisma.user.update({ where: { id: user.id }, data: { lastLogin: new Date() } })

        try {
          const ip = request?.headers?.get('x-forwarded-for')?.split(',')[0]?.trim() ?? undefined
          await prisma.activityLog.create({
            data: { userId: user.id, action: 'Đăng nhập vào hệ thống quản trị', ip },
          })
        } catch (error) {
          console.error('[authorize] không ghi được nhật ký đăng nhập:', error)
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.avatar,
          role: user.role,
        }
      },
    }),
  ],
  callbacks: {
    jwt: async ({ token, user, trigger, session }) => {
      if (user) {
        token.id = user.id as string
        token.role = user.role
        token.name = user.name
        token.picture = user.image
      }
      if (trigger === 'update' && session) {
        if (typeof session.name === 'string') token.name = session.name
        if (typeof session.image === 'string') token.picture = session.image
      }
      return token
    },
    session: async ({ session, token }) => {
      session.user.id = token.id as string
      session.user.role = token.role as typeof session.user.role
      if (token.name) session.user.name = token.name
      if (token.picture) session.user.image = token.picture as string
      return session
    },
  },
})
