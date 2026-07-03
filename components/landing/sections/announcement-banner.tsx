import Link from 'next/link'
import { Volume2 } from 'lucide-react'
import type { AnnouncementConfig } from '@/types'

export function AnnouncementBanner({ config }: { config: AnnouncementConfig }) {
  if (!config.visible || !config.text) return null

  const content = (
    <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
      <Volume2 size={20} className="shrink-0" />
      <span className="font-medium">{config.text}</span>
    </div>
  )

  return (
    <div style={{ backgroundColor: config.backgroundColor, color: config.textColor }}>
      {config.link ? (
        <Link href={config.link} prefetch={false} className="block hover:opacity-90 transition">
          {content}
        </Link>
      ) : (
        content
      )}
    </div>
  )
}
