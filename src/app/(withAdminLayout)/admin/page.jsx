'use client'

import React, { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { signOut, useSession } from 'next-auth/react'
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  DollarSign,
  Download,
  Edit3,
  ExternalLink,
  Layers,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  Wrench,
  X
} from 'lucide-react'
import { resolveCatalogImage } from '@/lib/resolveImage'
import ImageUploadField from '@/components/admin/ImageUploadField'
import AdminChatPanel from '@/components/admin/AdminChatPanel'
import { useOrderSocket } from '@/hooks/useOrderSocket'
import { mergeCreatedOrder, mergeUpdatedOrder } from '@/lib/orderLiveUtils'
import AdminAnalyticsCharts from '@/components/admin/AdminAnalyticsCharts'
import AdminTeamPanel from '@/components/admin/AdminTeamPanel'
import AdminBlogPanel from '@/components/admin/AdminBlogPanel'
import { downloadOrdersCsv } from '@/lib/exportOrdersCsv'

const orderStatuses = [
  'pending',
  'confirmed',
  'on-the-way',
  'in-progress',
  'completed',
  'cancelled'
]

const statusBadgeColors = {
  pending: 'border-amber-200 bg-amber-50 text-amber-800',
  confirmed: 'border-sky-200 bg-sky-50 text-sky-700',
  'on-the-way': 'border-indigo-200 bg-indigo-50 text-indigo-700',
  'in-progress': 'border-orange-200 bg-orange-50 text-orange-700',
  completed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  cancelled: 'border-rose-200 bg-rose-50 text-rose-700'
}

const emptyServiceForm = {
  name: '',
  description: '',
  price: '',
  discountPrice: '0',
  duration: '45 mins',
  category: '',
  image: '',
  features: '',
  popular: false
}

const emptyShopForm = {
  name: '',
  description: '',
  price: '',
  discountPrice: '0',
  stock: '25',
  badge: '',
  category: '',
  image: '',
  isFeatured: false
}

const fallbackImage = '/car1.png'

