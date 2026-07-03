import Image from 'next/image'
import type { GalleryConfig } from '@/types'

const COLUMN_CLASSES: Record<GalleryConfig['columns'], string> = {
  3: 'grid-cols-2 md:grid-cols-3',
  4: 'grid-cols-2 md:grid-cols-4',
}

export function Gallery({ config }: { config: GalleryConfig }) {
  const images = Array.isArray(config.images) ? config.images : []
  if (images.length === 0) return null

  return (
    <section className="bg-gray-50 py-16">
      <div className="max-w-7xl mx-auto px-4">
        {config.title && (
          <>
            <h2 className="text-3xl font-bold text-center mb-2">{config.title}</h2>
            <div className="w-24 h-1 bg-primary mx-auto mb-12" />
          </>
        )}

        <div className={`grid ${COLUMN_CLASSES[config.columns] ?? COLUMN_CLASSES[3]} gap-4`}>
          {images.map((image) => (
            <div key={image.id} className="relative aspect-square rounded-lg overflow-hidden bg-gray-100">
              <Image src={image.url} alt={image.alt || ''} fill className="object-cover hover:scale-105 transition-transform" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
