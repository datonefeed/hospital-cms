'use client'

import { useState } from 'react'
import { AdminSidebar } from './sidebar'
import { AdminTopbar } from './topbar'

interface AdminShellProps {
  children: React.ReactNode
  title?: string
}

/** Bọc Sidebar + Topbar dùng chung, quản lý trạng thái mở/đóng drawer sidebar trên mobile. */
export function AdminShell({ children, title }: AdminShellProps) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminSidebar mobileOpen={mobileSidebarOpen} onMobileClose={() => setMobileSidebarOpen(false)} />
      <AdminTopbar title={title} onMenuClick={() => setMobileSidebarOpen(true)} />
      <main className="md:ml-60 mt-16 p-4 md:p-8">{children}</main>
    </div>
  )
}