const AdminPage = () => {
  const { data: session, status: sessionStatus } = useSession()
  const [activeTab, setActiveTab] = useState('overview')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const [orders, setOrders] = useState([])
  const [services, setServices] = useState([])
  const [shopProducts, setShopProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [users, setUsers] = useState([])
  const [teamMembers, setTeamMembers] = useState([])
  const [blogPosts, setBlogPosts] = useState([])

  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [feedback, setFeedback] = useState({ type: '', text: '' })

  const [serviceModalOpen, setServiceModalOpen] = useState(false)
  const [editingServiceId, setEditingServiceId] = useState('')
  const [serviceForm, setServiceForm] = useState(emptyServiceForm)
  const [savingService, setSavingService] = useState(false)

  const [shopModalOpen, setShopModalOpen] = useState(false)
  const [editingShopId, setEditingShopId] = useState('')
  const [shopForm, setShopForm] = useState(emptyShopForm)
  const [savingShop, setSavingShop] = useState(false)
  const [chatUnreadCount, setChatUnreadCount] = useState(0)

  const backendUrl = useMemo(() => {
    const value = process.env.NEXT_PUBLIC_BACKEND_URL
    return value ? value.replace(/\/$/, '') : ''
  }, [])

  const token = session?.user?.accessToken
  const isAdmin = session?.user?.role === 'admin'

  const showToast = (type, text) => {
    setFeedback({ type, text })
    window.setTimeout(() => {
      setFeedback({ type: '', text: '' })
    }, 3500)
  }

  const fetchAdminData = useCallback(async () => {
    if (!token || !backendUrl || !isAdmin) {
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      const headers = { Authorization: `Bearer ${token}` }
      const [
        ordersRes,
        servicesRes,
        shopRes,
        catRes,
        usersRes,
        chatThreadsRes,
        teamRes,
        blogsRes
      ] = await Promise.all([
        fetch(`${backendUrl}/api/orders?limit=100`, { headers }),
        fetch(`${backendUrl}/api/products?limit=100`),
        fetch(`${backendUrl}/api/shop?limit=100`),
        fetch(`${backendUrl}/api/categories`),
        fetch(`${backendUrl}/api/users?limit=100`, { headers }),
        fetch(`${backendUrl}/api/chat/threads`, { headers }),
        fetch(`${backendUrl}/api/team/admin/all`, { headers }),
        fetch(`${backendUrl}/api/blogs/admin/all`, { headers })
      ])

      const [
        ordersData,
        servicesData,
        shopData,
        catData,
        usersData,
        chatThreadsData,
        teamData,
        blogsData
      ] = await Promise.all([
        ordersRes.json().catch(() => ({})),
        servicesRes.json().catch(() => ({})),
        shopRes.json().catch(() => ({})),
        catRes.json().catch(() => ({})),
        usersRes.json().catch(() => ({})),
        chatThreadsRes.json().catch(() => ({})),
        teamRes.json().catch(() => ({})),
        blogsRes.json().catch(() => ({}))
      ])

      if (ordersRes.ok) setOrders(ordersData.orders || [])
      if (servicesRes.ok) setServices(servicesData.products || [])
      if (shopRes.ok) setShopProducts(shopData.products || [])
      if (catRes.ok) setCategories(catData.categories || [])
      if (usersRes.ok) setUsers(usersData.users || [])
      if (teamRes.ok) setTeamMembers(teamData.members || [])
      if (blogsRes.ok) setBlogPosts(blogsData.posts || [])
      if (chatThreadsRes.ok) {
        const unread = (chatThreadsData.threads || []).reduce(
          (sum, t) => sum + Number(t.unreadCount || 0),
          0
        )
        setChatUnreadCount(unread)
      }
    } catch (err) {
      console.error('Admin fetch error:', err)
      showToast('error', 'Failed to load admin workspace data.')
    } finally {
      setLoading(false)
    }
  }, [backendUrl, isAdmin, token])

  useEffect(() => {
    if (sessionStatus === 'authenticated' && isAdmin) {
      fetchAdminData()
    } else if (sessionStatus !== 'loading') {
      setLoading(false)
    }
  }, [sessionStatus, isAdmin, fetchAdminData])

  const handleAdminOrderCreated = useCallback(
    ({ order }) => {
      setOrders((prev) => mergeCreatedOrder(prev, order))
      fetchAdminData()
    },
    [fetchAdminData]
  )

  const handleAdminOrderUpdated = useCallback((payload) => {
    setOrders((prev) => mergeUpdatedOrder(prev, payload))
  }, [])

  useOrderSocket({
    backendUrl,
    token,
    enabled: sessionStatus === 'authenticated' && isAdmin,
    onOrderCreated: handleAdminOrderCreated,
    onOrderStatusUpdated: handleAdminOrderUpdated
  })

  const handleOrderStatusChange = async (orderId, newStatus) => {
    try {
      const res = await fetch(`${backendUrl}/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) throw new Error(data?.message || 'Status update failed')

      setOrders((prev) =>
        prev.map((order) => (order._id === orderId ? { ...order, status: newStatus } : order))
      )
      showToast('success', `Order #${orderId.slice(-6)} updated to ${newStatus}.`)
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Status update failed')
    }
  }

  const openCreateService = () => {
    setEditingServiceId('')
    setServiceForm({
      ...emptyServiceForm,
      category: categories[0]?._id || ''
    })
    setServiceModalOpen(true)
  }

  const openEditService = (service) => {
    setEditingServiceId(service._id)
    setServiceForm({
      name: service.name || '',
      description: service.description || '',
      price: String(service.price ?? ''),
      discountPrice: String(service.discountPrice ?? 0),
      duration: service.duration || '45 mins',
      category: service.category?._id || service.category || categories[0]?._id || '',
      image: service.image || '',
      features: Array.isArray(service.features) ? service.features.join(', ') : '',
      popular: Boolean(service.popular)
    })
    setServiceModalOpen(true)
  }

  const handleSaveService = async (event) => {
    event.preventDefault()
    setSavingService(true)

    try {
      const payload = {
        name: serviceForm.name.trim(),
        description: serviceForm.description.trim(),
        price: Number(serviceForm.price),
        discountPrice: Number(serviceForm.discountPrice || 0),
        duration: serviceForm.duration.trim(),
        category: serviceForm.category,
        image: serviceForm.image.trim(),
        features: serviceForm.features
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        popular: Boolean(serviceForm.popular)
      }

      const url = editingServiceId
        ? `${backendUrl}/api/products/${editingServiceId}`
        : `${backendUrl}/api/products`
      const method = editingServiceId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) throw new Error(data?.message || 'Failed to save service')

      setServiceModalOpen(false)
      showToast('success', editingServiceId ? 'Service updated!' : 'New service created!')
      await fetchAdminData()
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Service save failed')
    } finally {
      setSavingService(false)
    }
  }

  const handleDeleteService = async (serviceId) => {
    try {
      const res = await fetch(`${backendUrl}/api/products/${serviceId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('Could not delete service')
      setServices((prev) => prev.filter((item) => item._id !== serviceId))
      showToast('success', 'Service removed.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Delete failed')
    }
  }

  const openCreateShop = () => {
    setEditingShopId('')
    setShopForm({
      ...emptyShopForm,
      category: categories[0]?._id || ''
    })
    setShopModalOpen(true)
  }

  const openEditShop = (item) => {
    setEditingShopId(item._id)
    setShopForm({
      name: item.name || '',
      description: item.description || '',
      price: String(item.price ?? ''),
      discountPrice: String(item.discountPrice ?? 0),
      stock: String(item.stock ?? 0),
      badge: item.badge || '',
      category: item.category?._id || item.category || categories[0]?._id || '',
      image: item.image || '',
      isFeatured: Boolean(item.isFeatured)
    })
    setShopModalOpen(true)
  }

  const handleSaveShopProduct = async (event) => {
    event.preventDefault()
    setSavingShop(true)

    try {
      const payload = {
        name: shopForm.name.trim(),
        description: shopForm.description.trim(),
        price: Number(shopForm.price),
        discountPrice: Number(shopForm.discountPrice || 0),
        stock: Number(shopForm.stock || 0),
        badge: shopForm.badge.trim(),
        category: shopForm.category,
        image: shopForm.image.trim(),
        isFeatured: Boolean(shopForm.isFeatured)
      }

      const url = editingShopId
        ? `${backendUrl}/api/shop/${editingShopId}`
        : `${backendUrl}/api/shop`
      const method = editingShopId ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      })
      const data = await res.json().catch(() => null)
      if (!res.ok) throw new Error(data?.message || 'Failed to save product')

      setShopModalOpen(false)
      showToast('success', editingShopId ? 'Product updated!' : 'New shop product added!')
      await fetchAdminData()
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Product save failed')
    } finally {
      setSavingShop(false)
    }
  }

  const handleDeleteShopProduct = async (productId) => {
    try {
      const res = await fetch(`${backendUrl}/api/shop/${productId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('Could not delete product')
      setShopProducts((prev) => prev.filter((item) => item._id !== productId))
      showToast('success', 'Shop product removed.')
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Delete failed')
    }
  }

  const handleToggleUserRole = async (user) => {
    const nextRole = user.role === 'admin' ? 'user' : 'admin'
    try {
      const res = await fetch(`${backendUrl}/api/users/${user._id}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ role: nextRole })
      })
      if (!res.ok) throw new Error('Role update failed')
      setUsers((prev) => prev.map((u) => (u._id === user._id ? { ...u, role: nextRole } : u)))
      showToast('success', `${user.name} is now ${nextRole}.`)
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Role update failed')
    }
  }

  const handleToggleUserStatus = async (user) => {
    const nextActive = !user.isActive
    try {
      const res = await fetch(`${backendUrl}/api/users/${user._id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ isActive: nextActive })
      })
      if (!res.ok) throw new Error('Account status update failed')
      setUsers((prev) => prev.map((u) => (u._id === user._id ? { ...u, isActive: nextActive } : u)))
      showToast('success', `${user.name} ${nextActive ? 'activated' : 'deactivated'}.`)
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Status update failed')
    }
  }

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return orders.filter((order) => {
      const matchStatus = statusFilter === 'all' || order.status === statusFilter
      const matchSearch =
        !q ||
        order._id?.toLowerCase().includes(q) ||
        order.address?.fullName?.toLowerCase().includes(q) ||
        order.user?.name?.toLowerCase().includes(q) ||
        order.user?.email?.toLowerCase().includes(q) ||
        (order.items || []).some((i) => i.name?.toLowerCase().includes(q))
      return matchStatus && matchSearch
    })
  }, [orders, statusFilter, searchQuery])

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return services
    return services.filter(
      (s) => s.name?.toLowerCase().includes(q) || s.description?.toLowerCase().includes(q)
    )
  }, [services, searchQuery])

  const filteredShopProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return shopProducts
    return shopProducts.filter(
      (p) => p.name?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q)
    )
  }, [shopProducts, searchQuery])

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return users
    return users.filter(
      (u) =>
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.role?.toLowerCase().includes(q)
    )
  }, [users, searchQuery])

  const totalRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, o) => sum + Number(o.totalPrice || 0), 0),
    [orders]
  )

  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'pending').length,
    [orders]
  )

  const completedOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'completed').length,
    [orders]
  )

  const activePipelineCount = useMemo(
    () => orders.filter((o) => ['confirmed', 'on-the-way', 'in-progress'].includes(o.status)).length,
    [orders]
  )

  const lowStockItems = useMemo(
    () => shopProducts.filter((item) => Number(item.stock ?? 0) <= 15),
    [shopProducts]
  )

  const completionRate = orders.length > 0 ? Math.round((completedOrdersCount / orders.length) * 100) : 0

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders & Bookings', icon: ClipboardList, badge: pendingOrdersCount > 0 ? pendingOrdersCount : null },
    { id: 'services', label: 'Services Catalog', icon: Wrench, count: services.length },
    { id: 'shop', label: 'Shop Inventory', icon: Package, count: shopProducts.length },
    { id: 'team', label: 'Team Specialists', icon: Award, count: teamMembers.length },
    { id: 'blog', label: 'Blog Journal', icon: BookOpen, count: blogPosts.length },
    { id: 'users', label: 'Users & Staff', icon: Users, count: users.length },
    { id: 'chat', label: 'Support Chat', icon: MessageSquare, badge: chatUnreadCount > 0 ? chatUnreadCount : null }
  ]

  const currentTitle = navItems.find((item) => item.id === activeTab)?.label || 'Overview'

  if (sessionStatus !== 'loading' && !isAdmin) {
    return (
      <div className='flex min-h-screen items-center justify-center bg-[#f4f6fa] px-6'>
        <div className='max-w-lg rounded-[32px] border border-slate-200 bg-white p-10 text-center shadow-xl'>
          <div className='mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-500'>
            <ShieldAlert size={32} />
          </div>
          <h1 className='mt-5 text-3xl font-black text-slate-950'>Admin Access Required</h1>
          <p className='mt-2 text-sm text-slate-600'>
            Only verified staff accounts can access the CarCleanify Admin Console.
          </p>
          <div className='mt-7 flex justify-center gap-3'>
            <Link
              href='/login?role=admin'
              className='rounded-full bg-slate-950 px-6 py-3 text-sm font-bold text-white transition hover:bg-amber-400 hover:text-slate-950'
            >
              Admin Sign In
            </Link>
            <Link
              href='/dashboard'
              className='rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700'
            >
              Member Dashboard
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const sidebarContent = (
    <div className='flex h-full flex-col border-r border-white/10 bg-[#090c14] px-5 py-6 text-white'>
      {/* Brand */}
      <div className='flex items-center justify-between gap-3'>
        <Link href='/' className='flex items-center gap-3'>
          <Image className='h-9 w-9 object-contain' src='/logo.png' width={36} height={36} alt='CarCleanify logo' />
          <div>
            <p className='text-base font-black tracking-tight text-white'>CarCleanify</p>
            <span className='inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.22em] text-amber-400'>
              <Sparkles size={10} />
              Admin Console
            </span>
          </div>
        </Link>
        <button
          type='button'
          onClick={() => setMobileMenuOpen(false)}
          className='rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden'
          aria-label='Close sidebar'
        >
          <X size={20} />
        </button>
      </div>

      {/* Admin Card */}
      <div className='mt-6 rounded-2xl border border-amber-400/20 bg-linear-to-br from-white/[0.06] to-amber-500/[0.05] p-4'>
        <div className='flex items-center gap-3'>
          <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-amber-400 to-orange-500 text-xs font-black text-slate-950'>
            {(session?.user?.name || 'AD').slice(0, 2).toUpperCase()}
          </div>
          <div className='min-w-0'>
            <p className='truncate text-sm font-bold text-white'>{session?.user?.name || 'Admin Staff'}</p>
            <p className='truncate text-xs text-slate-400'>{session?.user?.email}</p>
          </div>
        </div>
        <div className='mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px]'>
          <span className='inline-flex items-center gap-1 font-semibold text-emerald-400'>
            <span className='h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse' />
            Online
          </span>
          <span className='rounded-full bg-amber-400/15 px-2.5 py-0.5 font-bold uppercase tracking-wider text-amber-300'>
            Verified Admin
          </span>
        </div>
      </div>

      {/* Nav Links */}
      <div className='mt-7'>
        <p className='mb-2.5 px-3 text-[10px] font-bold uppercase tracking-[0.25em] text-slate-500'>
          Operations
        </p>
        <nav className='flex flex-col gap-1.5'>
          {navItems.map((item) => {
            const Icon = item.icon
            const active = activeTab === item.id
            return (
              <button
                key={item.id}
                type='button'
                onClick={() => {
                  setActiveTab(item.id)
                  setSearchQuery('')
                  setMobileMenuOpen(false)
                }}
                className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-3 text-left text-sm font-semibold transition ${
                  active
                    ? 'bg-linear-to-r from-amber-400 to-orange-500 text-slate-950 shadow-lg shadow-amber-950/30'
                    : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <span className='flex items-center gap-3'>
                  <Icon size={17} />
                  <span>{item.label}</span>
                </span>
                {item.badge ? (
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-black ${active ? 'bg-slate-950 text-amber-300' : 'bg-amber-500 text-slate-950'}`}>
                    {item.badge}
                  </span>
                ) : typeof item.count === 'number' ? (
                  <span className={`text-xs font-bold ${active ? 'text-slate-950/75' : 'text-slate-500'}`}>
                    {item.count}
                  </span>
                ) : null}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Bottom Links */}
      <div className='mt-auto space-y-2 border-t border-white/10 pt-5'>
        <Link
          href='/dashboard'
          className='flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10'
        >
          <span className='flex items-center gap-2'>
            <UserCheck size={15} className='text-slate-400' />
            Member View
          </span>
          <ExternalLink size={13} className='text-slate-400' />
        </Link>
        <Link
          href='/'
          className='flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10'
        >
          <span className='flex items-center gap-2'>
            <Layers size={15} className='text-slate-400' />
            Back to Website
          </span>
          <ExternalLink size={13} className='text-slate-400' />
        </Link>
        <button
          type='button'
          onClick={() => signOut({ callbackUrl: '/login?role=admin' })}
          className='flex w-full items-center justify-center gap-2 rounded-full border border-rose-500/25 bg-rose-500/10 px-4 py-2.5 text-xs font-bold text-rose-200 transition hover:bg-rose-500/20'
        >
          <LogOut size={15} />
          Sign Out
        </button>
      </div>
    </div>
  )

  return (
    <div className='min-h-screen bg-[#f4f6fa] text-slate-900'>
      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className='fixed inset-0 z-50 lg:hidden'>
          <div className='absolute inset-0 bg-black/55 backdrop-blur-xs' onClick={() => setMobileMenuOpen(false)} />
          <aside className='relative h-full w-72 max-w-[85vw]'>{sidebarContent}</aside>
        </div>
      )}

      {/* Desktop Fixed Sidebar */}
      <aside className='fixed left-0 top-0 hidden h-screen w-72 lg:block'>{sidebarContent}</aside>

      {/* Main Content Area */}
      <div className='flex min-h-screen flex-col lg:pl-72'>
        {/* Sticky 2026 Glass Top Command Bar */}
        <header className='sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 px-6 py-4 backdrop-blur-xl'>
          <div className='mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4'>
            <div className='flex items-center gap-3'>
              <button
                type='button'
                onClick={() => setMobileMenuOpen(true)}
                className='inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-700 lg:hidden'
                aria-label='Open menu'
              >
                <Menu size={18} />
              </button>
              <div>
                <p className='text-[11px] font-bold uppercase tracking-[0.22em] text-slate-400'>
                  CarCleanify Admin / {activeTab}
                </p>
                <h1 className='text-xl font-black tracking-tight text-slate-950 sm:text-2xl'>
                  {currentTitle}
                </h1>
              </div>
            </div>

            <div className='flex flex-wrap items-center gap-3'>
              {activeTab !== 'overview' && activeTab !== 'chat' && (
                <div className='relative w-56 sm:w-64'>
                  <Search size={15} className='absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400' />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={`Search ${activeTab}...`}
                    className='w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-9 pr-4 text-xs font-medium outline-none focus:border-slate-950 focus:bg-white'
                  />
                </div>
              )}

              <button
                type='button'
                onClick={fetchAdminData}
                className='inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:border-slate-950 hover:text-slate-950'
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                Sync
              </button>

              <button
                type='button'
                onClick={openCreateService}
                className='hidden items-center gap-1.5 rounded-full bg-slate-950 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-600 sm:inline-flex'
              >
                <Plus size={14} />
                New Service
              </button>

              <button
                type='button'
                onClick={openCreateShop}
                className='hidden items-center gap-1.5 rounded-full bg-linear-to-r from-amber-400 to-orange-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:opacity-95 sm:inline-flex'
              >
                <Plus size={14} />
                New Product
              </button>
            </div>
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className='mx-auto w-full max-w-7xl flex-1 space-y-6 px-6 py-7'>
          {feedback.text && (
            <div
              className={`flex items-center gap-2 rounded-2xl border px-5 py-3.5 text-sm font-semibold shadow-sm ${
                feedback.type === 'error'
                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800'
              }`}
            >
              <CheckCircle2 size={17} />
              {feedback.text}
            </div>
          )}

          {/* ── TAB 0: OVERVIEW ────────────────────────────── */}
          {activeTab === 'overview' && (
            <div className='space-y-6'>
              {/* 4 KPI Bento Cards */}
              <section className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
                <div className='rounded-[28px] border border-slate-200/80 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-lg'>
                  <div className='flex items-center justify-between'>
                    <span className='text-xs font-bold uppercase tracking-[0.2em] text-slate-400'>Total Revenue</span>
                    <div className='flex h-10 w-10 items-center justify-center rounded-2xl bg-linear-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/20'>
                      <DollarSign size={18} />
                    </div>
                  </div>
                  <p className='mt-4 text-3xl font-black tracking-tight text-slate-950'>
                    ৳{totalRevenue.toLocaleString()}
                  </p>
                  <p className='mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-600'>
                    <ArrowUpRight size={14} /> Excl. cancelled orders
                  </p>
                </div>

                <div className='rounded-[28px] border border-slate-200/80 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-lg'>
                  <div className='flex items-center justify-between'>
                    <span className='text-xs font-bold uppercase tracking-[0.2em] text-slate-400'>Orders Queue</span>
                    <div className='flex h-10 w-10 items-center justify-center rounded-2xl bg-linear-to-br from-amber-400 to-orange-500 text-slate-950 shadow-md shadow-amber-500/20'>
                      <ClipboardList size={18} />
                    </div>
                  </div>
                  <p className='mt-4 text-3xl font-black tracking-tight text-slate-950'>{orders.length}</p>
                  <div className='mt-2 flex flex-wrap gap-2 text-[11px] font-bold'>
                    <span className='rounded-full bg-amber-50 px-2.5 py-0.5 text-amber-700'>
                      {pendingOrdersCount} pending
                    </span>
                    <span className='rounded-full bg-sky-50 px-2.5 py-0.5 text-sky-700'>
                      {activePipelineCount} in progress
                    </span>
                  </div>
                </div>

                <div className='rounded-[28px] border border-slate-200/80 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-lg'>
                  <div className='flex items-center justify-between'>
                    <span className='text-xs font-bold uppercase tracking-[0.2em] text-slate-400'>Catalog Items</span>
                    <div className='flex h-10 w-10 items-center justify-center rounded-2xl bg-linear-to-br from-red-500 to-orange-500 text-white shadow-md shadow-red-500/20'>
                      <Layers size={18} />
                    </div>
                  </div>
                  <p className='mt-4 text-3xl font-black tracking-tight text-slate-950'>
                    {services.length + shopProducts.length}
                  </p>
                  <p className='mt-2 text-xs font-medium text-slate-500'>
                    {services.length} services · {shopProducts.length} shop products
                  </p>
                </div>

                <div className='rounded-[28px] border border-slate-200/80 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-lg'>
                  <div className='flex items-center justify-between'>
                    <span className='text-xs font-bold uppercase tracking-[0.2em] text-slate-400'>Members & Staff</span>
                    <div className='flex h-10 w-10 items-center justify-center rounded-2xl bg-linear-to-br from-slate-800 to-slate-950 text-white shadow-md'>
                      <Users size={18} />
                    </div>
                  </div>
                  <p className='mt-4 text-3xl font-black tracking-tight text-slate-950'>{users.length}</p>
                  <p className='mt-2 inline-flex items-center gap-1 text-xs font-semibold text-slate-600'>
                    <ShieldCheck size={14} className='text-amber-500' />
                    {users.filter((u) => u.role === 'admin').length} verified admins
                  </p>
                </div>
              </section>

              {/* Bento Recharts Analytics + Alerts */}
              <section className='grid items-start gap-6 xl:grid-cols-[1.35fr_0.65fr]'>
                <AdminAnalyticsCharts
                  orders={orders}
                  orderStatuses={orderStatuses}
                  completionRate={completionRate}
                />

                {/* Quick Studio Health & Low Stock Card */}
                <div className='flex flex-col justify-between gap-5 rounded-[30px] border border-slate-800 bg-[#090c14] p-6 text-white shadow-lg'>
                  <div>
                    <p className='text-xs font-bold uppercase tracking-[0.22em] text-amber-400'>Studio Alerts</p>
                    <h2 className='mt-1 text-xl font-black text-white'>Action Needed</h2>

                    <div className='mt-5 space-y-3'>
                      <button
                        type='button'
                        onClick={() => {
                          setActiveTab('orders')
                          setStatusFilter('pending')
                        }}
                        className='flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-left transition hover:bg-white/10'
                      >
                        <div>
                          <p className='text-sm font-bold text-white'>{pendingOrdersCount} Pending Bookings</p>
                          <p className='text-xs text-slate-400'>Click to review & confirm</p>
                        </div>
                        <ArrowUpRight size={17} className='text-amber-400' />
                      </button>

                      <button
                        type='button'
                        onClick={() => setActiveTab('shop')}
                        className='flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-left transition hover:bg-white/10'
                      >
                        <div className='flex items-center gap-2.5'>
                          <AlertTriangle size={16} className='text-amber-400' />
                          <div>
                            <p className='text-sm font-bold text-white'>{lowStockItems.length} Low-Stock Products</p>
                            <p className='text-xs text-slate-400'>Items with ≤ 15 units left</p>
                          </div>
                        </div>
                        <ArrowUpRight size={17} className='text-amber-400' />
                      </button>
                    </div>
                  </div>

                  <div className='grid grid-cols-2 gap-2.5 pt-2'>
                    <button
                      type='button'
                      onClick={openCreateService}
                      className='rounded-2xl bg-white px-4 py-3 text-xs font-bold text-slate-950 transition hover:bg-slate-200'
                    >
                      + Add Service
                    </button>
                    <button
                      type='button'
                      onClick={openCreateShop}
                      className='rounded-2xl bg-linear-to-r from-amber-400 to-orange-500 px-4 py-3 text-xs font-bold text-slate-950 transition hover:opacity-95'
                    >
                      + Add Product
                    </button>
                  </div>
                </div>
              </section>

              {/* Recent Orders Preview */}
              <section className='rounded-[30px] border border-slate-200/80 bg-white p-6 shadow-xs'>
                <div className='mb-5 flex flex-wrap items-center justify-between gap-3'>
                  <div>
                    <p className='text-xs font-bold uppercase tracking-[0.22em] text-red-500'>Live Feed</p>
                    <h2 className='mt-1 text-xl font-black text-slate-950'>Latest Bookings & Orders</h2>
                  </div>
                  <button
                    type='button'
                    onClick={() => setActiveTab('orders')}
                    className='rounded-full bg-slate-950 px-4 py-2 text-xs font-bold text-white transition hover:bg-red-600'
                  >
                    Manage All Orders →
                  </button>
                </div>

                {loading ? (
                  <div className='h-40 animate-pulse rounded-2xl bg-slate-100' />
                ) : orders.length === 0 ? (
                  <p className='py-8 text-center text-sm text-slate-500'>No orders in MongoDB yet.</p>
                ) : (
                  <div className='divide-y divide-slate-100'>
                    {orders.slice(0, 5).map((order) => (
                      <div key={order._id} className='flex flex-wrap items-center justify-between gap-4 py-3.5'>
                        <div className='flex items-center gap-3'>
                          <div className='flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-xs font-black text-amber-400'>
                            {(order.address?.fullName || order.user?.name || 'CU').slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className='text-sm font-bold text-slate-950'>
                              {order.address?.fullName || order.user?.name || 'Customer'}
                            </p>
                            <p className='text-xs text-slate-500'>
                              {(order.items || []).map((i) => i.name).join(', ')} · {order.scheduledTime}
                            </p>
                          </div>
                        </div>

                        <div className='flex items-center gap-3'>
                          <span className='text-sm font-black text-slate-950'>
                            ৳{Number(order.totalPrice || 0).toLocaleString()}
                          </span>
                          <select
                            value={order.status}
                            onChange={(e) => handleOrderStatusChange(order._id, e.target.value)}
                            className={`rounded-full border px-3 py-1 text-xs font-bold uppercase outline-none ${
                              statusBadgeColors[order.status] || 'border-slate-200 bg-slate-100 text-slate-700'
                            }`}
                          >
                            {orderStatuses.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* ── TAB 1: ORDERS ──────────────────────────────── */}
          {activeTab === 'orders' && (
            <section className='space-y-5'>
              <div className='flex flex-wrap items-center justify-between gap-3'>
                <div className='flex flex-wrap gap-2'>
                  {['all', ...orderStatuses].map((st) => (
                    <button
                      key={st}
                      type='button'
                      onClick={() => setStatusFilter(st)}
                      className={`rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition ${
                        statusFilter === st
                          ? 'border-slate-950 bg-slate-950 text-white shadow-xs'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <button
                  type='button'
                  disabled={filteredOrders.length === 0}
                  onClick={() => downloadOrdersCsv(filteredOrders)}
                  className='inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 transition hover:border-slate-950 hover:bg-slate-950 hover:text-white disabled:opacity-50'
                >
                  <Download size={14} />
                  Export CSV ({filteredOrders.length})
                </button>
              </div>

              {loading ? (
                <div className='space-y-4'>
                  {[...Array(3)].map((_, idx) => (
                    <div key={idx} className='h-32 animate-pulse rounded-[28px] bg-white p-6' />
                  ))}
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className='rounded-[28px] border border-slate-200 bg-white p-12 text-center text-slate-500'>
                  No orders match your filter.
                </div>
              ) : (
                <div className='space-y-4'>
                  {filteredOrders.map((order) => {
                    const customerName = order.address?.fullName || order.user?.name || 'Customer'
                    const initials = customerName.slice(0, 2).toUpperCase()
                    return (
                      <article
                        key={order._id}
                        className='rounded-[28px] border border-slate-200/90 bg-white p-6 shadow-xs transition hover:shadow-md'
                      >
                        <div className='flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between'>
                          <div className='flex items-start gap-4'>
                            <div className='flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-950 text-sm font-black text-amber-400'>
                              {initials}
                            </div>

                            <div className='space-y-2'>
                              <div className='flex flex-wrap items-center gap-2'>
                                <span
                                  className={`rounded-full border px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                                    statusBadgeColors[order.status] || 'border-slate-200 bg-slate-100 text-slate-700'
                                  }`}
                                >
                                  {order.status}
                                </span>
                                <span className='font-mono text-xs text-slate-400'>#{order._id.slice(-8)}</span>
                                <span className='inline-flex items-center gap-1 text-xs font-medium text-slate-500'>
                                  <Calendar size={12} className='text-red-500' />
                                  {new Date(order.scheduledDate).toLocaleDateString()}
                                </span>
                                <span className='inline-flex items-center gap-1 text-xs font-medium text-slate-500'>
                                  <Clock size={12} className='text-red-500' />
                                  {order.scheduledTime}
                                </span>
                              </div>

                              <h3 className='text-lg font-black text-slate-950'>
                                {customerName}{' '}
                                <span className='text-sm font-medium text-slate-500'>
                                  · {order.address?.phone || order.user?.email}
                                </span>
                              </h3>

                              <div className='flex flex-wrap gap-2'>
                                {(order.items || []).map((item, idx) => (
                                  <span
                                    key={`${order._id}-item-${idx}`}
                                    className='inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700'
                                  >
                                    {item.name} <span className='text-red-600'>×{item.quantity}</span>
                                  </span>
                                ))}
                              </div>

                              <p className='flex items-center gap-1.5 text-xs text-slate-500'>
                                <MapPin size={13} className='text-slate-400' />
                                {order.address?.street}, {order.address?.city} · Payment:{' '}
                                <span className='font-bold uppercase text-slate-700'>{order.paymentMethod}</span>
                              </p>
                            </div>
                          </div>

                          <div className='flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 lg:justify-end lg:border-t-0 lg:pt-0'>
                            <div className='text-left lg:text-right'>
                              <p className='text-[11px] font-bold uppercase tracking-wider text-slate-400'>Order Total</p>
                              <p className='text-2xl font-black text-slate-950'>
                                ৳{Number(order.totalPrice || 0).toLocaleString()}
                              </p>
                            </div>

                            <select
                              value={order.status}
                              onChange={(e) => handleOrderStatusChange(order._id, e.target.value)}
                              className='rounded-full border border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-900 outline-none transition hover:border-slate-950 focus:border-slate-950'
                            >
                              {orderStatuses.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </article>
                    )
                  })}
                </div>
              )}
            </section>
          )}

          {/* ── TAB 2: SERVICES CRUD ───────────────────────── */}
          {activeTab === 'services' && (
            <section className='space-y-5'>
              <div className='flex flex-wrap items-center justify-between gap-4'>
                <h2 className='text-xl font-black text-slate-950'>All Detailing Packages ({filteredServices.length})</h2>
                <button
                  type='button'
                  onClick={openCreateService}
                  className='inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-600'
                >
                  <Plus size={15} />
                  Add Service
                </button>
              </div>

              <div className='grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
                {filteredServices.map((service) => (
                  <div
                    key={service._id}
                    className='group flex flex-col overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-xs transition hover:-translate-y-1 hover:shadow-lg'
                  >
                    <div className='relative h-44 overflow-hidden bg-slate-100'>
                      <img
                        src={resolveCatalogImage(service.image, service.name, fallbackImage)}
                        alt={service.name}
                        className='h-full w-full object-cover transition duration-500 group-hover:scale-105'
                        onError={(e) => {
                          e.currentTarget.onerror = null
                          e.currentTarget.src = fallbackImage
                        }}
                      />
                      <div className='absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent' />
                      {service.popular && (
                        <span className='absolute left-3 top-3 rounded-full bg-red-500 px-3 py-1 text-[11px] font-bold text-white shadow'>
                          Popular
                        </span>
                      )}
                      <span className='absolute bottom-3 right-3 rounded-xl bg-white/95 px-3 py-1 text-sm font-black text-slate-950 shadow'>
                        ৳{Number(service.price || 0).toLocaleString()}
                      </span>
                    </div>
                    <div className='flex flex-1 flex-col p-5'>
                      <p className='text-[11px] font-bold uppercase tracking-wider text-red-500'>
                        {service.duration}
                      </p>
                      <h3 className='mt-1 text-base font-black text-slate-950'>{service.name}</h3>
                      <p className='mt-1 line-clamp-2 text-xs text-slate-600'>{service.description}</p>
                      <div className='mt-auto flex gap-2 pt-4'>
                        <button
                          type='button'
                          onClick={() => openEditService(service)}
                          className='inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-slate-300 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-950 hover:text-white'
                        >
                          <Edit3 size={13} /> Edit
                        </button>
                        <button
                          type='button'
                          onClick={() => handleDeleteService(service._id)}
                          className='inline-flex items-center justify-center rounded-full border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100'
                          aria-label='Delete service'
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ── TAB 3: SHOP PRODUCTS CRUD ──────────────────── */}
          {activeTab === 'shop' && (
            <section className='space-y-5'>
              <div className='flex flex-wrap items-center justify-between gap-4'>
                <h2 className='text-xl font-black text-slate-950'>All Shop Products ({filteredShopProducts.length})</h2>
                <button
                  type='button'
                  onClick={openCreateShop}
                  className='inline-flex items-center gap-2 rounded-full bg-linear-to-r from-amber-400 to-orange-500 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-slate-950 transition hover:opacity-95'
                >
                  <Plus size={15} />
                  Add Product
                </button>
              </div>

              <div className='grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
                {filteredShopProducts.map((item) => {
                  const stockNum = Number(item.stock ?? 0)
                  return (
                    <div
                      key={item._id}
                      className='group flex flex-col overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-xs transition hover:-translate-y-1 hover:shadow-lg'
                    >
                      <div className='relative h-44 overflow-hidden bg-slate-100'>
                        <img
                          src={resolveCatalogImage(item.image, item.name, fallbackImage)}
                          alt={item.name}
                          className='h-full w-full object-cover transition duration-500 group-hover:scale-105'
                          onError={(e) => {
                            e.currentTarget.onerror = null
                            e.currentTarget.src = fallbackImage
                          }}
                        />
                        <div className='absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent' />
                        {item.badge && (
                          <span className='absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase text-slate-900 shadow'>
                            {item.badge}
                          </span>
                        )}
                        <span className='absolute bottom-3 right-3 rounded-xl bg-white/95 px-3 py-1 text-sm font-black text-slate-950 shadow'>
                          ৳{Number(item.price || 0).toLocaleString()}
                        </span>
                      </div>
                      <div className='flex flex-1 flex-col p-4'>
                        <div className='flex items-center justify-between text-[11px] font-bold'>
                          <span className={stockNum > 5 ? 'text-emerald-600' : 'text-amber-600'}>
                            {stockNum > 0 ? `${stockNum} in stock` : 'Out of stock'}
                          </span>
                          {item.isFeatured && (
                            <span className='rounded-full bg-amber-50 px-2 py-0.5 text-amber-700'>Featured</span>
                          )}
                        </div>
                        <h3 className='mt-1.5 text-base font-black text-slate-950'>{item.name}</h3>
                        <p className='mt-1 line-clamp-2 text-xs text-slate-600'>{item.description}</p>
                        <div className='mt-auto flex gap-2 pt-4'>
                          <button
                            type='button'
                            onClick={() => openEditShop(item)}
                            className='inline-flex flex-1 items-center justify-center gap-1 rounded-full border border-slate-300 py-1.5 text-xs font-bold text-slate-800 transition hover:bg-slate-950 hover:text-white'
                          >
                            <Edit3 size={12} /> Edit
                          </button>
                          <button
                            type='button'
                            onClick={() => handleDeleteShopProduct(item._id)}
                            className='inline-flex items-center justify-center rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 transition hover:bg-rose-100'
                            aria-label='Delete product'
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {/* ── TAB 4: USERS MANAGEMENT ────────────────────── */}
          {activeTab === 'users' && (
            <section className='space-y-5'>
              <h2 className='text-xl font-black text-slate-950'>Registered Accounts ({filteredUsers.length})</h2>
              <div className='overflow-x-auto rounded-[28px] border border-slate-200 bg-white shadow-xs'>
                <table className='w-full min-w-[680px] text-left text-sm'>
                  <thead className='border-b border-slate-200 bg-slate-50/80 text-xs font-bold uppercase tracking-wider text-slate-500'>
                    <tr>
                      <th className='px-6 py-4'>User</th>
                      <th className='px-6 py-4'>Phone</th>
                      <th className='px-6 py-4'>Role</th>
                      <th className='px-6 py-4'>Status</th>
                      <th className='px-6 py-4 text-right'>Actions</th>
                    </tr>
                  </thead>
                  <tbody className='divide-y divide-slate-100'>
                    {filteredUsers.map((user) => {
                      const isSelf = user.email === session?.user?.email
                      const initials = (user.name || user.email || 'U').slice(0, 2).toUpperCase()
                      return (
                        <tr key={user._id} className='transition hover:bg-slate-50/80'>
                          <td className='px-6 py-4'>
                            <div className='flex items-center gap-3'>
                              <div className='flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-xs font-black text-amber-400'>
                                {initials}
                              </div>
                              <div>
                                <p className='font-bold text-slate-950'>{user.name}</p>
                                <p className='text-xs text-slate-500'>{user.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className='px-6 py-4 text-slate-600'>{user.phone || '—'}</td>
                          <td className='px-6 py-4'>
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
                                user.role === 'admin'
                                  ? 'bg-amber-100 text-amber-900'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {user.role}
                            </span>
                          </td>
                          <td className='px-6 py-4'>
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                                user.isActive
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  user.isActive ? 'bg-emerald-500' : 'bg-rose-500'
                                }`}
                              />
                              {user.isActive ? 'Active' : 'Disabled'}
                            </span>
                          </td>
                          <td className='px-6 py-4 text-right'>
                            {isSelf ? (
                              <span className='rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500'>
                                You
                              </span>
                            ) : (
                              <div className='inline-flex gap-2'>
                                <button
                                  type='button'
                                  onClick={() => handleToggleUserRole(user)}
                                  className='rounded-full border border-slate-300 px-3.5 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-950 hover:text-white'
                                >
                                  Make {user.role === 'admin' ? 'User' : 'Admin'}
                                </button>
                                <button
                                  type='button'
                                  onClick={() => handleToggleUserStatus(user)}
                                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                                    user.isActive
                                      ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                                      : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                  }`}
                                >
                                  {user.isActive ? 'Disable' : 'Enable'}
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}
          {/* ── TAB 5: TEAM MANAGEMENT ─────────────────────── */}
          {activeTab === 'team' && (
            <AdminTeamPanel
              members={teamMembers}
              services={services}
              backendUrl={backendUrl}
              token={token}
              searchQuery={searchQuery}
              onRefresh={fetchAdminData}
              showToast={showToast}
            />
          )}

          {/* ── TAB 6: BLOG MANAGEMENT ─────────────────────── */}
          {activeTab === 'blog' && (
            <AdminBlogPanel
              posts={blogPosts}
              services={services}
              backendUrl={backendUrl}
              token={token}
              searchQuery={searchQuery}
              onRefresh={fetchAdminData}
              showToast={showToast}
            />
          )}

          {/* ── TAB 7: SUPPORT CHAT ────────────────────────── */}
          {activeTab === 'chat' && (
            <AdminChatPanel
              backendUrl={backendUrl}
              token={token}
              onUnreadCountChange={setChatUnreadCount}
            />
          )}
        </main>
      </div>

      {/* ── SERVICE MODAL ────────────────────────────────── */}
      {serviceModalOpen && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs'>
          <div className='max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[32px] bg-white p-7 shadow-2xl'>
            <div className='mb-5 flex items-center justify-between'>
              <h3 className='text-xl font-black text-slate-950'>
                {editingServiceId ? 'Edit Service' : 'Create New Service'}
              </h3>
              <button
                type='button'
                onClick={() => setServiceModalOpen(false)}
                className='rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-100'
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveService} className='space-y-4'>
              <input
                value={serviceForm.name}
                onChange={(e) => setServiceForm((p) => ({ ...p, name: e.target.value }))}
                required
                placeholder='Service Name'
                className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
              />
              <textarea
                rows={3}
                value={serviceForm.description}
                onChange={(e) => setServiceForm((p) => ({ ...p, description: e.target.value }))}
                required
                placeholder='Description'
                className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
              />
              <div className='grid grid-cols-2 gap-3'>
                <input
                  type='number'
                  value={serviceForm.price}
                  onChange={(e) => setServiceForm((p) => ({ ...p, price: e.target.value }))}
                  required
                  placeholder='Price (৳)'
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                />
                <input
                  type='number'
                  value={serviceForm.discountPrice}
                  onChange={(e) => setServiceForm((p) => ({ ...p, discountPrice: e.target.value }))}
                  placeholder='Discount Price (optional)'
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                />
              </div>
              <div className='grid grid-cols-2 gap-3'>
                <input
                  value={serviceForm.duration}
                  onChange={(e) => setServiceForm((p) => ({ ...p, duration: e.target.value }))}
                  required
                  placeholder='Duration (e.g. 45 mins)'
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                />
                <select
                  value={serviceForm.category}
                  onChange={(e) => setServiceForm((p) => ({ ...p, category: e.target.value }))}
                  required
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                >
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <ImageUploadField
                value={serviceForm.image}
                onChange={(url) => setServiceForm((p) => ({ ...p, image: url }))}
                onError={(msg) => showToast('error', msg)}
                backendUrl={backendUrl}
                token={token}
                accent='red'
              />
              <input
                value={serviceForm.features}
                onChange={(e) => setServiceForm((p) => ({ ...p, features: e.target.value }))}
                placeholder='Features separated by commas (Foam Wash, Wax, Interior)'
                className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
              />
              <label className='flex items-center gap-2 text-sm font-semibold text-slate-700'>
                <input
                  type='checkbox'
                  checked={serviceForm.popular}
                  onChange={(e) => setServiceForm((p) => ({ ...p, popular: e.target.checked }))}
                  className='h-4 w-4 accent-red-500'
                />
                Mark as Popular Service
              </label>

              <button
                type='submit'
                disabled={savingService}
                className='w-full rounded-full bg-slate-950 py-3.5 text-sm font-bold text-white transition hover:bg-red-600 disabled:opacity-60'
              >
                {savingService ? 'Saving...' : editingServiceId ? 'Update Service' : 'Create Service'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ── SHOP PRODUCT MODAL ──────────────────────────── */}
      {shopModalOpen && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs'>
          <div className='max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[32px] bg-white p-7 shadow-2xl'>
            <div className='mb-5 flex items-center justify-between'>
              <h3 className='text-xl font-black text-slate-950'>
                {editingShopId ? 'Edit Shop Product' : 'Add Shop Product'}
              </h3>
              <button
                type='button'
                onClick={() => setShopModalOpen(false)}
                className='rounded-full border border-slate-200 p-2 text-slate-500 hover:bg-slate-100'
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveShopProduct} className='space-y-4'>
              <input
                value={shopForm.name}
                onChange={(e) => setShopForm((p) => ({ ...p, name: e.target.value }))}
                required
                placeholder='Product Name'
                className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
              />
              <textarea
                rows={3}
                value={shopForm.description}
                onChange={(e) => setShopForm((p) => ({ ...p, description: e.target.value }))}
                placeholder='Description'
                className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
              />
              <div className='grid grid-cols-3 gap-3'>
                <input
                  type='number'
                  value={shopForm.price}
                  onChange={(e) => setShopForm((p) => ({ ...p, price: e.target.value }))}
                  required
                  placeholder='Price (৳)'
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                />
                <input
                  type='number'
                  value={shopForm.discountPrice}
                  onChange={(e) => setShopForm((p) => ({ ...p, discountPrice: e.target.value }))}
                  placeholder='Discount'
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                />
                <input
                  type='number'
                  value={shopForm.stock}
                  onChange={(e) => setShopForm((p) => ({ ...p, stock: e.target.value }))}
                  placeholder='Stock'
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                />
              </div>
              <div className='grid grid-cols-2 gap-3'>
                <input
                  value={shopForm.badge}
                  onChange={(e) => setShopForm((p) => ({ ...p, badge: e.target.value }))}
                  placeholder='Badge (e.g. Hot, New)'
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                />
                <select
                  value={shopForm.category}
                  onChange={(e) => setShopForm((p) => ({ ...p, category: e.target.value }))}
                  required
                  className='w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none focus:border-red-500 focus:bg-white'
                >
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <ImageUploadField
                value={shopForm.image}
                onChange={(url) => setShopForm((p) => ({ ...p, image: url }))}
                onError={(msg) => showToast('error', msg)}
                backendUrl={backendUrl}
                token={token}
                accent='amber'
              />
              <label className='flex items-center gap-2 text-sm font-semibold text-slate-700'>
                <input
                  type='checkbox'
                  checked={shopForm.isFeatured}
                  onChange={(e) => setShopForm((p) => ({ ...p, isFeatured: e.target.checked }))}
                  className='h-4 w-4 accent-red-500'
                />
                Mark as Featured Product
              </label>

              <button
                type='submit'
                disabled={savingShop}
                className='w-full rounded-full bg-slate-950 py-3.5 text-sm font-bold text-white transition hover:bg-red-600 disabled:opacity-60'
              >
                {savingShop ? 'Saving...' : editingShopId ? 'Update Product' : 'Add Product'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminPage
