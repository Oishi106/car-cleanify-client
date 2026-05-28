import DashboardSidebar from '@/components/shared/DashboardSidebar'
import React from 'react'

const layout = ({ children }) => {
  return (
    <div className='min-h-screen bg-slate-100'>
      <DashboardSidebar></DashboardSidebar>
      <div className='min-h-screen pl-70'>{children}</div>
    </div>
  )
}

export default layout