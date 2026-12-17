'use client'

import Link from 'next/link'
import React, { useState, useRef, useEffect } from 'react'
import { ArrowRight, CheckCircle2, ChevronDown, Clock, Headphones, ShieldCheck, Sparkles, Star, Zap } from 'lucide-react'
import BeforeAfterSlider from '@/components/shared/BeforeAfterSlider'
import CarHotspotInspector from '@/components/home/CarHotspotInspector'

const HomePage = () => {
  const [animateStats, setAnimateStats] = useState(false)
  const [displayNumbers, setDisplayNumbers] = useState({ num1: 0, num2: 0, num3: 0 })
  const [activeVideoId, setActiveVideoId] = useState(null)
  const [openFaqIndex, setOpenFaqIndex] = useState(0)
  const statsRef = useRef(null)
  const videoId1 = 'RQ1YwgMtaGo'

  const services = [
    'Exterior Washing',
    'Engine Cleaning',
    'Crystal Shine',
    'Diagnostic Tests',
    'Interior Cleaning'
  ]

  const stats = [
    { number: '5K+', label: 'Happy Customers' },
    { number: '100%', label: 'Satisfaction Rate' },
    { number: '15+', label: 'Years Experience' },
    { number: '24/7', label: 'Customer Support' }
  ]

  const featuredServices = [
    {
      title: 'Exterior Detailing',
      tag: 'Most Requested',
      price: '৳499',
      duration: '30 mins',
      image: 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=1000&q=85',
      desc: 'Restore mirror gloss, lift road film, and finish with pH-neutral snow foam and hand drying.',
      href: '/services/basic-exterior-wash',
      slug: 'basic-exterior-wash'
    },
    {
      title: 'Interior Refresh',
      tag: 'Deep Cabin Care',
      price: '৳699',
      duration: '45 mins',
      image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1000&q=85',
      desc: 'Deep seat vacuuming, UV-safe dashboard conditioning, and crisp cabin sanitization front to back.',
      href: '/services/interior-vacuum-cleaning',
      slug: 'interior-vacuum-cleaning'
    },
    {
      title: 'Ceramic Paint Shield',
      tag: 'Studio Flagship',
      price: '৳7,999',
      duration: '5 hours',
      image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=85',
      desc: 'Hydrophobic SiO2 ceramic protection built for deep gloss, UV defense, and effortless washing.',
      href: '/services/ceramic-coating',
      slug: 'ceramic-coating'
    }
  ]

  const reasons = [
    {
      icon: ShieldCheck,
      title: 'Scratch-Safe Handling',
      desc: 'Plush microfiber towels and pH-balanced formulas protect delicate clear coats and trim.'
    },
    {
      icon: Zap,
      title: 'Precision Turnaround',
      desc: 'Organized studio bays keep your session right on schedule without cutting corners.'
    },
    {
      icon: Headphones,
      title: 'Transparent Concierge',
      desc: 'Real-time booking status updates and clear pricing before work begins.'
    },
    {
      icon: Sparkles,
      title: 'Showroom Results',
      desc: 'Every visit finishes with a multi-point inspection so your car looks sharper than new.'
    }
  ]

  const packages = [
    {
      name: 'Basic Exterior Wash',
      badge: 'Quick Reset',
      price: '৳499',
      duration: '30 mins',
      slug: 'basic-exterior-wash',
      features: ['pH-neutral foam wash', 'Wheel & tire clean', 'Streak-free glass wipe', 'Microfiber hand dry']
    },
    {
      name: 'Premium Full Wash',
      badge: 'Most Popular',
      featured: true,
      price: '৳1,499',
      duration: '90 mins',
      slug: 'premium-full-wash',
      features: ['Complete exterior wash', 'Deep interior vacuum', 'Dashboard UV polish', 'Gloss tire dressing']
    },
    {
      name: 'Ceramic Coating',
      badge: 'Ultimate Shield',
      price: '৳7,999',
      duration: '5 hours',
      slug: 'ceramic-coating',
      features: ['Multi-stage paint prep', 'Hydrophobic SiO2 coat', 'UV & swirl defense', 'Long-term gloss lock']
    }
  ]

  const testimonials = [
    {
      name: 'Rashed Khan',
      role: 'SUV owner',
      quote: 'The finish was better than I expected and the team explained everything clearly.'
    },
    {
      name: 'Nadia Akter',
      role: 'Regular customer',
      quote: 'Booking was easy and the car came back spotless. The service felt very professional.'
    },
    {
      name: 'Imran Hossain',
      role: 'Fleet manager',
      quote: 'They keep our vehicles consistent, clean, and ready without disrupting the schedule.'
    }
  ]

  const faqs = [
    {
      q: 'How long does a service usually take?',
      a: 'Most services take between 30 minutes and 2 hours depending on the package and vehicle condition.'
    },
    {
      q: 'Do you offer premium protection?',
      a: 'Yes, we offer detailing and ceramic coating options for longer-lasting finish protection.'
    },
    {
      q: 'Can I book ahead?',
      a: 'You can book ahead through the booking page and choose a time that works best for you.'
    }
  ]

  // Animation for stats counters
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !animateStats) {
          setAnimateStats(true)
          
          // Counter animation
          let num1 = 0, num2 = 0, num3 = 0
          const interval = setInterval(() => {
            if (num1 < 5) num1++
            if (num2 < 100) num2 += 10
            if (num3 < 15) num3++
            
            setDisplayNumbers({ num1, num2, num3 })
            
            if (num1 >= 5 && num2 >= 100 && num3 >= 15) {
              clearInterval(interval)
            }
          }, 50)
        }
      },
      { threshold: 0.3 }
    )

    if (statsRef.current) {
      observer.observe(statsRef.current)
    }

    return () => {
      if (statsRef.current) {
        observer.unobserve(statsRef.current)
      }
    }
  }, [animateStats])

  return (
    <>
      <style>{`
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .scrolling-container {
          animation: scroll 30s linear infinite;
        }
        @keyframes countUp {
          0% {
            transform: scale(0.8);
            opacity: 0.5;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
        .stat-number {
          animation: countUp 0.5s ease-out forwards;
        }
      `}</style>
      
      {/* Hero Section */}
<section className="relative h-screen w-full overflow-hidden">
  {/* Background Video */}
  <video
    autoPlay
    loop
    muted
    playsInline
    className="absolute inset-0 h-full w-full object-cover"
  >
    <source src="/car.mp4" type="video/mp4" />
  </video>

  {/* Overlay */}
  <div className="absolute inset-0 bg-black/30" />

  {/* Gradient Overlay */}
  <div className="absolute inset-0 bg-gradient-to-r from-black/5 via-black/20 to-transparent" />

  {/* Content */}
  <div className="relative z-10 max-w-7xl mx-auto px-6 h-full flex items-center">
    <div className="max-w-3xl">
      {/* Badge */}
      <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 px-5 py-2 rounded-full mb-6">
        <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
        <p className="text-white text-sm font-medium tracking-wide">
           Car Detailing Service         
        </p>
      </div>
          
      {/* Heading */}
      <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold text-white leading-tight mb-6">
         Car Wash <br />
        <span className="text-red-500">& Detailing Service</span>                    
      </h1>

      {/* Description */}
      <p className="text-gray-300 text-lg md:text-xl leading-relaxed max-w-2xl mb-10">
        Experience high-quality car cleaning and detailing with modern                          
        technology, expert care, and fast service that keeps your vehicle                     
        shining like brand new.
      </p>

      {/* Buttons */}
      <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center mb-14">
        <button className="bg-red-500 hover:bg-red-600 text-white font-semibold py-4 px-8 rounded-xl transition duration-300 hover:scale-105 shadow-lg shadow-red-500/30">
          Book Appointment
        </button>

        <button className="border border-white/30 hover:border-white text-white py-4 px-8 rounded-xl backdrop-blur-md bg-white/10 transition duration-300 hover:bg-white hover:text-black">
          Explore Services
        </button>
      </div>

      {/* Bottom Info */}
      <div className="flex flex-col sm:flex-row gap-8 items-start sm:items-center">
        {/* Rating */}
        <div className="flex items-center gap-4">
          <div className="flex gap-1">
            {[...Array(5)].map((_, i) => (
              <svg
                key={i}
                className="w-5 h-5 fill-yellow-400"
                viewBox="0 0 24 24"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            ))}
          </div>

          <div>
            <p className="text-white font-semibold">200+ Happy Clients</p>
            <p className="text-gray-400 text-sm">Top Rated Service</p>
          </div>
        </div>

        {/* Divider */}
        <div className="hidden sm:block w-px h-12 bg-white/20" />

        {/* Contact */}
        <div className="flex items-center gap-4">
          <div className="bg-red-500 p-3 rounded-full">
            <svg
              className="w-5 h-5 text-white"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
            </svg>
          </div>

          <div>
            <p className="text-gray-400 text-sm">Call Anytime</p>
            <p className="text-white text-xl font-bold">
              +880 1812-456789
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>

  {/* Scroll Down */}
  <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20">
    <div className="w-8 h-14 border-2 border-white/40 rounded-full flex justify-center">
      <div className="w-2 h-2 bg-white rounded-full mt-3 animate-bounce"></div>
    </div>
  </div>
</section>

      {/* Scrolling Services Section */}
      <div className='w-full bg-gray-900 py-8 overflow-hidden'>
        <div className='scrolling-container flex whitespace-nowrap'>
          {/* Original Services */}
          {services.map((service, index) => (
            <div key={`original-${index}`} className='flex items-center gap-8 px-8 min-w-max'>
              <span className='text-white font-semibold text-lg'>{service}</span>
              {index < services.length - 1 && (
                <svg className='w-6 h-6 text-red-500 flex-shrink-0' fill='currentColor' viewBox='0 0 24 24'>
                  <path d='M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z'/>
                </svg>
              )}
            </div>
          ))}
          
          {/* Duplicate for seamless loop */}
          {services.map((service, index) => (
            <div key={`duplicate-${index}`} className='flex items-center gap-8 px-8 min-w-max'>
              <span className='text-white font-semibold text-lg'>{service}</span>
              {index < services.length - 1 && (
                <svg className='w-6 h-6 text-red-500 flex-shrink-0' fill='currentColor' viewBox='0 0 24 24'>
                  <path d='M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z'/>
                </svg>
              )}
            </div>
          ))}
        </div>
      </div>


      {/* About Us Section */}
      <section className='py-20 px-6 bg-white'>
        <div className='max-w-7xl mx-auto'>
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-12 items-center'>
            
            {/* Left Side - Smooth Before and After Comparison Slider */}
            <BeforeAfterSlider
              beforeSrc='/car2.png'
              afterSrc='/car1.png'
              beforeAlt='Before - Dirty Car'
              afterAlt='After - Clean Car'
            />

            {/* Right Side - Content */}
            <div>
              {/* Label */}
              <p className='text-red-500 font-bold text-sm mb-4 tracking-widest'>[ ABOUT US ]</p>
              
              {/* Heading */}
              <h2 className='text-4xl font-bold text-gray-900 mb-6 leading-tight'>
                Professional Car Cleaning You Can Trust
              </h2>
              
              {/* Description */}
              <p className='text-gray-600 text-lg mb-8 leading-relaxed'>
                Booking a car wash has become increasingly convenient, with various options available to suit different preferences.
              </p>

              {/* Features */}
              <div className='space-y-4 mb-8'>
                <div className='flex items-start gap-3'>
                  <svg className='w-6 h-6 text-red-500 flex-shrink-0 mt-1' fill='currentColor' viewBox='0 0 24 24'>
                    <path d='M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z'/>
                  </svg>
                  <p className='text-gray-700'>Specialized treatments like ceramic coatings.</p>
                </div>
                
                <div className='flex items-start gap-3'>
                  <svg className='w-6 h-6 text-red-500 flex-shrink-0 mt-1' fill='currentColor' viewBox='0 0 24 24'>
                    <path d='M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z'/>
                  </svg>
                  <p className='text-gray-700'>They may also state their mission to provide the best car care services.</p>
                </div>
                
                <div className='flex items-start gap-3'>
                  <svg className='w-6 h-6 text-red-500 flex-shrink-0 mt-1' fill='currentColor' viewBox='0 0 24 24'>
                    <path d='M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z'/>
                  </svg>
                  <p className='text-gray-700'>This can build trust and confidence in their services.</p>
                </div>
              </div>

              {/* Buttons and Contact */}
              <div className='flex flex-col sm:flex-row gap-6 items-start sm:items-center'>
                <Link href='/about' className='inline-flex items-center justify-center bg-black hover:bg-red-500 text-white font-bold py-3 px-8 rounded-full transition'>
                  READ MORE
                </Link>
                
                <div className='flex items-center gap-3 ml-4'>
                  <div className='w-12 h-12 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0'>
                    <svg className='w-6 h-6 text-white' fill='currentColor' viewBox='0 0 24 24'>
                      <path d='M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z'/>
                    </svg>
                  </div>
                  <div>
                    <p className='text-gray-500 text-sm font-semibold'>CALL FOR INQUIRY</p>
                    <p className='text-gray-900 text-xl font-bold'>+880 1812-456789</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      
      {/* Stats Section */}
      <section ref={statsRef} className='py-20 px-6 bg-gradient-to-r from-gray-900 to-gray-800'>
        <div className='max-w-7xl mx-auto'>
          <h2 className='text-4xl font-bold text-white text-center mb-16'>Our Achievements</h2>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8'>
            {stats.map((stat, index) => (
              <div key={index} className='text-center'>
                <div className='stat-number text-5xl lg:text-6xl font-bold text-red-500 mb-2'>
                  {index === 0 ? `${displayNumbers.num1}K+` : index === 1 ? `${displayNumbers.num2}%` : index === 2 ? `${displayNumbers.num3}+` : stat.number}
                </div>
                <p className='text-xl text-gray-300'>{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

   

      {/* Our Process Section */}
      <section 
        className='py-20 px-6 relative'
        style={{
          backgroundImage: 'url(/pro.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed'
        }}
      >
        {/* Dark Overlay */}
        <div className='absolute inset-0 '></div>
        
        <div className='max-w-7xl mx-auto relative z-10'>
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-16 items-center'>
            {/* Left - Content */}
            <div>
              <p className='text-red-500 font-bold text-lg mb-4'>OUR PROCESS</p>
              <h2 className='text-4xl lg:text-5xl font-bold text-white mb-8 leading-tight'>
                Easy and sure process towards clean cars
              </h2>
              <p className='text-gray-300 text-lg mb-12 leading-relaxed'>
                There are many variations passages of Lorem Ipsum available, but the main majority have suffered alteration.
              </p>

              {/* Process Steps */}
              <div className='space-y-8'>
                {[
                  {
                    num: '01',
                    title: 'Book an appointment',
                    desc: 'Schedule your car service at a convenient time.'
                  },
                  {
                    num: '02',
                    title: 'Deliver car on schedule',
                    desc: 'Bring your car in at the appointed time.'
                  },
                  {
                    num: '03',
                    title: 'Receive serviced car',
                    desc: 'Pick up your car after it’s fully serviced.'
                  }
                ].map((step, index) => (
                  <div key={index} className='flex gap-6'>
                    <div className='w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center flex-shrink-0 border-2 border-red-500'>
                      <span className='text-2xl font-bold text-red-500'>{step.num}</span>
                    </div>
                    <div>
                      <h3 className='text-xl font-bold text-white mb-2'>{step.title}</h3>
                      <p className='text-gray-400'>{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right - Image */}
            <div className='relative'>
              <img
                src='https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8Y2FyJTIwd2FzaHxlbnwwfHwwfHx8MA%3D%3D'
                alt='Car Washing Process'
                className='rounded-xl shadow-2xl w-full h-[500px] mt-18'
              />
              {/* Play Button */}
              <div className='absolute inset-0 flex items-center justify-center'>
                <button 
                  onClick={() => setActiveVideoId(videoId1)}
                  className='w-20 h-20 mt-15 bg-white rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition transform'
                >
                  <svg className='w-8 h-8 text-red-500 ml-1' fill='currentColor' viewBox='0 0 24 24'>
                    <path d='M8 5v14l11-7z'/>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Services Section — 2026 Studio Bento */}
      <section className='bg-white py-24 px-6'>
        <div className='mx-auto max-w-7xl'>
          <div className='mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between'>
            <div className='max-w-2xl'>
              <span className='inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.22em] text-red-600'>
                <Sparkles size={13} />
                Featured Services
              </span>
              <h2 className='mt-4 text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-5xl'>
                Choose the right studio care for your vehicle
              </h2>
            </div>
            <Link
              href='/services'
              className='inline-flex w-fit items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-800 transition hover:border-slate-950 hover:bg-slate-950 hover:text-white'
            >
              View all services
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className='grid gap-7 md:grid-cols-2 lg:grid-cols-3'>
            {featuredServices.map((service) => (
              <article
                key={service.title}
                className='group flex flex-col overflow-hidden rounded-[30px] border border-slate-200/90 bg-slate-50 shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:border-red-200 hover:bg-white hover:shadow-2xl'
              >
                <Link href={service.href} className='relative h-56 overflow-hidden bg-slate-200'>
                  <img
                    src={service.image}
                    alt={service.title}
                    className='h-full w-full object-cover transition duration-700 group-hover:scale-105'
                    onError={(e) => {
                      e.currentTarget.src = '/car1.png'
                    }}
                  />
                  <div className='absolute inset-0 bg-linear-to-t from-black/65 via-black/15 to-transparent' />
                  <span className='absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-900 shadow'>
                    {service.tag}
                  </span>
                  <div className='absolute bottom-4 left-4 right-4 flex items-center justify-between text-white'>
                    <span className='inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold backdrop-blur-md'>
                      <Clock size={12} className='text-red-400' />
                      {service.duration}
                    </span>
                    <span className='rounded-xl bg-white px-3 py-1 text-sm font-black text-slate-950 shadow'>
                      {service.price}
                    </span>
                  </div>
                </Link>

                <div className='flex flex-1 flex-col p-6'>
                  <h3 className='text-2xl font-black text-slate-950 transition group-hover:text-red-600'>
                    {service.title}
                  </h3>
                  <p className='mt-2.5 flex-1 text-sm leading-relaxed text-slate-600'>
                    {service.desc}
                  </p>
                  <div className='mt-6 flex items-center gap-3 border-t border-slate-200/70 pt-5'>
                    <Link
                      href={service.href}
                      className='inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-slate-950 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-600'
                    >
                      Details
                      <ArrowRight size={14} />
                    </Link>
                    <Link
                      href={`/services/booking?service=${service.slug}`}
                      className='inline-flex items-center justify-center rounded-full border border-slate-300 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-800 transition hover:border-red-500 hover:text-red-600'
                    >
                      Book
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive 360° Vehicle Zone Inspector */}
      <CarHotspotInspector />

      {/* Why Choose Us Section — 2026 Bento Grid */}
      <section className='border-y border-slate-200/80 bg-[#f4f6fa] py-24 px-6'>
        <div className='mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]'>
          <div>
            <span className='inline-flex rounded-full bg-red-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.22em] text-red-600'>
              Why Choose Us
            </span>
            <h2 className='mt-4 text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-5xl'>
              Built for drivers who value spotless craft
            </h2>
            <p className='mt-5 text-base leading-relaxed text-slate-600 sm:text-lg'>
              Our studio combines trained technicians, real-time digital booking, and swirl-free detailing products so every visit feels effortless.
            </p>
            <div className='mt-8 flex flex-wrap gap-3'>
              <Link
                href='/services/booking'
                className='inline-flex items-center gap-2 rounded-full bg-linear-to-r from-red-600 to-orange-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-500/20 transition hover:opacity-95'
              >
                Book Appointment
                <ArrowRight size={15} />
              </Link>
              <Link
                href='/contact'
                className='inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-7 py-3.5 text-sm font-semibold text-slate-800 transition hover:border-slate-950'
              >
                Talk to the team
              </Link>
            </div>
          </div>

          <div className='grid gap-5 sm:grid-cols-2'>
            {reasons.map((reason, index) => {
              const Icon = reason.icon
              return (
                <div
                  key={reason.title}
                  className='rounded-[28px] border border-slate-200/90 bg-white p-6 shadow-xs transition hover:-translate-y-1 hover:shadow-lg'
                >
                  <div className='mb-4 flex items-center justify-between'>
                    <div className='flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br from-red-500 to-orange-500 text-white shadow-md shadow-red-500/20'>
                      <Icon size={20} />
                    </div>
                    <span className='text-xs font-black tracking-widest text-slate-300'>0{index + 1}</span>
                  </div>
                  <h3 className='text-lg font-black text-slate-950'>{reason.title}</h3>
                  <p className='mt-2 text-sm leading-relaxed text-slate-600'>{reason.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Packages Section — 2026 Obsidian Studio Pricing */}
      <section className='relative overflow-hidden bg-[#090c14] py-24 px-6 text-white'>
        <div className='pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_center,_rgba(239,68,68,0.18),_transparent_45%)]' />
        <div className='pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:48px_48px]' />

        <div className='relative mx-auto max-w-7xl'>
          <div className='mx-auto mb-14 max-w-2xl text-center'>
            <span className='inline-flex items-center gap-1.5 rounded-full border border-red-400/25 bg-red-500/10 px-4 py-1 text-xs font-bold uppercase tracking-[0.25em] text-red-300'>
              Packages
            </span>
            <h2 className='mt-4 text-3xl font-black tracking-tight sm:text-5xl'>
              Transparent pricing for every level of care
            </h2>
            <p className='mt-4 text-base text-slate-300 sm:text-lg'>
              Select a studio package and reserve your bay slot in seconds.
            </p>
          </div>

          <div className='grid gap-6 lg:grid-cols-3'>
            {packages.map((pkg) => (
              <div
                key={pkg.name}
                className={`relative flex flex-col rounded-[32px] border p-8 backdrop-blur-xl transition duration-300 hover:-translate-y-1.5 ${
                  pkg.featured
                    ? 'border-red-500/60 bg-linear-to-b from-white/[0.10] to-red-500/[0.06] shadow-[0_25px_70px_rgba(239,68,68,0.18)]'
                    : 'border-white/10 bg-white/[0.04]'
                }`}
              >
                <div className='flex items-center justify-between gap-2'>
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
                      pkg.featured ? 'bg-red-500 text-white' : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {pkg.badge}
                  </span>
                  <span className='inline-flex items-center gap-1 text-xs text-slate-400'>
                    <Clock size={12} /> {pkg.duration}
                  </span>
                </div>

                <h3 className='mt-5 text-2xl font-black text-white'>{pkg.name}</h3>
                <div className='mt-3 text-4xl font-black text-white sm:text-5xl'>{pkg.price}</div>

                <div className='my-7 flex-1 space-y-3 border-t border-white/10 pt-6'>
                  {pkg.features.map((feature) => (
                    <div key={feature} className='flex items-center gap-3 text-sm text-slate-200'>
                      <CheckCircle2 size={16} className='shrink-0 text-emerald-400' />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                <Link
                  href={`/services/booking?service=${pkg.slug}`}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold transition ${
                    pkg.featured
                      ? 'bg-linear-to-r from-red-600 to-orange-500 text-white shadow-lg shadow-red-950/50 hover:opacity-95'
                      : 'bg-white text-slate-950 hover:bg-slate-200'
                  }`}
                >
                  Book this package
                  <ArrowRight size={15} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section — Verified Customer Proof */}
      <section className='bg-white py-24 px-6'>
        <div className='mx-auto max-w-7xl'>
          <div className='mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between'>
            <div className='max-w-2xl'>
              <span className='inline-flex rounded-full bg-amber-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.22em] text-amber-700'>
                Testimonials
              </span>
              <h2 className='mt-4 text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-5xl'>
                Trusted by daily drivers and fleet owners
              </h2>
            </div>
            <p className='max-w-md text-base leading-relaxed text-slate-600'>
              Real experiences from car owners who brought their vehicles in for wash, detailing, and ceramic protection.
            </p>
          </div>

          <div className='grid gap-6 lg:grid-cols-3'>
            {testimonials.map((testimonial) => (
              <div
                key={testimonial.name}
                className='flex flex-col justify-between rounded-[30px] border border-slate-200/90 bg-slate-50 p-7 shadow-xs transition hover:-translate-y-1 hover:bg-white hover:shadow-lg'
              >
                <div>
                  <div className='mb-4 flex gap-1 text-amber-400'>
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={16} className='fill-amber-400 text-amber-400' />
                    ))}
                  </div>
                  <p className='text-base leading-relaxed text-slate-700'>“{testimonial.quote}”</p>
                </div>

                <div className='mt-7 flex items-center gap-3 border-t border-slate-200/70 pt-5'>
                  <div className='flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-xs font-black text-white'>
                    {testimonial.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </div>
                  <div>
                    <p className='text-sm font-bold text-slate-950'>{testimonial.name}</p>
                    <p className='text-xs text-slate-500'>{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive FAQ + Split Booking Studio CTA */}
      <section className='border-t border-slate-200 bg-[#f4f6fa] py-24 px-6'>
        <div className='mx-auto grid max-w-7xl items-start gap-8 lg:grid-cols-[1.05fr_0.95fr]'>
          <div className='rounded-[32px] border border-slate-200/90 bg-white p-7 shadow-xs sm:p-9'>
            <span className='inline-flex rounded-full bg-red-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.22em] text-red-600'>
              Quick Answers
            </span>
            <h2 className='mt-3 text-3xl font-black tracking-tight text-slate-950'>
              Common questions before booking
            </h2>

            <div className='mt-6 space-y-3'>
              {faqs.map((item, idx) => {
                const isOpen = openFaqIndex === idx
                return (
                  <div
                    key={item.q}
                    className='overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70 transition'
                  >
                    <button
                      type='button'
                      onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                      className='flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-bold text-slate-950'
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        size={18}
                        className={`shrink-0 text-slate-500 transition-transform duration-300 ${
                          isOpen ? 'rotate-180 text-red-500' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className='border-t border-slate-200/70 bg-white px-5 py-4 text-sm leading-relaxed text-slate-600'>
                        {item.a}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          <div className='relative overflow-hidden rounded-[32px] border border-slate-800 bg-[#090c14] p-8 text-white shadow-2xl sm:p-10'>
            <div className='pointer-events-none absolute -right-12 -top-12 h-60 w-60 rounded-full bg-red-600/20 blur-[80px]' />
            <div className='relative z-10'>
              <span className='inline-flex items-center gap-1.5 rounded-full border border-red-400/25 bg-red-500/15 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.22em] text-red-200'>
                <Sparkles size={12} /> Ready to Book
              </span>
              <h2 className='mt-5 text-3xl font-black leading-tight sm:text-4xl'>
                Schedule your next clean in a few clicks
              </h2>
              <p className='mt-4 text-base leading-relaxed text-slate-300'>
                Choose your detailing package, lock in an arrival slot, and track live progress from your dashboard.
              </p>

              <div className='mt-7 grid gap-3 sm:grid-cols-2'>
                <div className='rounded-2xl border border-white/10 bg-white/[0.05] p-4'>
                  <p className='text-xs font-bold uppercase tracking-[0.2em] text-red-300'>Support</p>
                  <p className='mt-1 text-sm font-semibold text-white'>Fast response team</p>
                </div>
                <div className='rounded-2xl border border-white/10 bg-white/[0.05] p-4'>
                  <p className='text-xs font-bold uppercase tracking-[0.2em] text-red-300'>Timing</p>
                  <p className='mt-1 text-sm font-semibold text-white'>Flexible 9 AM – 5 PM slots</p>
                </div>
              </div>

              <div className='mt-8 flex flex-col gap-3 sm:flex-row'>
                <Link
                  href='/services/booking'
                  className='inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-linear-to-r from-red-600 to-orange-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-950/40 transition hover:opacity-95'
                >
                  Book Now
                  <ArrowRight size={15} />
                </Link>
                <Link
                  href='/ai-advisor'
                  className='inline-flex items-center justify-center rounded-full border border-amber-400/35 bg-amber-400/15 px-6 py-3.5 text-sm font-bold text-amber-200 transition hover:bg-amber-400 hover:text-slate-950'
                >
                  AI Detailing Advisor
                </Link>
                <Link
                  href='/contact'
                  className='inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10'
                >
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* YouTube Video Modal */}
      {activeVideoId && (
        <div className='fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4'>
          <div className='relative w-full max-w-4xl'>
            {/* Close Button */}
            <button
              onClick={() => setActiveVideoId(null)}
              className='absolute -top-10 right-0 text-white text-3xl font-bold hover:text-red-500 transition'
            >
              ✕
            </button>
            
            {/* Video Container */}
            <div className='w-full aspect-video bg-black rounded-lg overflow-hidden'>
              <iframe
                width='100%'
                height='100%'
                src={`https://www.youtube.com/embed/${activeVideoId}?autoplay=1`}
                title='Car Washing Video'
                frameBorder='0'
                allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture'
                allowFullScreen
              ></iframe>
            </div>
          </div>
        </div>
      )}

    </>
  )
}

export default HomePage