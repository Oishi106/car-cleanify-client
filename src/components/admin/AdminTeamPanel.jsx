'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  Award,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Plus,
  Star,
  Trash2,
  X
} from 'lucide-react'
import ImageUploadField from '@/components/admin/ImageUploadField'

const fallbackPortrait = '/car1.png'

const createEmptyTeamForm = (defaultServiceSlug = '') => ({
  name: '',
  role: '',
  department: '',
  experience: '3 years',
  vehiclesServiced: '100+',
  rating: '5.0',
  displayOrder: '0',
  image: '',
  specialty: '',
  bio: '',
  certifications: '',
  recommendedServiceSlug: defaultServiceSlug,
  highlights: [{ title: '', desc: '' }],
  isActive: true
})

const AdminTeamPanel = ({
  members = [],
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
  const [form, setForm] = useState(() => createEmptyTeamForm(services[0]?.slug || ''))

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return members
    return members.filter(
      (m) =>
        m.name?.toLowerCase().includes(q) ||
        m.role?.toLowerCase().includes(q) ||
        m.department?.toLowerCase().includes(q) ||
        m.specialty?.toLowerCase().includes(q)
    )
  }, [members, searchQuery])

  const openCreate = () => {
    setEditingId('')
    setForm(createEmptyTeamForm(services[0]?.slug || ''))
    setModalOpen(true)
  }

  const openEdit = (member) => {
    setEditingId(member._id)
    setForm({
      name: member.name || '',
      role: member.role || '',
      department: member.department || '',
      experience: member.experience || '',
      vehiclesServiced: member.vehiclesServiced || '0',
      rating: String(member.rating ?? 5.0),
      displayOrder: String(member.displayOrder ?? 0),
      image: member.image || '',
      specialty: member.specialty || '',
      bio: member.bio || '',
      certifications: Array.isArray(member.certifications) ? member.certifications.join(', ') : '',
      recommendedServiceSlug: member.recommendedServiceSlug || services[0]?.slug || '',
      highlights:
        Array.isArray(member.highlights) && member.highlights.length > 0
          ? member.highlights.map((h) => ({ title: h.title || '', desc: h.desc || '' }))
          : [{ title: '', desc: '' }],
      isActive: member.isActive !== false
    })
    setModalOpen(true)
  }

  const updateHighlight = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      highlights: prev.highlights.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      )
    }))
  }

  const addHighlightRow = () => {
    setForm((prev) => ({
      ...prev,
      highlights: [...prev.highlights, { title: '', desc: '' }]
    }))
  }

  const removeHighlightRow = (index) => {
    setForm((prev) => ({
      ...prev,
      highlights:
        prev.highlights.length > 1
          ? prev.highlights.filter((_, idx) => idx !== index)
          : [{ title: '', desc: '' }]
    }))
  }

  const handleSave = async (event) => {
    event.preventDefault()
    setSaving(true)

    try {
      const payload = {
        name: form.name.trim(),
        role: form.role.trim(),
        department: form.department.trim(),
        experience: form.experience.trim(),
        vehiclesServiced: form.vehiclesServiced.trim() || '0',
        rating: Math.min(5, Math.max(1, Number(form.rating || 5))),
        displayOrder: Number(form.displayOrder || 0),
        image: form.image.trim(),
        specialty: form.specialty.trim(),
        bio: form.bio.trim(),
        certifications: form.certifications
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        highlights: form.highlights
          .map((item) => ({ title: item.title.trim(), desc: item.desc.trim() }))
          .filter((item) => item.title && item.desc),
        recommendedServiceSlug: form.recommendedServiceSlug.trim(),
        isActive: Boolean(form.isActive)
      }

      const url = editingId
        ? `${backendUrl}/api/team/${editingId}`
        : `${backendUrl}/api/team`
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
        throw new Error(data?.message || 'Failed to save specialist')
      }

      setModalOpen(false)
      showToast('success', editingId ? 'Specialist updated!' : 'New team specialist added!')
      await onRefresh()
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (member) => {
    try {
      const res = await fetch(`${backendUrl}/api/team/${member._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ isActive: !member.isActive })
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data?.success) throw new Error(data?.message || 'Status update failed')

      showToast(
        'success',
        `${member.name} is now ${!member.isActive ? 'visible on /team' : 'hidden from /team'}.`
      )
      await onRefresh()
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Status update failed')
    }
  }

  const handleDelete = async (member) => {
    try {
      const res = await fetch(`${backendUrl}/api/team/${member._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('Could not delete specialist')
      showToast('success', `${member.name} removed from team.`)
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
            Studio Specialists ({filteredMembers.length})
          </h2>
          <p className='text-xs text-slate-500'>
            Create, edit, or reorder specialists shown on /team and /team-details.
          </p>
        </div>

        <div className='flex flex-wrap items-center gap-2.5'>
          <Link
            href='/team'
            target='_blank'
            className='inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-slate-950'
          >
            View /team
            <ExternalLink size={12} />
          </Link>
          <button
            type='button'
            onClick={openCreate}
            className='inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-600'
          >
            <Plus size={15} />
            Add Specialist
          </button>
        </div>
      </div>

      {filteredMembers.length === 0 ? (
        <div className='rounded-[28px] border border-dashed border-slate-300 bg-white p-12 text-center'>
          <p className='text-base font-bold text-slate-900'>No matching team specialists</p>
          <p className='mt-1 text-xs text-slate-500'>
            Click &ldquo;Add Specialist&rdquo; to create your first live specialist profile.
          </p>
        </div>
      ) : (
        <div className='grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
          {filteredMembers.map((member) => (
            <div
              key={member._id}
              className='group flex flex-col overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-xs transition hover:-translate-y-1 hover:shadow-lg'
            >
              <div className='relative h-48 overflow-hidden bg-slate-100'>
                <img
                  src={member.image || fallbackPortrait}
                  alt={member.name}
                  className='h-full w-full object-cover object-top transition duration-500 group-hover:scale-105'
                  onError={(e) => {
                    e.currentTarget.onerror = null
                    e.currentTarget.src = fallbackPortrait
                  }}
                />
                <div className='absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent' />
                <span className='absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase text-slate-900 shadow'>
                  {member.department}
                </span>
                <span
                  className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase shadow ${
                    member.isActive
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-800 text-slate-200'
                  }`}
                >
                  {member.isActive ? 'Active' : 'Hidden'}
                </span>
                <div className='absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white'>
                  <span className='rounded-full bg-black/55 px-2.5 py-0.5 font-semibold backdrop-blur-xs'>
                    {member.experience}
                  </span>
                  <span className='inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-black text-slate-950'>
                    <Star size={10} className='fill-slate-950' />
                    {Number(member.rating || 5).toFixed(1)}
                  </span>
                </div>
              </div>

              <div className='flex flex-1 flex-col p-5'>
                <p className='text-[11px] font-bold uppercase tracking-wider text-red-500'>
                  {member.role}
                </p>
                <h3 className='mt-1 text-base font-black text-slate-950'>{member.name}</h3>
                <p className='mt-1 line-clamp-2 text-xs text-slate-600'>{member.specialty}</p>

                <div className='mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-500'>
                  <span className='inline-flex items-center gap-1'>
                    <Award size={12} className='text-amber-500' />
                    {(member.certifications || []).length} certs
                  </span>
                  <span>•</span>
                  <span>{member.vehiclesServiced} serviced</span>
                </div>

                <div className='mt-auto flex gap-2 pt-4'>
                  <button
                    type='button'
                    onClick={() => openEdit(member)}
                    className='inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-slate-300 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-950 hover:text-white'
                  >
                    <Edit3 size={12} /> Edit
                  </button>
                  <button
                    type='button'
                    onClick={() => handleToggleActive(member)}
                    title={member.isActive ? 'Hide from public /team' : 'Show on public /team'}
                    className='inline-flex items-center justify-center rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-200'
                  >
                    {member.isActive ? <Eye size={13} /> : <EyeOff size={13} />}
                  </button>
                  <button
                    type='button'
                    onClick={() => handleDelete(member)}
                    aria-label='Delete specialist'
                    className='inline-flex items-center justify-center rounded-full border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100'
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Specialist Modal */}
      {modalOpen && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs'>
          <div className='max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[32px] bg-white p-7 shadow-2xl'>
            <div className='mb-5 flex items-center justify-between'>
              <h3 className='text-xl font-black text-slate-950'>
                {editingId ? 'Edit Team Specialist' : 'Add New Team Specialist'}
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
              <div className='grid gap-3 sm:grid-cols-2'>
                <input
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  required
                  placeholder='Full Name (e.g. Tariq Hasan)'
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                />
                <input
                  value={form.role}
                  onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                  required
                  placeholder='Role (e.g. Lead Detailer)'
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                />
              </div>

              <div className='grid gap-3 sm:grid-cols-3'>
                <input
                  value={form.department}
                  onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
                  required
                  placeholder='Department (e.g. Paint & Interior)'
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                />
                <input
                  value={form.experience}
                  onChange={(e) => setForm((p) => ({ ...p, experience: e.target.value }))}
                  required
                  placeholder='Experience (e.g. 5 years)'
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                />
                <input
                  value={form.vehiclesServiced}
                  onChange={(e) => setForm((p) => ({ ...p, vehiclesServiced: e.target.value }))}
                  placeholder='Serviced (e.g. 1,200+)'
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                />
              </div>

              <div className='grid gap-3 sm:grid-cols-3'>
                <input
                  type='number'
                  step='0.1'
                  min='1'
                  max='5'
                  value={form.rating}
                  onChange={(e) => setForm((p) => ({ ...p, rating: e.target.value }))}
                  placeholder='Rating (1 - 5)'
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                />
                <input
                  type='number'
                  value={form.displayOrder}
                  onChange={(e) => setForm((p) => ({ ...p, displayOrder: e.target.value }))}
                  placeholder='Display Order (0, 1, 2...)'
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

              <input
                value={form.specialty}
                onChange={(e) => setForm((p) => ({ ...p, specialty: e.target.value }))}
                required
                placeholder='Specialty Summary'
                className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
              />

              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                required
                placeholder='Short Bio / Background'
                className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
              />

              <input
                value={form.certifications}
                onChange={(e) => setForm((p) => ({ ...p, certifications: e.target.value }))}
                placeholder='Certifications separated by commas (IDA Certified, Ceramic Pro)'
                className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
              />

              {/* Workflow Highlights */}
              <div className='space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4'>
                <div className='flex items-center justify-between'>
                  <span className='text-xs font-bold uppercase tracking-wider text-slate-600'>
                    Role Workflow Highlights
                  </span>
                  <button
                    type='button'
                    onClick={addHighlightRow}
                    className='inline-flex items-center gap-1 rounded-full bg-slate-950 px-3 py-1 text-[11px] font-bold text-white hover:bg-red-600'
                  >
                    <Plus size={12} /> Add Step
                  </button>
                </div>

                {form.highlights.map((item, idx) => (
                  <div key={idx} className='grid gap-2 sm:grid-cols-[1fr_1.4fr_auto]'>
                    <input
                      value={item.title}
                      onChange={(e) => updateHighlight(idx, 'title', e.target.value)}
                      placeholder='Step Title'
                      className='rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-red-500'
                    />
                    <input
                      value={item.desc}
                      onChange={(e) => updateHighlight(idx, 'desc', e.target.value)}
                      placeholder='Step Description'
                      className='rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-red-500'
                    />
                    <button
                      type='button'
                      onClick={() => removeHighlightRow(idx)}
                      className='rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-2 text-rose-600 hover:bg-rose-100'
                      aria-label='Remove highlight'
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>

              <label className='flex items-center gap-2 text-sm font-semibold text-slate-700'>
                <input
                  type='checkbox'
                  checked={form.isActive}
                  onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
                  className='h-4 w-4 accent-red-500'
                />
                <CheckCircle2 size={15} className='text-emerald-500' />
                Visible on public /team & /team-details pages
              </label>

              <button
                type='submit'
                disabled={saving}
                className='w-full rounded-full bg-slate-950 py-3.5 text-sm font-bold text-white transition hover:bg-red-600 disabled:opacity-60'
              >
                {saving ? 'Saving...' : editingId ? 'Update Specialist' : 'Create Specialist'}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}

export default AdminTeamPanel
