import Image from 'next/image'
import { Quote } from 'lucide-react'
import type { TestimonialsConfig } from '@/types'

const COLUMN_CLASSES: Record<TestimonialsConfig['columns'], string> = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-2 lg:grid-cols-3',
}

export function Testimonials({ config }: { config: TestimonialsConfig }) {
  const items = Array.isArray(config.items) ? config.items : []
  if (items.length === 0) return null
  const cols = COLUMN_CLASSES[config.columns] ?? COLUMN_CLASSES[3]

  return (
    <section className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4">
        {config.title && (
          <>
            <h2 className="text-3xl font-bold text-center mb-2">{config.title}</h2>
            <div className="w-24 h-1 bg-primary mx-auto mb-12" />
          </>
        )}

        <div className={`grid grid-cols-1 ${cols} gap-6`}>
          {items.map((item) => (
            <figure
              key={item.id}
              className="relative flex flex-col rounded-xl border border-gray-100 bg-gray-50 p-6 shadow-sm"
            >
              <Quote className="mb-3 text-primary/30" size={32} />
              <blockquote className="flex-1 text-sm leading-relaxed text-gray-700">{item.quote}</blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <div className="relative h-11 w-11 flex-shrink-0 overflow-hidden rounded-full bg-primary/10">
                  {item.avatar ? (
                    <Image src={item.avatar} alt={item.author} fill className="object-cover" />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center font-semibold text-primary">
                      {item.author?.charAt(0) || '?'}
                    </span>
                  )}
                </div>
                <div>
                  <p className="font-semibold text-foreground">{item.author}</p>
                  {item.role && <p className="text-xs text-muted-foreground">{item.role}</p>}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
