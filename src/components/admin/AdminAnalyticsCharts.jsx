'use client'

import React, { useMemo } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts'
import { Activity, TrendingUp } from 'lucide-react'

const STATUS_BAR_COLORS = {
  pending: '#f59e0b',
  confirmed: '#0ea5e9',
  'on-the-way': '#6366f1',
  'in-progress': '#f97316',
  completed: '#10b981',
  cancelled: '#f43f5e'
}

const AdminAnalyticsCharts = ({ orders = [], orderStatuses = [], completionRate = 0 }) => {
  const dailySeries = useMemo(() => {
    const byDay = new Map()

    orders.forEach((order) => {
      if (!order?.createdAt && !order?.scheduledDate) return
      const dt = new Date(order.createdAt || order.scheduledDate)
      if (Number.isNaN(dt.getTime())) return
      const key = dt.toISOString().split('T')[0]

      const current = byDay.get(key) || {
        dateKey: key,
        label: dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        revenue: 0,
        bookings: 0
      }

      if (order.status !== 'cancelled') {
        current.revenue += Number(order.totalPrice || 0)
      }
      current.bookings += 1
      byDay.set(key, current)
    })

    const sorted = Array.from(byDay.values()).sort((a, b) => a.dateKey.localeCompare(b.dateKey))
    return sorted.slice(-10)
  }, [orders])

  const statusSeries = useMemo(
    () =>
      orderStatuses.map((status) => ({
        status: status.replace('-', ' '),
        rawStatus: status,
        count: orders.filter((o) => o.status === status).length
      })),
    [orderStatuses, orders]
  )

  return (
    <div className='space-y-6'>
      {/* Revenue Trend AreaChart */}
      <div className='rounded-[30px] border border-slate-200/80 bg-white p-6 shadow-xs'>
        <div className='mb-5 flex flex-wrap items-center justify-between gap-3'>
          <div>
            <p className='text-xs font-bold uppercase tracking-[0.22em] text-slate-400'>
              Revenue Intelligence
            </p>
            <h2 className='mt-1 text-xl font-black text-slate-950'>Daily Revenue &amp; Booking Trend</h2>
          </div>
          <span className='inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-bold text-emerald-700'>
            <TrendingUp size={13} />
            {completionRate}% Completed
          </span>
        </div>

        {dailySeries.length === 0 ? (
          <div className='flex h-56 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 text-xs text-slate-500'>
            Orders will chart here automatically once bookings arrive.
          </div>
        ) : (
          <div className='h-60 w-full'>
            <ResponsiveContainer width='100%' height='100%'>
              <AreaChart data={dailySeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id='revenueGradient' x1='0' y1='0' x2='0' y2='1'>
                    <stop offset='5%' stopColor='#ef4444' stopOpacity={0.32} />
                    <stop offset='95%' stopColor='#ef4444' stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray='3 3' stroke='#e2e8f0' vertical={false} />
                <XAxis
                  dataKey='label'
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `৳${v}`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid #e2e8f0',
                    backgroundColor: '#090c14',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                  formatter={(value, name) => [
                    name === 'revenue' ? `৳${Number(value).toLocaleString()}` : value,
                    name === 'revenue' ? 'Revenue' : 'Orders'
                  ]}
                />
                <Area
                  type='monotone'
                  dataKey='revenue'
                  stroke='#ef4444'
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill='url(#revenueGradient)'
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Status Distribution BarChart */}
      <div className='rounded-[30px] border border-slate-200/80 bg-white p-6 shadow-xs'>
        <div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
          <div>
            <p className='text-xs font-bold uppercase tracking-[0.22em] text-slate-400'>
              Pipeline Distribution
            </p>
            <h3 className='mt-1 text-lg font-black text-slate-950'>Orders by Fulfillment Stage</h3>
          </div>
          <span className='inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700'>
            <Activity size={13} className='text-red-500' />
            {orders.length} Total
          </span>
        </div>

        <div className='h-52 w-full'>
          <ResponsiveContainer width='100%' height='100%'>
            <BarChart data={statusSeries} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray='3 3' stroke='#e2e8f0' vertical={false} />
              <XAxis
                dataKey='status'
                tick={{ fontSize: 10, fill: '#475569' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#64748b' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '14px',
                  border: '1px solid #e2e8f0',
                  backgroundColor: '#090c14',
                  color: '#fff',
                  fontSize: '12px'
                }}
              />
              <Bar dataKey='count' name='Orders' radius={[8, 8, 0, 0]}>
                {statusSeries.map((entry) => (
                  <Cell
                    key={entry.rawStatus}
                    fill={STATUS_BAR_COLORS[entry.rawStatus] || '#0f172a'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

export default AdminAnalyticsCharts
