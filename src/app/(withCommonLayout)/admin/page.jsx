import Link from 'next/link'

const AdminPage = () => {
  return (
    <section className='relative min-h-screen overflow-hidden bg-slate-950 pt-28 pb-16 text-white'>
      <div className='absolute inset-0 bg-linear-to-br from-slate-950 via-slate-900 to-slate-800'></div>
      <div className='absolute -left-24 top-0 h-80 w-80 rounded-full bg-cyan-500/20 blur-3xl'></div>
      <div className='absolute -right-16 bottom-0 h-96 w-96 rounded-full bg-white/5 blur-3xl'></div>

      <div className='relative max-w-7xl mx-auto px-6'>
        <div className='grid gap-10 lg:grid-cols-[1fr_0.9fr] items-start'>
          <div className='space-y-8'>
            <span className='inline-flex items-center rounded-full border border-cyan-400/20 bg-cyan-500/15 px-4 py-2 text-sm font-semibold uppercase tracking-[0.25em] text-cyan-200'>
              Admin Portal
            </span>

            <div className='space-y-5'>
              <h1 className='text-5xl md:text-7xl font-bold leading-tight'>Secure access for the CarCleanify team.</h1>
              <p className='text-lg md:text-xl text-slate-300 max-w-2xl'>
                Manage bookings, monitor service flow, and keep operations moving from a clean, premium control panel.
              </p>
            </div>

            <div className='grid gap-4 sm:grid-cols-2'>
              {adminBenefits.map((item) => (
                <div key={item.title} className='rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl'>
                  <div className='mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-r from-cyan-500 to-indigo-500 text-white font-bold shadow-lg'>
                    {item.icon}
                  </div>
                  <h2 className='text-xl font-bold text-white mb-2'>{item.title}</h2>
                  <p className='text-sm leading-relaxed text-slate-300'>{item.description}</p>
                </div>
              ))}
            </div>

            <div className='flex flex-wrap gap-4'>
              <Link href='/login?role=admin' className='inline-flex rounded-full bg-cyan-500 px-6 py-3 font-semibold text-white transition hover:bg-cyan-600'>
                Admin login
              </Link>
              <Link href='/dashboard' className='inline-flex rounded-full border border-cyan-400/30 px-6 py-3 font-semibold text-cyan-100 transition hover:border-cyan-300 hover:text-white'>
                Open dashboard
              </Link>
            </div>
          </div>

          <div className='rounded-4xl border border-white/10 bg-white/5 p-5 shadow-2xl backdrop-blur-xl'>
            <div className='rounded-4xl bg-slate-950/70 p-6 md:p-8'>
              <div className='mb-6'>
                <p className='text-sm uppercase tracking-[0.25em] text-slate-400'>Secure access</p>
                <h2 className='text-2xl font-bold text-white mt-2'>Sign in with NextAuth</h2>
              </div>

              <p className='text-sm leading-relaxed text-slate-300'>
                Use the main login screen to authenticate staff or members. This page now acts as a safe landing zone instead of a broken form.
              </p>

              <div className='mt-6 flex flex-col gap-3 sm:flex-row'>
                <Link href='/login' className='inline-flex items-center justify-center rounded-full bg-white px-6 py-3 font-semibold text-slate-950 transition hover:bg-slate-100'>
                  Go to login
                </Link>
                <Link href='/' className='inline-flex items-center justify-center rounded-full border border-white/15 px-6 py-3 font-semibold text-white transition hover:bg-white/5'>
                  Back to home
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default AdminPage