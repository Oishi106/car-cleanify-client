import CredentialsProvider from 'next-auth/providers/credentials'

const trimTrailingSlash = (value) => value?.replace(/\/$/, '')

export const getBackendUrl = () => {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || process.env.BACKEND_URL

  if (!backendUrl) {
    throw new Error('NEXT_PUBLIC_BACKEND_URL is not configured')
  }

  return trimTrailingSlash(backendUrl)
}

const isJwtExpired = (token) => {
  if (!token || typeof token !== 'string') return true

  try {
    const parts = token.split('.')
    if (parts.length !== 3) return true

    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(Buffer.from(base64, 'base64').toString('utf8'))

    if (!payload?.exp) return false
    return Date.now() >= payload.exp * 1000 - 30_000
  } catch {
    return true
  }
}

const normalizeUser = (payload, fallbackRole) => {
  const user = payload?.user || payload?.data?.user || payload?.data || payload
  const resolvedRole = user?.role || payload?.role || fallbackRole

  if (!user?.email) {
    throw new Error('Login response missing user email')
  }

  if (fallbackRole === 'admin' && resolvedRole !== 'admin') {
    throw new Error('Admin access is restricted to staff accounts')
  }

  return {
    id: user._id || user.id || user.email,
    name: user.fullName || user.name || user.email,
    email: user.email,
    image: user.image || user.avatar || null,
    role: resolvedRole || 'user',
    accessToken: payload?.accessToken || payload?.token || payload?.data?.accessToken || payload?.data?.token || null
  }
}

export const authOptions = {
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60
  },
  pages: {
    signIn: '/login'
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        role: { label: 'Role', type: 'text' }
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim()
        const password = credentials?.password
        const requestedRole = credentials?.role === 'admin' ? 'admin' : 'user'

        if (!email || !password) {
          throw new Error('Email and password are required')
        }

        const response = await fetch(`${getBackendUrl()}/api/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email,
            password,
            role: requestedRole
          })
        })

        const payload = await response.json().catch(() => null)

        if (!response.ok) {
          throw new Error(payload?.message || payload?.error || 'Invalid credentials')
        }

        return normalizeUser(payload, requestedRole)
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.userId = user.id
        token.role = user.role
        token.accessToken = user.accessToken
        token.error = null
      } else if (!token.accessToken || isJwtExpired(token.accessToken)) {
        token.error = 'TokenExpired'
      }

      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.userId
        session.user.role = token.role || 'user'
        session.user.accessToken = token.accessToken
      }
      session.error = token.error || null

      return session
    }
  },
  secret: process.env.NEXTAUTH_SECRET
}
