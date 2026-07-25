'use client'

import { LayoutDashboard, Globe, FileText, Image, Menu, Settings, User, Stethoscope, Inbox, BookOpen } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { ROLE_LABELS } from '@/lib/accounts-data'

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

interface AdminSidebarProps {
  mobileOpen?: boolean
  onMobileClose?: () => void
}

export function AdminSidebar({ mobileOpen = false, onMobileClose }: AdminSidebarProps) {
  const pathname = usePathname()
  const { data: session } = useSession()
  const user = session?.user

  const menuItems = [
    { icon: LayoutDashboard, label: 'Tổng quan', href: '/admin', id: 'dashboard' },
    { icon: Globe, label: 'Quản lý Landing Page', href: '/admin/pages', id: 'pages' },
    { icon: FileText, label: 'Bài viết / Tin tức', href: '/admin/posts', id: 'posts' },
    { icon: Inbox, label: 'Đăng ký & Góp ý', href: '/admin/submissions', id: 'submissions' },
    { icon: Stethoscope, label: 'Đội ngũ Bác sĩ', href: '/admin/doctors', id: 'doctors' },
    { icon: Image, label: 'Thư viện Media', href: '/admin/media', id: 'media' },
    { icon: Menu, label: 'Menu & Điều hướng', href: '/admin/menu', id: 'menu' },
    { icon: Settings, label: 'Cài đặt website', href: '/admin/settings', id: 'settings' },
    { icon: User, label: 'Tài khoản', href: '/admin/account', id: 'account' },
    { icon: BookOpen, label: 'Hướng dẫn sử dụng', href: '/admin/huong-dan', id: 'guide' },
  ]

  const isActive = (href: string) => {
    if (href === '/admin') return pathname === '/admin'
    return pathname.startsWith(href)
  }

  return (
    <>
      {/* Backdrop — chỉ hiện trên mobile khi drawer mở */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/40 z-40 md:hidden" onClick={onMobileClose} aria-hidden="true" />
      )}

      <aside
        className={`fixed left-0 top-0 h-screen w-60 bg-[#003366] text-white flex flex-col overflow-hidden z-50 transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0`}
      >
        {/* Logo Section */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-lg font-bold text-[#003366]">
              🏥
            </div>
            <div>
              <h1 className="text-sm font-bold leading-tight">Bệnh viện Nhi</h1>
              <p className="text-xs text-gray-300">Trung ương</p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto py-6 px-4">
          <ul className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon
              const active = isActive(item.href)
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={onMobileClose}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all relative ${
                      active
                        ? 'bg-[#0066cc] text-white'
                        : 'text-gray-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {active && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#ff9900] rounded-r" />
                    )}
                    <Icon size={20} className={active ? 'text-white' : ''} />
                    <span className="text-sm font-medium">{item.label}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Admin Profile Section */}
        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0066cc] to-[#ff9900] flex items-center justify-center text-sm font-bold overflow-hidden">
              {user?.image ? (
                <img src={user.image} alt={user.name ?? ''} className="w-full h-full object-cover" />
              ) : (
                user?.name ? initials(user.name) : '...'
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{user?.name ?? 'Đang tải...'}</p>
              <p className="text-xs text-gray-300 truncate">{user?.role ? ROLE_LABELS[user.role] : ''}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
