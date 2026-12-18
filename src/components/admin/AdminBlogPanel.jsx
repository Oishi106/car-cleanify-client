'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  Clock,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Plus,
  Sparkles,
  Trash2,
  X
} from 'lucide-react'
import ImageUploadField from '@/components/admin/ImageUploadField'

const fallbackBlogImage = '/car1.png'

const suggestedCategories = [
  'Care Tips',
  'Protection',
  'Interior Care',
  'Maintenance',
  'Fleet Care'
]

const todayLabel = () =>
  new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  })

const computeInitials = (name = '') =>
  String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'CC'

const createEmptyBlogForm = (defaultServiceSlug = '') => ({
  title: '',
  category: 'Care Tips',
  readTime: '5 min read',
  publishedAt: todayLabel(),
  image: '',
  authorName: '',
  authorRole: 'Detailing Specialist',
  excerpt: '',
  intro: '',
  sections: [{ heading: '', body: '', tip: '' }],
  keyTakeaways: '',
  recommendedServiceSlug: defaultServiceSlug,
  featured: false,
  isPublished: true
})

const AdminBlogPanel = ({
  posts = [],
  services = [],
  backendUrl,
  token,
  searchQuery = '',
  onRefresh,
  showToast
}) => {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState('')
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(() => createEmptyBlogForm(services[0]?.slug || ''))

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return posts
    return posts.filter(
      (p) =>
        p.title?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q) ||
        p.author?.name?.toLowerCase().includes(q) ||
        p.excerpt?.toLowerCase().includes(q)
    )
  }, [posts, searchQuery])

  const openCreate = () => {
    setEditingId('')
    setForm(createEmptyBlogForm(services[0]?.slug || ''))
    setModalOpen(true)
  }

  const openEdit = (post) => {
    setEditingId(post._id)
    setForm({
      title: post.title || '',
      category: post.category || 'Care Tips',
      readTime: post.readTime || '5 min read',
      publishedAt: post.publishedAt || todayLabel(),
      image: post.image || '',
      authorName: post.author?.name || '',
      authorRole: post.author?.role || 'Detailing Specialist',
      excerpt: post.excerpt || '',
      intro: post.intro || '',
      sections:
        Array.isArray(post.sections) && post.sections.length > 0
          ? post.sections.map((s) => ({
              heading: s.heading || '',
              body: s.body || '',
              tip: s.tip || ''
            }))
          : [{ heading: '', body: '', tip: '' }],
      keyTakeaways: Array.isArray(post.keyTakeaways) ? post.keyTakeaways.join('\n') : '',
      recommendedServiceSlug: post.recommendedServiceSlug || '',
      featured: Boolean(post.featured),
      isPublished: post.isPublished !== false
    })
    setModalOpen(true)
  }

  const updateSection = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      sections: prev.sections.map((sec, idx) =>
        idx === index ? { ...sec, [field]: value } : sec
      )
    }))
  }

  const addSectionRow = () => {
    setForm((prev) => ({
      ...prev,
      sections: [...prev.sections, { heading: '', body: '', tip: '' }]
    }))
  }

  const removeSectionRow = (index) => {
    setForm((prev) => ({
      ...prev,
      sections:
        prev.sections.length > 1
          ? prev.sections.filter((_, idx) => idx !== index)
          : [{ heading: '', body: '', tip: '' }]
    }))
  }

  const handleSave = async (event) => {
    event.preventDefault()
    setSaving(true)

    try {
      const payload = {
        title: form.title.trim(),
        category: form.category.trim() || 'Care Tips',
        readTime: form.readTime.trim() || '5 min read',
        publishedAt: form.publishedAt.trim() || todayLabel(),
        image: form.image.trim(),
        author: {
          name: form.authorName.trim(),
          role: form.authorRole.trim() || 'Detailing Specialist',
          initials: computeInitials(form.authorName)
        },
        excerpt: form.excerpt.trim(),
        intro: form.intro.trim(),
        sections: form.sections
          .map((s) => ({
            heading: s.heading.trim(),
            body: s.body.trim(),
            tip: s.tip.trim()
          }))
          .filter((s) => s.heading && s.body),
        keyTakeaways: form.keyTakeaways
          .split(/\r?\n|,/)
          .map((item) => item.trim())
          .filter(Boolean),
        recommendedServiceSlug: form.recommendedServiceSlug.trim(),
        featured: Boolean(form.featured),
        isPublished: Boolean(form.isPublished)
      }

      const url = editingId
        ? `${backendUrl}/api/blogs/${editingId}`
        : `${backendUrl}/api/blogs`
      const method = editingId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Failed to save blog article')
      }

      setModalOpen(false)
      showToast('success', editingId ? 'Article updated!' : 'New blog article published!')
      await onRefresh()
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleTogglePublished = async (post) => {
    try {
      const res = await fetch(`${backendUrl}/api/blogs/${post._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ isPublished: !post.isPublished })
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.success) throw new Error(data?.message || 'Update failed')

      showToast(
        'success',
        `"${post.title}" marked as ${!post.isPublished ? 'Published' : 'Draft'}.`
      )
      await onRefresh()
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Update failed')
    }
  }

  const handleDelete = async (post) => {
    try {
      const res = await fetch(`${backendUrl}/api/blogs/${post._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('Could not delete article')
      showToast('success', 'Blog article deleted.')
      await onRefresh()
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Delete failed')
    }
  }

  return (
    <section className='space-y-5'>
      <div className='flex flex-wrap items-center justify-between gap-4'>
        <div>
          <h2 className='text-xl font-black text-slate-950'>
            Detailing Journal ({filteredPosts.length})
          </h2>
          <p className='text-xs text-slate-500'>
            Publish, edit, feature, or unpublish articles shown on /blog.
          </p>
        </div>

        <div className='flex flex-wrap items-center gap-2.5'>
          <Link
            href='/blog'
            target='_blank'
            className='inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-slate-950'
          >
            View /blog
            <ExternalLink size={12} />
          </Link>
          <button
            type='button'
            onClick={openCreate}
            className='inline-flex items-center gap-2 rounded-full bg-linear-to-r from-red-600 to-orange-500 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:opacity-95'
          >
            <Plus size={15} />
            Write Article
          </button>
        </div>
      </div>

      {filteredPosts.length === 0 ? (
        <div className='rounded-[28px] border border-dashed border-slate-300 bg-white p-12 text-center'>
          <p className='text-base font-bold text-slate-900'>No matching blog articles</p>
          <p className='mt-1 text-xs text-slate-500'>
            Click &ldquo;Write Article&rdquo; to publish your first guide.
          </p>
        </div>
      ) : (
        <div className='grid gap-5 md:grid-cols-2 lg:grid-cols-3'>
          {filteredPosts.map((post) => (
            <article
              key={post._id}
              className='group flex flex-col overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-xs transition hover:-translate-y-1 hover:shadow-lg'
            >
              <div className='relative h-44 overflow-hidden bg-slate-100'>
                <img
                  src={post.image || fallbackBlogImage}
                  alt={post.title}
                  className='h-full w-full object-cover transition duration-500 group-hover:scale-105'
                  onError={(e) => {
                    e.currentTarget.onerror = null
                    e.currentTarget.src = fallbackBlogImage
                  }}
                />
                <div className='absolute inset-0 bg-linear-to-t from-black/55 via-transparent to-transparent' />
                <span className='absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase text-slate-900 shadow'>
                  {post.category}
                </span>
                <div className='absolute right-3 top-3 flex gap-1.5'>
                  {post.featured && (
                    <span className='inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-[10px] font-black uppercase text-slate-950 shadow'>
                      <Sparkles size={10} /> Featured
                    </span>
                  )}
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase shadow ${
                      post.isPublished
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-800 text-slate-200'
                    }`}
                  >
                    {post.isPublished ? 'Published' : 'Draft'}
                  </span>
                </div>
              </div>

              <div className='flex flex-1 flex-col p-5'>
                <div className='flex items-center justify-between text-[11px] font-semibold text-slate-500'>
                  <span className='inline-flex items-center gap-1'>
                    <Clock size={12} className='text-red-500' />
                    {post.readTime}
                  </span>
                  <span>{(post.views || 0).toLocaleString('en-US')} views</span>
                </div>

                <h3 className='mt-2 line-clamp-2 text-base font-black text-slate-950'>
                  {post.title}
                </h3>
                <p className='mt-1.5 line-clamp-2 text-xs text-slate-600'>{post.excerpt}</p>

                <div className='mt-3 flex items-center justify-between text-[11px] text-slate-500'>
                  <span>By {post.author?.name || 'CarCleanify'}</span>
                  <span>{post.publishedAt}</span>
                </div>

                <div className='mt-auto flex gap-2 pt-4'>
                  <button
                    type='button'
                    onClick={() => openEdit(post)}
                    className='inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-slate-300 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-950 hover:text-white'
                  >
                    <Edit3 size={12} /> Edit
                  </button>
                  <button
                    type='button'
                    onClick={() => handleTogglePublished(post)}
                    title={post.isPublished ? 'Move to Draft' : 'Publish Live'}
                    className='inline-flex items-center justify-center rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-200'
                  >
                    {post.isPublished ? <Eye size={13} /> : <EyeOff size={13} />}
                  </button>
                  {post.isPublished && (
                    <Link
                      href={`/blog/${post.slug}`}
                      target='_blank'
                      title='Open live article'
                      className='inline-flex items-center justify-center rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-200'
                    >
                      <ExternalLink size={13} />
                    </Link>
                  )}
                  <button
                    type='button'
                    onClick={() => handleDelete(post)}
                    aria-label='Delete article'
                    className='inline-flex items-center justify-center rounded-full border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100'
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create / Edit Blog Modal */}
      {modalOpen && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs'>
          <div className='max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[32px] bg-white p-7 shadow-2xl'>
            <div className='mb-5 flex items-center justify-between'>
              <h3 className='text-xl font-black text-slate-950'>
                {editingId ? 'Edit Blog Article' : 'Publish New Blog Article'}
              </h3>
              <button
                type='button'
                onClick={() => setModalOpen(false)}
                className='rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-100'
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSave} className='space-y-4'>
              <input
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                required
                placeholder='Article Title'
                className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
              />

              <div className='grid gap-3 sm:grid-cols-3'>
                <div>
                  <input
                    list='blog-category-options'
                    value={form.category}
                    onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                    required
                    placeholder='Category'
                    className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                  />
                  <datalist id='blog-category-options'>
                    {suggestedCategories.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>
                <input
                  value={form.readTime}
                  onChange={(e) => setForm((p) => ({ ...p, readTime: e.target.value }))}
                  placeholder='Read Time (e.g. 5 min read)'
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                />
                <input
                  value={form.publishedAt}
                  onChange={(e) => setForm((p) => ({ ...p, publishedAt: e.target.value }))}
                  placeholder='Published Date'
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                />
              </div>

              <div className='grid gap-3 sm:grid-cols-3'>
                <input
                  value={form.authorName}
                  onChange={(e) => setForm((p) => ({ ...p, authorName: e.target.value }))}
                  required
                  placeholder='Author Name'
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                />
                <input
                  value={form.authorRole}
                  onChange={(e) => setForm((p) => ({ ...p, authorRole: e.target.value }))}
                  placeholder='Author Role'
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                />
                <select
                  value={form.recommendedServiceSlug}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, recommendedServiceSlug: e.target.value }))
                  }
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                >
                  <option value=''>Recommended Service (Optional)</option>
                  {services.map((svc) => (
                    <option key={svc._id} value={svc.slug}>
                      {svc.name}
                    </option>
                  ))}
                </select>
              </div>

              <ImageUploadField
                value={form.image}
                onChange={(url) => setForm((p) => ({ ...p, image: url }))}
                onError={(msg) => showToast('error', msg)}
                backendUrl={backendUrl}
                token={token}
                accent='red'
              />

              <textarea
                rows={2}
                value={form.excerpt}
                onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))}
                required
                placeholder='Short Excerpt (shown on blog cards)'
                className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
              />

              <textarea
                rows={3}
                value={form.intro}
                onChange={(e) => setForm((p) => ({ ...p, intro: e.target.value }))}
                required
                placeholder='Opening Intro Paragraph'
                className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
              />

              {/* Article Sections */}
              <div className='space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4'>
                <div className='flex items-center justify-between'>
                  <span className='text-xs font-bold uppercase tracking-wider text-slate-600'>
                    Article Sections
                  </span>
                  <button
                    type='button'
                    onClick={addSectionRow}
                    className='inline-flex items-center gap-1 rounded-full bg-slate-950 px-3 py-1 text-[11px] font-bold text-white hover:bg-red-600'
                  >
                    <Plus size={12} /> Add Section
                  </button>
                </div>

                {form.sections.map((section, idx) => (
                  <div
                    key={idx}
                    className='space-y-2 rounded-2xl border border-slate-200 bg-white p-3'
                  >
                    <div className='flex items-center gap-2'>
                      <input
                        value={section.heading}
                        onChange={(e) => updateSection(idx, 'heading', e.target.value)}
                        placeholder={`Section ${idx + 1} Heading`}
                        className='flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none focus:border-red-500 focus:bg-white'
                      />
                      <button
                        type='button'
                        onClick={() => removeSectionRow(idx)}
                        className='rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-2 text-rose-600 hover:bg-rose-100'
                        aria-label='Remove section'
                      >
                        <X size={13} />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={section.body}
                      onChange={(e) => updateSection(idx, 'body', e.target.value)}
                      placeholder='Section body paragraph'
                      className='w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-red-500 focus:bg-white'
                    />
                    <input
                      value={section.tip}
                      onChange={(e) => updateSection(idx, 'tip', e.target.value)}
                      placeholder='Optional Studio Pro Tip'
                      className='w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-red-500 focus:bg-white'
                    />
                  </div>
                ))}
              </div>

              <textarea
                rows={2}
                value={form.keyTakeaways}
                onChange={(e) => setForm((p) => ({ ...p, keyTakeaways: e.target.value }))}
                placeholder='Key Takeaways (one per line or comma separated)'
                className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
              />

              <div className='flex flex-wrap gap-6'>
                <label className='flex items-center gap-2 text-sm font-semibold text-slate-700'>
                  <input
                    type='checkbox'
                    checked={form.featured}
                    onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                    className='h-4 w-4 accent-amber-500'
                  />
                  Featured Spotlight on /blog
                </label>

                <label className='flex items-center gap-2 text-sm font-semibold text-slate-700'>
                  <input
                    type='checkbox'
                    checked={form.isPublished}
                    onChange={(e) => setForm((p) => ({ ...p, isPublished: e.target.checked }))}
                    className='h-4 w-4 accent-emerald-500'
                  />
                  Published (visible publicly)
                </label>
              </div>

              <button
                type='submit'
                disabled={saving}
                className='w-full rounded-full bg-slate-950 py-3.5 text-sm font-bold text-white transition hover:bg-red-600 disabled:opacity-60'
              >
                {saving ? 'Saving...' : editingId ? 'Update Article' : 'Publish Article'}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}

export default AdminBlogPanel
