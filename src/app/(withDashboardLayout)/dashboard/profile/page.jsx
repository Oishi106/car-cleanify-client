'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { useSession } from 'next-auth/react'
import { CheckCircle2, KeyRound, User } from 'lucide-react'

const ProfilePage = () => {
  const { data: session, status: sessionStatus } = useSession()
  const [loading, setLoading] = useState(true)
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)
  const [profileMsg, setProfileMsg] = useState('')
  const [profileErr, setProfileErr] = useState('')
  const [passwordMsg, setPasswordMsg] = useState('')
  const [passwordErr, setPasswordErr] = useState('')

  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    street: '',
    city: 'Dhaka',
    country: 'Bangladesh'
  })

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const backendUrl = useMemo(() => {
    const value = process.env.NEXT_PUBLIC_BACKEND_URL
    return value ? value.replace(/\/$/, '') : ''
  }, [])

  useEffect(() => {
    const loadProfile = async () => {
      if (!session?.user?.accessToken) {
        setLoading(false)
        return
      }

      try {
        const res = await fetch(`${backendUrl}/api/auth/me`, {
          headers: { Authorization: `Bearer ${session.user.accessToken}` }
        })
        const payload = await res.json().catch(() => null)
        if (res.ok && payload?.user) {
          setProfile({
            name: payload.user.name || '',
            email: payload.user.email || '',
            phone: payload.user.phone || '',
            street: payload.user.address?.street || '',
            city: payload.user.address?.city || 'Dhaka',
            country: payload.user.address?.country || 'Bangladesh'
          })
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    if (sessionStatus === 'authenticated') {
      loadProfile()
    } else if (sessionStatus === 'unauthenticated') {
      setLoading(false)
    }
  }, [backendUrl, session?.user?.accessToken, sessionStatus])

  const handleProfileSave = async (event) => {
    event.preventDefault()
    if (!session?.user?.accessToken) return

    setSavingProfile(true)
    setProfileMsg('')
    setProfileErr('')

    try {
      const res = await fetch(`${backendUrl}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.user.accessToken}`
        },
        body: JSON.stringify({
          name: profile.name,
          phone: profile.phone,
          address: {
            street: profile.street,
            city: profile.city,
            country: profile.country
          }
        })
      })

      const payload = await res.json().catch(() => null)
      if (!res.ok) {
        throw new Error(payload?.message || 'Failed to update profile')
      }

      setProfileMsg('Profile saved to your account.')
    } catch (err) {
      setProfileErr(err instanceof Error ? err.message : 'Update failed')
    } finally {
      setSavingProfile(false)
    }
  }

  const handlePasswordSave = async (event) => {
    event.preventDefault()
    if (!session?.user?.accessToken) return

    setPasswordMsg('')
    setPasswordErr('')

    if (passwords.newPassword.length < 6) {
      setPasswordErr('New password must be at least 6 characters')
      return
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordErr('New passwords do not match')
      return
    }

    setSavingPassword(true)

    try {
      const res = await fetch(`${backendUrl}/api/auth/change-password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.user.accessToken}`
        },
        body: JSON.stringify({
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword
        })
      })

      const payload = await res.json().catch(() => null)
      if (!res.ok) {
        throw new Error(payload?.message || 'Could not update password')
      }

      setPasswordMsg('Password updated successfully.')
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      setPasswordErr(err instanceof Error ? err.message : 'Password change failed')
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className='min-h-screen bg-[#f4f6fa] text-slate-900'>
      {/* Sticky Glass Top Command Bar */}
      <header className='sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 px-6 py-4 backdrop-blur-xl'>
        <div className='mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4'>
          <div>
            <p className='text-[11px] font-bold uppercase tracking-[0.22em] text-slate-400'>
              Member Studio / Settings
            </p>
            <h1 className='text-xl font-black tracking-tight text-slate-950 sm:text-2xl'>
              Profile & Security
            </h1>
          </div>
        </div>
      </header>

      <div className='mx-auto max-w-5xl space-y-6 px-6 py-7'>
        {loading ? (
          <div className='h-64 animate-pulse rounded-[32px] bg-white p-8 shadow-xs' />
        ) : (
          <div className='grid gap-6 lg:grid-cols-2'>
            {/* Profile Form */}
            <form
              onSubmit={handleProfileSave}
              className='space-y-5 rounded-[30px] border border-slate-200/80 bg-white p-7 shadow-xs'
            >
              <div className='flex items-center gap-3'>
                <div className='flex h-10 w-10 items-center justify-center rounded-2xl bg-linear-to-br from-red-500 to-orange-500 text-white shadow-md shadow-red-500/20'>
                  <User size={19} />
                </div>
                <div>
                  <h2 className='text-xl font-black text-slate-950'>Personal Details</h2>
                  <p className='text-xs text-slate-500'>Used to auto-fill bookings & dispatch</p>
                </div>
              </div>

              {profileMsg && (
                <div className='flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800'>
                  <CheckCircle2 size={16} />
                  {profileMsg}
                </div>
              )}
              {profileErr && (
                <div className='rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700'>
                  {profileErr}
                </div>
              )}

              <div>
                <label className='mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500'>Full Name</label>
                <input
                  value={profile.name}
                  onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                  required
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-red-500 focus:bg-white'
                />
              </div>

              <div>
                <label className='mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500'>Email</label>
                <input
                  value={profile.email}
                  disabled
                  className='w-full cursor-not-allowed rounded-2xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-500'
                />
              </div>

              <div>
                <label className='mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500'>Phone</label>
                <input
                  value={profile.phone}
                  onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                  placeholder='+880 1XXXXXXXXX'
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-red-500 focus:bg-white'
                />
              </div>

              <div className='grid gap-4 sm:grid-cols-2'>
                <div>
                  <label className='mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500'>Street</label>
                  <input
                    value={profile.street}
                    onChange={(e) => setProfile((p) => ({ ...p, street: e.target.value }))}
                    placeholder='Road / Area'
                    className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-red-500 focus:bg-white'
                  />
                </div>
                <div>
                  <label className='mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500'>City</label>
                  <input
                    value={profile.city}
                    onChange={(e) => setProfile((p) => ({ ...p, city: e.target.value }))}
                    className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-red-500 focus:bg-white'
                  />
                </div>
              </div>

              <button
                type='submit'
                disabled={savingProfile}
                className='w-full rounded-full bg-slate-950 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-red-600 disabled:opacity-60'
              >
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </form>

            {/* Change Password Form */}
            <form
              onSubmit={handlePasswordSave}
              className='space-y-5 rounded-[30px] border border-slate-200/80 bg-white p-7 shadow-xs'
            >
              <div className='flex items-center gap-3'>
                <div className='flex h-10 w-10 items-center justify-center rounded-2xl bg-linear-to-br from-amber-400 to-orange-500 text-slate-950 shadow-md shadow-amber-500/20'>
                  <KeyRound size={19} />
                </div>
                <div>
                  <h2 className='text-xl font-black text-slate-950'>Change Password</h2>
                  <p className='text-xs text-slate-500'>Keep your account credentials protected</p>
                </div>
              </div>

              {passwordMsg && (
                <div className='flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800'>
                  <CheckCircle2 size={16} />
                  {passwordMsg}
                </div>
              )}
              {passwordErr && (
                <div className='rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700'>
                  {passwordErr}
                </div>
              )}

              <div>
                <label className='mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500'>Current Password</label>
                <input
                  type='password'
                  value={passwords.currentPassword}
                  onChange={(e) => setPasswords((p) => ({ ...p, currentPassword: e.target.value }))}
                  required
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-red-500 focus:bg-white'
                />
              </div>

              <div>
                <label className='mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500'>New Password</label>
                <input
                  type='password'
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords((p) => ({ ...p, newPassword: e.target.value }))}
                  required
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-red-500 focus:bg-white'
                />
              </div>

              <div>
                <label className='mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500'>Confirm New Password</label>
                <input
                  type='password'
                  value={passwords.confirmPassword}
                  onChange={(e) => setPasswords((p) => ({ ...p, confirmPassword: e.target.value }))}
                  required
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-red-500 focus:bg-white'
                />
              </div>

              <button
                type='submit'
                disabled={savingPassword}
                className='w-full rounded-full border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-slate-900 transition hover:border-slate-950 hover:bg-slate-950 hover:text-white disabled:opacity-60'
              >
                {savingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}

export default ProfilePage
