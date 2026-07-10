'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { ChevronDown, Menu, X } from 'lucide-react'
import type { PublicMenuItem } from '@/lib/public-menu'

function NavLink({
  item,
  className,
  children,
}: {
  item: PublicMenuItem
  className: string
  children?: ReactNode
}) {
  if (!item.href) {
    return (
      <span className={className}>
        {item.label}
        {children}
      </span>
    )
  }
  if (item.href.startsWith('http')) {
    return (
      <a href={item.href} target={item.openInNewTab ? '_blank' : undefined} rel="noopener noreferrer" className={className}>
        {item.label}
        {children}
      </a>
    )
  }
  return (
    <Link href={item.href} prefetch={false} target={item.openInNewTab ? '_blank' : undefined} className={className}>
      {item.label}
      {children}
    </Link>
  )
}

export function NavigationClient({ items }: { items: PublicMenuItem[] }) {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileSubmenuOpen, setMobileSubmenuOpen] = useState<string | null>(null)

  if (items.length === 0) return null

  return (
    <nav className="relative z-40 bg-primary text-white">
      <div className="max-w-7xl mx-auto px-4">
        {/* Desktop menu */}
        <div className="hidden md:flex items-center">
          {items.map((item) => (
            <div
              key={item.id}
              className="relative group"
              onMouseEnter={() => item.children.length > 0 && setActiveDropdown(item.id)}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <NavLink
                item={item}
                className="px-4 py-3 flex items-center gap-1 hover:bg-white/10 transition whitespace-nowrap cursor-pointer"
              >
                {item.children.length > 0 && <ChevronDown size={16} />}
              </NavLink>

              {item.children.length > 0 && (
                <div className="absolute left-0 top-full z-50 w-48 bg-primary border-t-2 border-accent hidden group-hover:block">
                  {item.children.map((child) => (
                    <NavLink
                      key={child.id}
                      item={child}
                      className="block px-4 py-2 hover:bg-white/10 transition text-sm"
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Mobile hamburger toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          className="md:hidden flex items-center gap-2 py-3 font-medium"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          Menu
        </button>

        {/* Mobile menu drawer */}
        {mobileOpen && (
          <div className="md:hidden pb-3 border-t border-white/10">
            {items.map((item) => (
              <div key={item.id}>
                <div className="flex items-center justify-between">
                  <NavLink item={item} className="flex-1 px-2 py-3 hover:bg-white/10 transition" />
                  {item.children.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setMobileSubmenuOpen((cur) => (cur === item.id ? null : item.id))}
                      className="p-3"
                      aria-label={`Mở danh mục con ${item.label}`}
                    >
                      <ChevronDown
                        size={16}
                        className={`transition-transform ${mobileSubmenuOpen === item.id ? 'rotate-180' : ''}`}
                      />
                    </button>
                  )}
                </div>
                {item.children.length > 0 && mobileSubmenuOpen === item.id && (
                  <div className="pl-4 pb-1">
                    {item.children.map((child) => (
                      <NavLink key={child.id} item={child} className="block px-2 py-2 text-sm hover:bg-white/10 transition" />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </nav>
  )
}
