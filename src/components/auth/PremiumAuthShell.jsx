'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { Eye, EyeOff, ShieldCheck } from 'lucide-react'

const roleThemes = {
  user: {
    badge: 'bg-red-500/15 text-red-200 border-red-400/25',
    accent: 'bg-linear-to-r from-red-600 to-orange-500 text-white',
    button: 'bg-linear-to-r from-red-600 to-orange-500 hover:from-red-500 hover:to-orange-400 text-white shadow-lg shadow-red-950/40',
    focus: 'focus:border-red-400/70 focus:bg-white/[0.08]',
    link: 'text-red-300 hover:text-red-200',
    check: 'accent-red-500'
  },
  admin: {
    badge: 'bg-amber-500/15 text-amber-200 border-amber-400/30',
    accent: 'bg-linear-to-r from-amber-400 to-orange-500 text-slate-950',
    button: 'bg-linear-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 shadow-lg shadow-amber-950/40',
    focus: 'focus:border-amber-400/70 focus:bg-white/[0.08]',
    link: 'text-amber-300 hover:text-amber-200',
    check: 'accent-amber-400'
  }
}

const PremiumAuthShell = ({
  role,
  allowSignup
}) => {
  const theme = roleThemes[role]
  const [mode, setMode] = useState('signin')
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [showPasswords, setShowPasswords] = useState({})
  const [formData, setFormData] = useState({})
  const router = useRouter()
  const searchParams = useSearchParams()

  const isSignup = allowSignup && mode === 'signup'
  const isSessionExpired = searchParams?.get('expired') === '1'
  const callbackUrl = searchParams?.get('callbackUrl') || (role === 'admin' ? '/admin' : '/dashboard')
  const backendUrl = useMemo(() => {
    const value = process.env.NEXT_PUBLIC_BACKEND_URL
    return value ? value.replace(/\/$/, '') : ''
  }, [])

  const fields = role === 'admin'
    ? isSignup
      ? [
          { name: 'fullName', label: 'Full name', type: 'text', placeholder: 'Admin full name' },
          { name: 'email', label: 'Email', type: 'email', placeholder: 'admin@carcleanify.com' },
          { name: 'password', label: 'Password', type: 'password', placeholder: 'Min. 6 characters' },
          { name: 'confirmPassword', label: 'Confirm password', type: 'password', placeholder: 'Repeat password' },
          { name: 'accessCode', label: 'Admin access code', type: 'text', placeholder: 'Enter authorized admin code', fullWidth: true }
        ]
      : [
          { name: 'email', label: 'Email', type: 'email', placeholder: 'admin@carcleanify.com', fullWidth: true },
          { name: 'password', label: 'Password', type: 'password', placeholder: 'Enter your password', fullWidth: true }
        ]
    : isSignup
      ? [
          { name: 'fullName', label: 'Full name', type: 'text', placeholder: 'Your full name' },
          { name: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com' },
          { name: 'phone', label: 'Phone number', type: 'tel', placeholder: '+880 1XXXXXXXXX' },
          { name: 'vehicle', label: 'Vehicle type', type: 'text', placeholder: 'Sedan, SUV, Coupe...' },
          { name: 'password', label: 'Password', type: 'password', placeholder: 'Min. 6 characters' },
          { name: 'confirmPassword', label: 'Confirm password', type: 'password', placeholder: 'Repeat password' }
        ]
      : [
          { name: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com', fullWidth: true },
          { name: 'password', label: 'Password', type: 'password', placeholder: 'Enter your password', fullWidth: true }
        ]

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const togglePasswordVisibility = (fieldName) => {
    setShowPasswords((prev) => ({ ...prev, [fieldName]: !prev[fieldName] }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const submitAuth = async () => {
      setLoading(true)
      setErrorMessage('')

      try {
        if (isSignup) {
          if (!backendUrl) {
            throw new Error('NEXT_PUBLIC_BACKEND_URL is not configured')
          }

          if ((formData.password || '').length < 6) {
            throw new Error('Password must be at least 6 characters')
          }

          if (formData.password !== formData.confirmPassword) {
            throw new Error('Passwords do not match')
          }

          const response = await fetch(`${backendUrl}/api/auth/register`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              fullName: formData.fullName,
              email: formData.email,
              phone: formData.phone,
              password: formData.password,
              confirmPassword: formData.confirmPassword,
              vehicle: formData.vehicle,
              accessCode: formData.accessCode,
              role
            })
          })

          const payload = await response.json().catch(() => null)

          if (!response.ok) {
            throw new Error(payload?.message || payload?.error || 'Registration failed')
          }

          const email = payload?.user?.email || formData.email
          const password = formData.password

          setSubmitted(true)

          const loginResult = await signIn('credentials', {
            redirect: false,
            email,
            password,
            role,
            callbackUrl
          })

          if (loginResult?.error) {
            throw new Error(loginResult.error)
          }

          router.push(loginResult?.url || callbackUrl)
          return
        }

        const result = await signIn('credentials', {
          redirect: false,
          email: formData.email,
          password: formData.password,
          role,
          callbackUrl
        })

        if (result?.error) {
          throw new Error(result.error)
        }

        setSubmitted(true)
        router.push(result?.url || callbackUrl)
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : 'Something went wrong')
      } finally {
        setLoading(false)
      }
    }

    submitAuth()
  }

  return (
    <div className='text-white'>
      <div className='mb-5 flex flex-wrap items-center justify-between gap-3'>
        <div>
          <p className='text-[11px] font-semibold uppercase tracking-[0.26em] text-slate-400'>
            {role === 'admin' ? 'Verified Admin Gate' : 'Encrypted Access'}
          </p>
          <h2 className='mt-1.5 text-2xl font-bold tracking-tight text-white'>
            {role === 'admin'
              ? isSignup ? 'Register admin account' : 'Admin sign in'
              : isSignup ? 'Create member account' : 'Welcome back'}
          </h2>
        </div>

        {allowSignup ? (
          <div className='inline-flex rounded-full border border-white/10 bg-white/5 p-1'>
            <button
              type='button'
              onClick={() => {
                setMode('signin')
                setErrorMessage('')
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${mode === 'signin' ? theme.accent : 'text-slate-300 hover:text-white'}`}
            >
              Sign in
            </button>
            <button
              type='button'
              onClick={() => {
                setMode('signup')
                setErrorMessage('')
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${mode === 'signup' ? theme.accent : 'text-slate-300 hover:text-white'}`}
            >
              Sign up
            </button>
          </div>
        ) : (
          <div className={`rounded-full border px-3.5 py-1 text-xs font-semibold uppercase tracking-wider ${theme.badge}`}>
            Sign in only
          </div>
        )}
      </div>

      {isSessionExpired && !errorMessage && !submitted && (
        <div className='mb-4 rounded-2xl border border-amber-400/35 bg-amber-500/15 px-4 py-2.5 text-xs text-amber-100'>
          Your session expired. Please sign in again to continue.
        </div>
      )}

      {submitted && (
        <div className='mb-4 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-100'>
          {role === 'admin'
            ? 'Verified. Redirecting to the admin control panel...'
            : isSignup
              ? 'Account created! Redirecting to your member dashboard...'
              : 'Signed in successfully. Redirecting...'}
        </div>
      )}

      {errorMessage && (
        <div className='mb-4 rounded-2xl border border-rose-400/35 bg-rose-500/15 px-4 py-2.5 text-xs text-rose-100'>
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className='space-y-4'>
        <div className='grid gap-3.5 md:grid-cols-2'>
          {fields.map((field) => {
            const isPassword = field.type === 'password'
            const inputType = isPassword && showPasswords[field.name] ? 'text' : field.type

            return (
              <div key={field.name} className={field.fullWidth ? 'md:col-span-2' : ''}>
                <label htmlFor={field.name} className='mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-300'>
                  {field.label}
                </label>
                <div className='relative'>
                  <input
                    id={field.name}
                    name={field.name}
                    type={inputType}
                    value={formData[field.name] || ''}
                    onChange={handleChange}
                    placeholder={field.placeholder}
                    className={`w-full rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 ${isPassword ? 'pr-11' : ''} ${theme.focus}`}
                    required
                  />
                  {isPassword && (
                    <button
                      type='button'
                      onClick={() => togglePasswordVisibility(field.name)}
                      aria-label={showPasswords[field.name] ? 'Hide password' : 'Show password'}
                      className='absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-white'
                    >
                      {showPasswords[field.name] ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {!isSignup && (
          <div className='flex items-center justify-between gap-4 pt-0.5 text-xs text-slate-300'>
            <label className='flex cursor-pointer items-center gap-2'>
              <input type='checkbox' className={`h-3.5 w-3.5 rounded border-white/20 bg-transparent ${theme.check}`} />
              Keep session active
            </label>
            <Link href='/contact' className={`font-semibold transition ${theme.link}`}>
              Need help signing in?
            </Link>
          </div>
        )}

        <button
          type='submit'
          disabled={loading}
          className={`w-full rounded-full px-6 py-3 text-sm font-bold tracking-wide transition ${theme.button} ${loading ? 'cursor-not-allowed opacity-70' : ''}`}
        >
          {role === 'admin'
            ? isSignup
              ? loading ? 'Verifying & creating...' : 'Create admin account'
              : loading ? 'Authenticating...' : 'Enter Admin Console'
            : isSignup
              ? loading ? 'Creating account...' : 'Create member account'
              : loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <div className='mt-5 flex items-center justify-center gap-2 border-t border-white/10 pt-4 text-center text-xs text-slate-400'>
        <ShieldCheck size={15} className={`shrink-0 ${role === 'admin' ? 'text-amber-400' : 'text-red-400'}`} />
        <span>
          {role === 'admin'
            ? isSignup
              ? 'Valid admin access code required for registration'
              : 'Protected by role-verified JWT authentication'
            : isSignup
              ? 'Synced directly with your CarCleanify member profile'
              : 'Encrypted session via NextAuth & CarCleanify API'}
        </span>
      </div>
    </div>
  )
}

export default PremiumAuthShell
