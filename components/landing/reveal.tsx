'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Bọc mỗi section landing để fade-in-up khi cuộn vào viewport (IntersectionObserver).
 * Không đổi bố cục — chỉ thêm cảm giác "sống động". Tôn trọng prefers-reduced-motion (xử lý ở CSS .reveal).
 * Hiện 1 lần rồi ngừng theo dõi để không nhấp nháy khi cuộn qua lại.
 */
export function Reveal({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // Nếu trình duyệt không hỗ trợ IO, hiện luôn.
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true)
            observer.disconnect()
            break
          }
        }
      },
      // threshold 0: hiện ngay khi section CHẠM viewport. KHÔNG dùng threshold theo % vì
      // section cao hơn ~8× màn hình sẽ không bao giờ phủ đủ % → mãi ẩn (trang trắng).
      { threshold: 0, rootMargin: '0px 0px -8% 0px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={`reveal${visible ? ' reveal-visible' : ''}${className ? ` ${className}` : ''}`}>
      {children}
    </div>
  )
}
