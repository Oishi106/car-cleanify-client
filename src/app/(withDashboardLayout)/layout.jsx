import DashboardSidebar from '@/components/shared/DashboardSidebar'
import React from 'react'

const layout = ({ children }) => {
  return (
    <div className='min-h-screen bg-[#f4f6fa]'>
      <DashboardSidebar />
      <div className='min-h-screen lg:pl-72'>{children}</div>
    </div>
  )
}

export default layout
