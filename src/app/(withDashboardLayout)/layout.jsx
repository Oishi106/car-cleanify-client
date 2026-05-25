import DashboardSidebar from '@/components/shared/DashboardSidebar'
import React from 'react'

const layout = ({ children }) => {
  return (
    <div className='flex gap-4'>
      <DashboardSidebar></DashboardSidebar>
      <div className='ml-55 flex-1'>{children}</div>
    </div>
  )
}

export default layout