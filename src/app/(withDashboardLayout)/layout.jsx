import DashboardSidebar from '@/components/shared/DashboardSidebar'
import React from 'react'

const layout = ({ children }) => {
  return (
    <div className='min-h-screen bg-slate-100'>
      <DashboardSidebar />
      <div className='min-h-screen lg:pl-70'>{children}</div>
    </div>
  )
}

export default layout
