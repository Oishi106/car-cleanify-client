import CredentialsProvider from 'next-auth/providers/credentials'

const trimTrailingSlash = (value) => value?.replace(/\/$/, '')

export const getBackendUrl = () => {
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || process.env.BACKEND_URL

  if (!backendUrl) {
    throw new Error('NEXT_PUBLIC_BACKEND_URL is not configured')
  }

  return trimTrailingSlash(backendUrl)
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
    strategy: 'jwt'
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
      }

      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.userId
        session.user.role = token.role || 'user'
        session.user.accessToken = token.accessToken
      }

      return session
    }
  },
  secret: process.env.NEXTAUTH_SECRET
}