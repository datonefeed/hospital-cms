'use client'

import { Bell, ChevronDown, Menu } from 'lucide-react'
import { useState } from 'react'
import { signOut, useSession } from 'next-auth/react'
import { ROLE_LABELS } from '@/lib/accounts-data'

interface TopbarProps {
  breadcrumb?: Array<{ label: string; href?: string }>
  title?: string
  onMenuClick?: () => void
}

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

export function AdminTopbar({ breadcrumb, title, onMenuClick }: TopbarProps) {
  const defaultBreadcrumb: TopbarProps['breadcrumb'] = [{ label: 'Trang chủ' }, { label: 'Tổng quan' }]
  const displayBreadcrumb = breadcrumb || defaultBreadcrumb
  const [showDropdown, setShowDropdown] = useState(false)
  const { data: session } = useSession()
  const user = session?.user

  return (
    <div className="fixed top-0 left-0 md:left-60 right-0 h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-8 shadow-sm z-30">
      {/* Mobile menu toggle + Breadcrumb or Title */}
      <div className="flex items-center gap-3 text-sm min-w-0">
        {onMenuClick && (
          <button
            onClick={onMenuClick}
            className="md:hidden p-2 -ml-2 hover:bg-gray-100 rounded-lg shrink-0"
            aria-label="Mở menu"
          >
            <Menu size={20} className="text-gray-600" />
          </button>
        )}
        {title ? (
          <span className="text-gray-700 font-medium">{title}</span>
        ) : (
          displayBreadcrumb.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              {idx > 0 && <span className="text-gray-400">/</span>}
              {item.href ? (
                <a href={item.href} className="text-[#0066cc] hover:underline">
                  {item.label}
                </a>
              ) : (
                <span className="text-gray-700">{item.label}</span>
              )}
            </div>
          ))
        )}
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-6">
        {/* Notification */}
        <div className="relative">
          <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <Bell size={20} className="text-gray-600" />
            <span className="absolute top-1 right-1 w-5 h-5 bg-[#ff9900] text-white text-xs rounded-full flex items-center justify-center font-bold">
              3
            </span>
          </button>
        </div>

        {/* Avatar Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0066cc] to-[#ff9900] flex items-center justify-center text-sm font-bold text-white overflow-hidden">
              {user?.image ? (
                <img src={user.image} alt={user.name ?? ''} className="w-full h-full object-cover" />
              ) : (
                user?.name ? initials(user.name) : '...'
              )}
            </div>
            <ChevronDown size={18} className="text-gray-600" />
          </button>

          {/* Dropdown Menu */}
          {showDropdown && (
            <div className="absolute right-0 top-12 w-48 bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-medium text-gray-900">{user?.name ?? 'Đang tải...'}</p>
                <p className="text-xs text-gray-500">{user?.role ? ROLE_LABELS[user.role] : ''}</p>
              </div>
              <ul className="py-2">
                <li>
                  <a href="/account/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    Thông tin tài khoản
                  </a>
                </li>
                <li>
                  <a href="/admin/settings" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    Cài đặt
                  </a>
                </li>
                <li>
                  <button
                    onClick={() => signOut({ callbackUrl: '/login' })}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 border-t border-gray-100"
                  >
                    Đăng xuất
                  </button>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
