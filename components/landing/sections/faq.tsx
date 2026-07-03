import { ChevronDown } from 'lucide-react'
import type { FAQConfig } from '@/types'

export function FAQ({ config }: { config: FAQConfig }) {
  const items = Array.isArray(config.items) ? config.items : []
  if (items.length === 0) return null

  return (
    <section className="bg-gray-50 py-16">
      <div className="max-w-3xl mx-auto px-4">
        {config.title && (
          <>
            <h2 className="text-3xl font-bold text-center mb-2">{config.title}</h2>
            <div className="w-24 h-1 bg-primary mx-auto mb-12" />
          </>
        )}

        <div className="space-y-3">
          {items.map((item) => (
            <details key={item.id} className="group bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <summary className="flex items-center justify-between cursor-pointer font-semibold text-foreground list-none">
                {item.question}
                <ChevronDown size={20} className="shrink-0 text-primary transition-transform group-open:rotate-180" />
              </summary>
              <p className="text-gray-600 mt-3 leading-relaxed">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
