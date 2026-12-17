'use client'

import React from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Lightbulb,
  Sparkles
} from 'lucide-react'
import { blogPosts, getBlogPostBySlug } from '@/data/blogPosts'

const fallbackBlogImage = '/car1.png'

const BlogArticlePage = () => {
  const params = useParams()
  const slug = Array.isArray(params?.slug) ? params.slug[0] : params?.slug
  const post = getBlogPostBySlug(slug)

  if (!post) {
    return (
      <div className='min-h-screen bg-slate-50'>
        <div className='bg-slate-950 pt-24 pb-8' />
        <section className='mx-auto max-w-lg px-6 py-20 text-center'>
          <div className='rounded-[32px] border border-slate-200 bg-white p-10 shadow-lg'>
            <span className='inline-flex rounded-full bg-red-50 px-4 py-1 text-xs font-bold uppercase tracking-[0.2em] text-red-600'>
              Article Not Found
            </span>
            <h1 className='mt-4 text-3xl font-black text-slate-950'>Guide Unavailable</h1>
            <p className='mt-2 text-sm text-slate-600'>
              This article may have been moved. Browse all car care guides below.
            </p>
            <Link
              href='/blog'
              className='mt-6 inline-flex rounded-full bg-slate-950 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-600'
            >
              Back to Blog
            </Link>
          </div>
        </section>
      </div>
    )
  }

  const relatedPosts = blogPosts
    .filter((item) => item.slug !== post.slug)
    .slice(0, 3)

  return (
    <div className='min-h-screen bg-[#f4f6fa] text-slate-900'>
      {/* 2026 Split Editorial Dark Hero (Text left, Clean Framed Image right — zero clutter) */}
      <section className='relative overflow-hidden bg-[#090c14] pt-28 pb-16 text-white'>
        <div className='pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(239,68,68,0.18),_transparent_42%),radial-gradient(circle_at_bottom_right,_rgba(249,115,22,0.12),_transparent_40%)]' />
        <div className='pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:48px_48px]' />

        <div className='relative z-10 mx-auto grid max-w-7xl items-center gap-10 px-6 lg:grid-cols-[1.08fr_0.92fr]'>
          {/* Left: Clean Editorial Metadata & Title */}
          <div>
            <Link
              href='/blog'
              className='mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-slate-200 backdrop-blur-md transition hover:bg-white hover:text-slate-950'
            >
              <ArrowLeft size={14} />
              Back to Blog
            </Link>

            <div className='mb-4 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-300'>
              <span className='rounded-full bg-linear-to-r from-red-600 to-orange-500 px-3.5 py-1 font-bold uppercase tracking-wider text-white'>
                {post.category}
              </span>
              <span className='inline-flex items-center gap-1.5'>
                <Clock size={14} className='text-red-400' />
                {post.readTime}
              </span>
              <span className='inline-flex items-center gap-1.5 text-slate-400'>
                <Calendar size={14} className='text-red-400' />
                {post.publishedAt}
              </span>
            </div>

            <h1 className='text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl'>
              {post.title}
            </h1>

            <div className='my-5 h-1 w-16 rounded-full bg-linear-to-r from-red-500 to-orange-500' />

            <p className='max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base'>
              {post.excerpt}
            </p>

            <div className='mt-7 inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 backdrop-blur-md'>
              <div className='flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-red-600 to-orange-500 text-xs font-black text-white'>
                {post.author.initials}
              </div>
              <div>
                <p className='text-sm font-bold text-white'>{post.author.name}</p>
                <p className='text-[11px] text-slate-400'>{post.author.role}</p>
              </div>
            </div>
          </div>

          {/* Right: Clean Framed Cover Photography (No text covering image) */}
          <div className='relative overflow-hidden rounded-[32px] border border-white/15 bg-white/[0.04] p-2.5 shadow-[0_25px_80px_rgba(0,0,0,0.65)] backdrop-blur-xl'>
            <div className='overflow-hidden rounded-[24px] bg-slate-900'>
              <img
                src={post.image || fallbackBlogImage}
                alt={post.title}
                className='h-[280px] w-full object-cover sm:h-[360px]'
                onError={(e) => {
                  e.currentTarget.src = fallbackBlogImage
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Sidebar */}
      <section className='py-14'>
        <div className='mx-auto grid max-w-7xl items-start gap-8 px-6 lg:grid-cols-[1.35fr_0.65fr]'>
          <article className='space-y-8 rounded-[32px] border border-slate-200/80 bg-white p-7 shadow-xs sm:p-10'>
            <p className='text-lg font-medium leading-relaxed text-slate-800 sm:text-xl'>
              {post.intro}
            </p>

            <div className='space-y-8 border-t border-slate-100 pt-8'>
              {post.sections.map((section) => (
                <div key={section.heading} className='space-y-3'>
                  <h2 className='text-2xl font-black tracking-tight text-slate-950'>
                    {section.heading}
                  </h2>
                  <p className='text-base leading-relaxed text-slate-600'>{section.body}</p>
                  {section.tip && (
                    <div className='flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-950'>
                      <Lightbulb size={18} className='mt-0.5 shrink-0 text-amber-600' />
                      <div>
                        <p className='text-xs font-bold uppercase tracking-wider text-amber-700'>
                          Studio Pro Tip
                        </p>
                        <p className='mt-1 leading-relaxed'>{section.tip}</p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Key Takeaways */}
            <div className='rounded-3xl border border-slate-200 bg-slate-50 p-6'>
              <p className='text-xs font-bold uppercase tracking-[0.22em] text-red-500'>Key Takeaways</p>
              <ul className='mt-4 space-y-2.5'>
                {post.keyTakeaways.map((point) => (
                  <li key={point} className='flex items-start gap-2.5 text-sm font-medium text-slate-800'>
                    <CheckCircle2 size={17} className='mt-0.5 shrink-0 text-emerald-500' />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          {/* Sticky Recommended Service Card */}
          <aside className='sticky top-28 space-y-5'>
            {post.recommendedService && (
              <div className='rounded-[30px] border border-slate-800 bg-[#090c14] p-7 text-white shadow-xl'>
                <span className='inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.22em] text-red-400'>
                  <Sparkles size={13} />
                  Recommended Package
                </span>
                <h3 className='mt-3 text-2xl font-black text-white'>
                  {post.recommendedService.name}
                </h3>
                <p className='mt-2 text-sm text-slate-300'>
                  Put this guide into practice with our studio-grade detailing session starting at{' '}
                  <strong className='text-white'>{post.recommendedService.price}</strong>.
                </p>

                <div className='mt-6 flex flex-col gap-3'>
                  <Link
                    href={`/services/booking?service=${encodeURIComponent(post.recommendedService.slug)}`}
                    className='inline-flex items-center justify-center gap-2 rounded-full bg-linear-to-r from-red-600 to-orange-500 px-6 py-3.5 text-sm font-bold text-white transition hover:opacity-95'
                  >
                    Book This Service
                    <ArrowRight size={15} />
                  </Link>
                  <Link
                    href={`/services/${encodeURIComponent(post.recommendedService.slug)}`}
                    className='inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10'
                  >
                    View Package Details
                  </Link>
                </div>
              </div>
            )}

            <div className='rounded-[30px] border border-slate-200 bg-white p-6 shadow-xs'>
              <p className='text-xs font-bold uppercase tracking-[0.22em] text-slate-400'>DIY Products</p>
              <h3 className='mt-2 text-lg font-black text-slate-950'>Shop Studio Supplies</h3>
              <p className='mt-1 text-xs leading-relaxed text-slate-600'>
                Grab pH-neutral shampoos, microfiber towels, and ceramic sprays from our CarCare Store.
              </p>
              <Link
                href='/shop'
                className='mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-red-600 hover:text-red-700'
              >
                Visit Shop <ArrowRight size={14} />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* Related Guides */}
      <section className='border-t border-slate-200 bg-white py-14'>
        <div className='mx-auto max-w-7xl px-6'>
          <div className='mb-8 flex items-center justify-between'>
            <h2 className='text-2xl font-black text-slate-950'>More Car Care Guides</h2>
            <Link href='/blog' className='text-sm font-bold text-red-600 hover:text-red-700'>
              All articles →
            </Link>
          </div>
          <div className='grid gap-6 md:grid-cols-3'>
            {relatedPosts.map((item) => (
              <Link
                key={item.slug}
                href={`/blog/${item.slug}`}
                className='group overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 transition hover:-translate-y-1 hover:bg-white hover:shadow-lg'
              >
                <div className='h-44 overflow-hidden bg-slate-200'>
                  <img
                    src={item.image || fallbackBlogImage}
                    alt={item.title}
                    className='h-full w-full object-cover transition duration-500 group-hover:scale-105'
                    onError={(e) => {
                      e.currentTarget.src = fallbackBlogImage
                    }}
                  />
                </div>
                <div className='p-5'>
                  <div className='flex items-center justify-between text-xs text-slate-500'>
                    <span className='font-bold text-red-600'>{item.category}</span>
                    <span>{item.readTime}</span>
                  </div>
                  <h3 className='mt-2 text-base font-black text-slate-950 group-hover:text-red-600'>
                    {item.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

export default BlogArticlePage
