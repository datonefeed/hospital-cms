import { resolveIcon } from '@/lib/icon-map'
import type { StatsConfig } from '@/types'

export function Stats({ config }: { config: StatsConfig }) {
  const items = Array.isArray(config.items) ? config.items : []
  if (items.length === 0) return null

  return (
    <section className="bg-primary py-16">
      <div className="max-w-7xl mx-auto px-4">
        {config.title && <h2 className="text-3xl font-bold text-center text-white mb-12">{config.title}</h2>}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {items.map((item) => {
            const Icon = resolveIcon(item.icon)
            return (
              <div key={item.id} className="text-center text-white">
                <Icon size={32} className="mx-auto mb-3" style={{ color: item.color || undefined }} />
                <p className="text-4xl font-bold mb-1">{item.number}</p>
                <p className="text-sm text-white/80">{item.label}</p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
