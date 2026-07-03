import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowRight } from 'lucide-react'
import type { TextImageConfig } from '@/types'

export function TextImage({ config }: { config: TextImageConfig }) {
  const imageFirst = config.imagePosition !== 'right'

  const imageBlock = config.image && (
    <div className="relative h-96">
      <Image src={config.image} alt={config.title || ''} fill className="object-cover rounded-lg" />
    </div>
  )

  const textBlock = (
    <div>
      {config.title && <h2 className="text-3xl font-bold text-primary mb-6">{config.title}</h2>}
      {config.content && (
        <div
          className="text-gray-700 leading-relaxed mb-8 [&_p]:mb-4 [&_p:last-child]:mb-0"
          dangerouslySetInnerHTML={{ __html: config.content }}
        />
      )}
      {config.buttonLabel && (
        <Link href={config.buttonLink || '#'} prefetch={false}>
          <Button className="bg-primary hover:bg-blue-700 text-white font-semibold flex items-center gap-2 px-6">
            {config.buttonLabel}
            <ArrowRight size={18} />
          </Button>
        </Link>
      )}
    </div>
  )

  return (
    <section className="bg-white py-16">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          {imageFirst ? (
            <>
              {imageBlock}
              {textBlock}
            </>
          ) : (
            <>
              {textBlock}
              {imageBlock}
            </>
          )}
        </div>
      </div>
    </section>
  )
}
