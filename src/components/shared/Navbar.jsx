'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'
import { ShoppingBag } from 'lucide-react'
import { useCart } from '@/context/CartContext'

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false)
  const [openDropdown, setOpenDropdown] = useState(null)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const pathname = usePathname()
  const { data: session, status } = useSession()
  const { cartCount, setDrawerOpen } = useCart()

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true)
      } else {
        setIsScrolled(false)
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const servicesMenuItems = [
    { label: 'Service Details', href: '/services' },
    { label: 'Service Booking Form', href: '/services/booking' },
    { label: 'AI Detailing Advisor', href: '/ai-advisor' }
  ]

  const pagesMenuItems = [
    { label: 'About Us', href: '/about' },
    { label: 'Our Team', href: '/team' },
    { label: 'Team Details', href: '/team-details' },
    { label: 'Our Pricing', href: '/pricing' },
    { label: 'History', href: '/history' },
    { label: 'FAQ', href: '/faq' }
  ]

  const toggleDropdown = (menu) => {
    setOpenDropdown(openDropdown === menu ? null : menu)
  }

  const isContactPage = pathname === '/contact'
  const isSolidNavbar = isScrolled || pathname?.startsWith('/payment')
  const isAuthenticated = status === 'authenticated'

  const contactLinkClass = 'font-semibold hover:text-red-500 transition text-sm xl:text-base'
  const loginButtonClass = `inline-flex items-center justify-center rounded-full border px-5 py-2.5 text-sm font-semibold transition ${isSolidNavbar ? 'border-slate-300 text-slate-900 hover:border-red-500 hover:text-red-500' : 'border-white/30 text-white hover:border-red-400 hover:text-red-200'}`
  const logoutButtonClass = `inline-flex items-center justify-center rounded-full border px-5 py-2.5 text-sm font-semibold transition ${isSolidNavbar ? 'border-slate-300 text-slate-900 hover:border-red-500 hover:text-red-500' : 'border-white/30 text-white hover:border-red-400 hover:text-red-200'}`
  const mobileContactLinkClass = 'block px-4 py-2 hover:text-red-500 transition'
  const mobileLoginLinkClass = 'block px-4 py-2 font-semibold hover:text-red-500 transition'
  const mobileLogoutLinkClass = 'block w-full px-4 py-2 text-left font-semibold hover:text-red-500 transition'

  const renderCartButton = (compact = false) => (
    <button
      type='button'
      onClick={() => setDrawerOpen(true)}
      aria-label='Open saved cart'
      className={`relative inline-flex items-center justify-center rounded-full border ${compact ? 'p-2' : 'p-2.5'} transition ${
        isSolidNavbar
          ? 'border-slate-300 text-slate-900 hover:border-red-500 hover:text-red-500'
          : 'border-white/30 text-white hover:border-red-400 hover:text-red-200'
      }`}
    >
      <ShoppingBag size={18} />
      {cartCount > 0 && (
        <span className='absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white shadow'>
          {cartCount}
        </span>
      )}
    </button>
  )

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isSolidNavbar ? 'bg-white shadow-lg' : 'bg-transparent'
    }`}>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 py-4'>
        <div className='flex justify-between items-center'>
          {/* Logo */}
          <Link href='/' className='flex items-center gap-2 shrink-0'>
            <img
              src='/logo.png'
              alt='Logo'
              className='w-22 h-22 object-contain'
            />
            <span className={`text-xl sm:text-2xl font-bold ${isSolidNavbar ? 'text-gray-900' : 'text-white'}`}>
              CarCleanify
            </span>
          </Link>

          {/* Desktop Menu Items */}
          <div className={`hidden lg:flex items-center gap-4 xl:gap-7 ${isSolidNavbar ? 'text-gray-900' : 'text-white'}`}>
            <Link href='/' className='font-semibold hover:text-red-500 transition text-sm xl:text-base'>Home</Link>

            {/* Services Dropdown */}
            <div className='relative group'>
              <button
                className='font-semibold hover:text-red-500 transition text-sm xl:text-base flex items-center gap-1'
              >
                Services
                <svg className='w-4 h-4 transition-transform group-hover:rotate-180' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M19 14l-7 7m0 0l-7-7m7 7V3' />
                </svg>
              </button>
              <div className='absolute left-0 mt-0 w-48 bg-white text-gray-900 shadow-xl rounded-md opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 py-2'>
                {servicesMenuItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className='block px-4 py-2 hover:bg-red-50 hover:text-red-500 transition'
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Pages Dropdown */}
            <div className='relative group'>
              <button
                className='font-semibold hover:text-red-500 transition text-sm xl:text-base flex items-center gap-1'
              >
                Pages
                <svg className='w-4 h-4 transition-transform group-hover:rotate-180' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M19 14l-7 7m0 0l-7-7m7 7V3' />
                </svg>
              </button>
              <div className='absolute left-0 mt-0 w-48 bg-white text-gray-900 shadow-xl rounded-md opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 py-2'>
                {pagesMenuItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className='block px-4 py-2 hover:bg-red-50 hover:text-red-500 transition'
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <Link href='/shop' className='font-semibold hover:text-red-500 transition text-sm xl:text-base'>Shop</Link>
            <Link href='/blog' className='font-semibold hover:text-red-500 transition text-sm xl:text-base'>Blog</Link>
            {isContactPage ? (
              <span className={`${contactLinkClass} text-red-500`} aria-current='page'>Contact</span>
            ) : (
              <Link href='/contact' className={contactLinkClass}>Contact</Link>
            )}

            {isAuthenticated ? (
              <>
                <Link
                  href={session?.user?.role === 'admin' ? '/admin' : '/dashboard'}
                  className='font-semibold hover:text-red-500 transition text-sm xl:text-base'
                >
                  Dashboard
                </Link>
                {renderCartButton()}
                <button type='button' onClick={() => signOut({ callbackUrl: '/login' })} className={logoutButtonClass}>
                  Logout
                </button>
              </>
            ) : (
              <>
                {renderCartButton()}
                <Link href='/login' className={loginButtonClass}>Login</Link>
              </>
            )}
          </div>

          {/* Mobile Actions */}
          <div className='flex items-center gap-3 lg:hidden'>
            {renderCartButton(true)}

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label='Toggle mobile menu'
            >
              <svg className={`w-6 h-6 ${isSolidNavbar ? 'text-gray-900' : 'text-white'}`} fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d={isMobileMenuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className={`lg:hidden mt-4 pb-4 space-y-2 ${isSolidNavbar ? 'text-gray-900' : 'text-white'}`}>
            <Link href='/' className='block px-4 py-2 hover:text-red-500 transition' onClick={() => setIsMobileMenuOpen(false)}>Home</Link>

            {/* Mobile Services Dropdown */}
            <div>
              <button
                onClick={() => toggleDropdown('services')}
                className='w-full text-left px-4 py-2 hover:text-red-500 transition flex items-center justify-between'
              >
                Services
                <svg className={`w-4 h-4 transition-transform ${openDropdown === 'services' ? 'rotate-180' : ''}`} fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M19 14l-7 7m0 0l-7-7m7 7V3' />
                </svg>
              </button>
              {openDropdown === 'services' && (
                <div className='bg-red-50 bg-opacity-10 pl-4'>
                  {servicesMenuItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className='block px-4 py-2 hover:text-red-500 transition text-sm'
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Mobile Pages Dropdown */}
            <div>
              <button
                onClick={() => toggleDropdown('pages')}
                className='w-full text-left px-4 py-2 hover:text-red-500 transition flex items-center justify-between'
              >
                Pages
                <svg className={`w-4 h-4 transition-transform ${openDropdown === 'pages' ? 'rotate-180' : ''}`} fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M19 14l-7 7m0 0l-7-7m7 7V3' />
                </svg>
              </button>
              {openDropdown === 'pages' && (
                <div className='bg-red-50 bg-opacity-10 pl-4'>
                  {pagesMenuItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className='block px-4 py-2 hover:text-red-500 transition text-sm'
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link href='/shop' className='block px-4 py-2 hover:text-red-500 transition' onClick={() => setIsMobileMenuOpen(false)}>Shop</Link>
            <Link href='/blog' className='block px-4 py-2 hover:text-red-500 transition' onClick={() => setIsMobileMenuOpen(false)}>Blog</Link>
            {isContactPage ? (
              <span className={`${mobileContactLinkClass} text-red-500`} aria-current='page'>Contact</span>
            ) : (
              <Link href='/contact' className={mobileContactLinkClass} onClick={() => setIsMobileMenuOpen(false)}>Contact</Link>
            )}
            {isAuthenticated ? (
              <>
                <Link
                  href={session?.user?.role === 'admin' ? '/admin' : '/dashboard'}
                  className='block px-4 py-2 font-semibold hover:text-red-500 transition'
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <button
                  type='button'
                  className={mobileLogoutLinkClass}
                  onClick={() => {
                    setIsMobileMenuOpen(false)
                    signOut({ callbackUrl: '/login' })
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <Link href='/login' className={mobileLoginLinkClass} onClick={() => setIsMobileMenuOpen(false)}>Login</Link>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar
