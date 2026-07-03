import Link from 'next/link'
import type { PartnersConfig } from '@/types'

export function Partners({ config }: { config: PartnersConfig }) {
  const logos = Array.isArray(config.logos) ? config.logos : []
  if (logos.length === 0) return null

  const tile = (logo: PartnersConfig['logos'][number]) => (
    <div className="w-32 h-24 shrink-0 bg-white rounded-lg flex items-center justify-center grayscale hover:grayscale-0 transition hover:shadow-lg overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logo.url} alt={logo.alt || ''} className="max-w-full max-h-full object-contain p-2" />
    </div>
  )

  return (
    <section className="bg-gray-100 py-16 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4">
        {config.title && <h2 className="text-3xl font-bold text-center mb-12">{config.title}</h2>}

        {config.autoScroll ? (
          <div className="flex gap-8 animate-partners-scroll">
            {[...logos, ...logos].map((logo, i) => (
              <div key={`${logo.id}-${i}`}>
                {logo.link ? <Link href={logo.link} prefetch={false}>{tile(logo)}</Link> : tile(logo)}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center gap-8 flex-wrap">
            {logos.map((logo) => (
              <div key={logo.id}>{logo.link ? <Link href={logo.link} prefetch={false}>{tile(logo)}</Link> : tile(logo)}</div>
            ))}
          </div>
        )}
      </div>

      {config.autoScroll && (
        <style>{`
          @keyframes partners-scroll {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
          .animate-partners-scroll {
            animation: partners-scroll 25s linear infinite;
            width: max-content;
          }
        `}</style>
      )}
    </section>
  )
}
