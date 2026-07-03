import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import type { HeroConfig } from '@/types'

const HEIGHT_CLASSES: Record<HeroConfig['height'], string> = {
  sm: 'h-64',
  md: 'h-80',
  lg: 'h-96',
  full: 'h-[calc(100vh-64px)]',
}

function hexToRgba(hex: string, opacityPercent: number) {
  const clean = hex.replace('#', '')
  const isShort = clean.length === 3
  const r = parseInt(isShort ? clean[0] + clean[0] : clean.slice(0, 2), 16)
  const g = parseInt(isShort ? clean[1] + clean[1] : clean.slice(2, 4), 16)
  const b = parseInt(isShort ? clean[2] + clean[2] : clean.slice(4, 6), 16)
  const alpha = Math.min(100, Math.max(0, opacityPercent)) / 100
  if ([r, g, b].some((n) => Number.isNaN(n))) return `rgba(0,0,0,${alpha})`
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function HeroBanner({ config }: { config: HeroConfig }) {
  const heightClass = HEIGHT_CLASSES[config.height] ?? HEIGHT_CLASSES.lg

  // Overlay gradient (thay vì màu phẳng) — dẫn xuất từ overlayColor cấu hình: đậm dần theo đường chéo
  // sang đen để chữ nổi bật trên ảnh nền, đồng thời thêm scrim tối nhẹ ở đáy tạo chiều sâu.
  const op = Math.min(100, Math.max(0, config.overlayOpacity))
  const gradientOverlay = `linear-gradient(135deg, ${hexToRgba(config.overlayColor, op)} 0%, ${hexToRgba(
    '#001a33',
    Math.min(op + 18, 95),
  )} 100%)`

  return (
    <div className={`relative ${heightClass} bg-gray-200 overflow-hidden`}>
      {config.backgroundImage ? (
        <Image src={config.backgroundImage} alt={config.title} fill priority className="object-cover" />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-primary to-blue-900" />
      )}

      {/* Overlay gradient màu thương hiệu */}
      <div className="absolute inset-0" style={{ background: gradientOverlay }} />
      {/* Scrim tối nhẹ ở đáy để tăng chiều sâu và độ tương phản chữ */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

      <div className="absolute inset-0 flex flex-col items-center justify-center text-white text-center px-4">
        {config.title && (
          <h2 className="text-4xl md:text-5xl font-bold mb-3 max-w-4xl leading-tight drop-shadow-lg">
            {config.title}
          </h2>
        )}
        {config.subtitle && (
          <p className="text-lg md:text-xl mb-7 max-w-2xl text-white/95 drop-shadow-md">{config.subtitle}</p>
        )}
        <div className="flex flex-wrap gap-4 justify-center">
          {config.cta1Label && (
            <Link href={config.cta1Link || '#'} prefetch={false}>
              <Button size="lg" className="bg-accent hover:bg-orange-500 text-white font-semibold shadow-lg">
                {config.cta1Label}
              </Button>
            </Link>
          )}
          {config.cta2Label && (
            <Link href={config.cta2Link || '#'} prefetch={false}>
              <Button
                size="lg"
                variant="outline"
                className="bg-white/10 text-white border-white hover:bg-white/20 backdrop-blur-sm"
              >
                {config.cta2Label}
              </Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
