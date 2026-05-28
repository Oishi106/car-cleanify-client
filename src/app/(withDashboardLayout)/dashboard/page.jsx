import React from 'react'

import Link from 'next/link'

const DashboardPage = () => {
  return (
    <div className='min-h-screen bg-slate-100 px-6 py-10 text-slate-900'>
      <div className='mx-auto max-w-6xl space-y-8'>
        <div className='rounded-[32px] bg-white p-8 shadow-sm ring-1 ring-slate-200'>
          <p className='text-sm font-semibold uppercase tracking-[0.25em] text-red-500'>Dashboard</p>
          <h1 className='mt-3 text-4xl font-black'>Welcome back</h1>              
          <p className='mt-4 max-w-2xl text-lg text-slate-600'>                   
            Your session is now protected with NextAuth. This area is reserved for authenticated users, and the sidebar includes a secure logout action.
          </p>

          <div className='mt-6 flex flex-wrap gap-3'>                   
            <Link href='/services' className='rounded-full bg-red-500 px-5 py-3 font-semibold text-white transition hover:bg-red-600'>
              Browse services
            </Link>     
            <Link href='/services/booking' className='rounded-full border border-slate-300 px-5 py-3 font-semibold text-slate-700 transition hover:border-red-300 hover:text-red-600'>
              Book a service
            </Link>
          </div>
        </div>

        <div className='grid gap-4 md:grid-cols-3'>
          {[
            { title: 'Protected session', description: 'Dashboard routes are now guarded by middleware.' },
            { title: 'Role aware', description: 'Admins and members can be routed to different areas.' },
            { title: 'Logout ready', description: 'Users can sign out from navbar or sidebar.' }
          ].map((item) => (
            <div key={item.title} className='rounded-[28px] bg-white p-6 shadow-sm ring-1 ring-slate-200'>
              <h2 className='text-xl font-bold'>{item.title}</h2>
              <p className='mt-2 text-sm leading-6 text-slate-600'>{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default DashboardPage