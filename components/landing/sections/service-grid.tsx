import Link from 'next/link'
import { resolveIcon } from '@/lib/icon-map'
import type { ServiceGridConfig } from '@/types'

const COLUMN_CLASSES: Record<ServiceGridConfig['columns'], string> = {
  2: 'grid-cols-2 md:grid-cols-2',
  3: 'grid-cols-2 md:grid-cols-3',
  4: 'grid-cols-2 md:grid-cols-4',
}

export function ServiceGrid({ config }: { config: ServiceGridConfig }) {
  const items = Array.isArray(config.items) ? config.items : []
  if (items.length === 0) return null

  return (
    <section className="bg-gray-100 py-16">
      <div className="max-w-7xl mx-auto px-4">
        {config.title && (
          <>
            <h2 className="text-3xl font-bold text-center mb-2">{config.title}</h2>
            <div className="w-24 h-1 bg-primary mx-auto mb-12" />
          </>
        )}

        <div className={`grid ${COLUMN_CLASSES[config.columns] ?? COLUMN_CLASSES[3]} gap-6`}>
          {items.map((item) => {
            const Icon = resolveIcon(item.icon)
            const content = (
              <div className="rounded-lg p-6 flex flex-col items-center gap-4 cursor-pointer hover:shadow-lg hover:scale-105 transition-all h-full bg-white">
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: item.color ? `${item.color}1a` : '#0066cc1a' }}
                >
                  <Icon size={28} style={{ color: item.color || '#0066cc' }} />
                </div>
                <p className="text-center font-semibold text-sm text-foreground">{item.label}</p>
                {item.description && (
                  <p className="text-center text-xs leading-relaxed text-muted-foreground">{item.description}</p>
                )}
              </div>
            )
            return item.link ? (
              <Link key={item.id} href={item.link} prefetch={false}>
                {content}
              </Link>
            ) : (
              <div key={item.id}>{content}</div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
