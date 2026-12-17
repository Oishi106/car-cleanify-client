'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, BookOpen, Clock, Search, Sparkles } from 'lucide-react'
import { blogCategories, blogPosts } from '@/data/blogPosts'

const fallbackBlogImage = '/car1.png'

const BlogPage = () => {
  const [activeCategory, setActiveCategory] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')

  const featuredPost = useMemo(
    () => blogPosts.find((post) => post.featured) || blogPosts[0],
    []
  )

  const filteredPosts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    return blogPosts.filter((post) => {
      const matchesCat = activeCategory === 'All' || post.category === activeCategory
      const matchesQuery =
        !query ||
        post.title.toLowerCase().includes(query) ||
        post.excerpt.toLowerCase().includes(query) ||
        post.category.toLowerCase().includes(query)
      return matchesCat && matchesQuery
    })
  }, [activeCategory, searchTerm])

  const showSpotlight = activeCategory === 'All' && !searchTerm.trim() && featuredPost
  const gridPosts = showSpotlight
    ? filteredPosts.filter((post) => post.slug !== featuredPost.slug)
    : filteredPosts

  return (
    <>
      {/* Signature Full-Bleed Hero Section */}
      <div
        className='relative flex min-h-[60vh] w-full items-center pt-24 pb-14'
        style={{
          backgroundImage: 'url(/abouthero.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className='absolute inset-0 bg-black/55' />
        <div className='relative z-10 mx-auto w-full max-w-7xl px-6'>
          <div className='max-w-2xl'>
            <span className='mb-4 inline-flex items-center gap-1.5 rounded-full bg-red-500 px-4 py-1 text-xs font-bold uppercase tracking-[0.2em] text-white'>
              <BookOpen size={13} />
              Detailing Journal
            </span>
            <h1 className='mb-5 text-5xl font-bold leading-tight text-white lg:text-6xl'>
              Car Care Blog
            </h1>
            <div className='mb-5 h-1 w-20 bg-red-500' />
            <p className='text-lg leading-relaxed text-gray-200'>
              Practical maintenance guides, paint protection tips, and studio insights to keep your vehicle spotless every day.
            </p>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <section className='sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur-xl'>
        <div className='mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4'>
          <div className='overflow-x-auto pb-1 sm:pb-0'>
            <div className='flex min-w-max gap-2'>
              {blogCategories.map((category) => (
                <button
                  key={category}
                  type='button'
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                    activeCategory === category
                      ? 'border-red-500 bg-red-500 text-white shadow-sm'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-red-300 hover:text-red-600'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className='relative w-full sm:w-64'>
            <Search size={15} className='absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400' />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder='Search guides...'
              className='w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-9 pr-4 text-sm text-slate-900 outline-none focus:border-red-500 focus:bg-white'
            />
          </div>
        </div>
      </section>

      {/* Editorial Body */}
      <section className='bg-[#f4f6fa] py-16'>
        <div className='mx-auto max-w-7xl space-y-12 px-6'>
          {/* Featured Article Spotlight */}
          {showSpotlight && (
            <article className='grid overflow-hidden rounded-[32px] border border-slate-200/80 bg-white shadow-sm transition hover:shadow-xl lg:grid-cols-[1.15fr_0.85fr]'>
              <Link href={`/blog/${featuredPost.slug}`} className='relative min-h-[300px] overflow-hidden bg-slate-100'>
                <img
                  src={featuredPost.image || fallbackBlogImage}
                  alt={featuredPost.title}
                  className='h-full w-full object-cover transition duration-700 hover:scale-105'
                  onError={(e) => {
                    e.currentTarget.src = fallbackBlogImage
                  }}
                />
                <span className='absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-red-500 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white shadow'>
                  <Sparkles size={12} />
                  Featured Guide
                </span>
              </Link>

              <div className='flex flex-col justify-between p-8 md:p-10'>
                <div>
                  <div className='mb-4 flex flex-wrap items-center gap-3 text-xs font-bold'>
                    <span className='rounded-full bg-red-50 px-3 py-1 uppercase tracking-wider text-red-600'>
                      {featuredPost.category}
                    </span>
                    <span className='inline-flex items-center gap-1 text-slate-500'>
                      <Clock size={13} />
                      {featuredPost.readTime}
                    </span>
                    <span className='text-slate-400'>{featuredPost.publishedAt}</span>
                  </div>

                  <Link href={`/blog/${featuredPost.slug}`}>
                    <h2 className='text-2xl font-black leading-snug text-slate-950 transition hover:text-red-600 sm:text-3xl'>
                      {featuredPost.title}
                    </h2>
                  </Link>

                  <p className='mt-4 text-sm leading-relaxed text-slate-600 sm:text-base'>
                    {featuredPost.excerpt}
                  </p>
                </div>

                <div className='mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5'>
                  <div className='flex items-center gap-3'>
                    <div className='flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-xs font-black text-white'>
                      {featuredPost.author.initials}
                    </div>
                    <div>
                      <p className='text-sm font-bold text-slate-950'>{featuredPost.author.name}</p>
                      <p className='text-xs text-slate-500'>{featuredPost.author.role}</p>
                    </div>
                  </div>

                  <Link
                    href={`/blog/${featuredPost.slug}`}
                    className='inline-flex items-center gap-2 rounded-full bg-slate-950 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-600'
                  >
                    Read More
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </article>
          )}

          {/* Articles Grid */}
          {gridPosts.length === 0 ? (
            <div className='rounded-[32px] border border-dashed border-slate-300 bg-white p-14 text-center'>
              <h3 className='text-xl font-black text-slate-900'>No matching articles</h3>
              <p className='mt-2 text-sm text-slate-500'>Try clearing your search or selecting another category.</p>
            </div>
          ) : (
            <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
              {gridPosts.map((post) => (
                <article
                  key={post.slug}
                  className='group flex flex-col overflow-hidden rounded-[28px] border border-slate-200/90 bg-white shadow-xs transition duration-300 hover:-translate-y-1.5 hover:shadow-xl'
                >
                  <Link href={`/blog/${post.slug}`} className='relative h-52 overflow-hidden bg-slate-100'>
                    <img
                      src={post.image || fallbackBlogImage}
                      alt={post.title}
                      className='h-full w-full object-cover transition duration-500 group-hover:scale-105'
                      onError={(e) => {
                        e.currentTarget.src = fallbackBlogImage
                      }}
                    />
                    <span className='absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-900 shadow'>
                      {post.category}
                    </span>
                  </Link>

                  <div className='flex flex-1 flex-col p-6'>
                    <div className='mb-3 flex items-center justify-between text-xs text-slate-500'>
                      <span className='inline-flex items-center gap-1 font-medium'>
                        <Clock size={13} className='text-red-500' />
                        {post.readTime}
                      </span>
                      <span>{post.publishedAt}</span>
                    </div>

                    <Link href={`/blog/${post.slug}`}>
                      <h3 className='text-xl font-black leading-snug text-slate-950 transition group-hover:text-red-600'>
                        {post.title}
                      </h3>
                    </Link>

                    <p className='mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600'>
                      {post.excerpt}
                    </p>

                    <div className='mt-auto flex items-center justify-between border-t border-slate-100 pt-5'>
                      <div className='flex items-center gap-2.5'>
                        <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-slate-950 text-[11px] font-bold text-white'>
                          {post.author.initials}
                        </div>
                        <span className='text-xs font-semibold text-slate-700'>{post.author.name}</span>
                      </div>

                      <Link
                        href={`/blog/${post.slug}`}
                        className='inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-red-600 transition hover:text-red-700'
                      >
                        Read Article
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Sleek Light 2026 Support Banner */}
      <section className='border-t border-slate-200 bg-white py-14'>
        <div className='mx-auto max-w-7xl px-6'>
          <div className='rounded-[32px] border border-slate-200 bg-linear-to-br from-slate-50 via-white to-red-50/60 p-8 shadow-xs md:p-10'>
            <div className='flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center'>
              <div className='max-w-xl space-y-2.5'>
                <span className='inline-flex rounded-full bg-red-50 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-red-600'>
                  Studio Concierge
                </span>
                <h2 className='text-2xl font-black tracking-tight text-slate-950 sm:text-3xl'>
                  Want a tailored car care plan for your vehicle?
                </h2>
                <p className='text-sm leading-relaxed text-slate-600 sm:text-base'>
                  Explore our detailing packages or book a session directly with our specialists.
                </p>
              </div>
              <div className='flex flex-wrap gap-3'>
                <Link
                  href='/services'
                  className='inline-flex items-center justify-center rounded-full bg-linear-to-r from-red-600 to-orange-500 px-7 py-3.5 text-sm font-bold text-white shadow-md shadow-red-500/20 transition hover:opacity-95'
                >
                  View Services
                </Link>
                <Link
                  href='/services/booking'
                  className='inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-7 py-3.5 text-sm font-semibold text-slate-800 transition hover:border-slate-950'
                >
                  Book Now
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default BlogPage
