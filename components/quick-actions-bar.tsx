'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Phone, CalendarPlus, MessageCircle, MessageSquare, ArrowUp } from 'lucide-react'

interface QuickAction {
  key: string
  label: string
  icon: typeof Phone
  href: string
  external?: boolean
  accent?: boolean
  pulse?: boolean
}

/**
 * Thanh nút truy cập nhanh cố định bên phải (như các trang bệnh viện): gọi hotline, đặt lịch,
 * Zalo/chat, góp ý và nút "lên đầu trang". Hiển thị trên mọi trang public.
 */
export function QuickActionsBar({ phone, zaloUrl }: { phone?: string; zaloUrl?: string }) {
  const [showTop, setShowTop] = useState(false)

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 300)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const telHref = phone ? `tel:${phone.replace(/[^0-9+]/g, '')}` : ''

  const actions: QuickAction[] = [
    ...(phone ? [{ key: 'call', label: `Hotline ${phone}`, icon: Phone, href: telHref, accent: true, pulse: true }] : []),
    { key: 'book', label: 'Đăng ký khám', icon: CalendarPlus, href: '/lien-he' },
    ...(zaloUrl ? [{ key: 'zalo', label: 'Chat Zalo', icon: MessageCircle, href: zaloUrl, external: true }] : []),
    { key: 'feedback', label: 'Góp ý - Phản ánh', icon: MessageSquare, href: '/lien-he' },
  ]

  return (
    <div className="fixed right-3 bottom-20 z-50 flex flex-col items-end gap-3 print:hidden">
      {actions.map((a) => {
        const Icon = a.icon
        const inner = (
          <span className="group flex items-center justify-end">
            <span className="pointer-events-none mr-2 max-w-0 overflow-hidden whitespace-nowrap rounded-full bg-black/75 px-0 py-1.5 text-xs font-medium text-white opacity-0 transition-all duration-300 group-hover:max-w-xs group-hover:px-3 group-hover:opacity-100">
              {a.label}
            </span>
            <span
              className={`relative flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full text-white shadow-lg transition-transform hover:scale-105 ${
                a.accent ? 'bg-accent' : 'bg-primary'
              }`}
            >
              {a.pulse && <span className="absolute inset-0 animate-ping rounded-full bg-accent/60" />}
              <Icon size={22} className="relative" />
            </span>
          </span>
        )
        return a.external ? (
          <a key={a.key} href={a.href} target="_blank" rel="noopener noreferrer" aria-label={a.label}>
            {inner}
          </a>
        ) : a.href.startsWith('tel:') ? (
          <a key={a.key} href={a.href} aria-label={a.label}>
            {inner}
          </a>
        ) : (
          <Link key={a.key} href={a.href} prefetch={false} aria-label={a.label}>
            {inner}
          </Link>
        )
      })}

      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Lên đầu trang"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-700 text-white shadow-lg transition-transform hover:scale-105"
        >
          <ArrowUp size={20} />
        </button>
      )}
    </div>
  )
}
