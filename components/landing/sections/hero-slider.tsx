'use client'

import { useCallback, useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { HeroSliderConfig } from '@/types'

const HEIGHT_CLASSES: Record<HeroSliderConfig['height'], string> = {
  sm: 'h-64',
  md: 'h-80',
  lg: 'h-96',
  full: 'h-[calc(100vh-64px)]',
}

function hexToRgba(hex: string, opacityPercent: number) {
  const clean = (hex || '#003366').replace('#', '')
  const isShort = clean.length === 3
  const r = parseInt(isShort ? clean[0] + clean[0] : clean.slice(0, 2), 16)
  const g = parseInt(isShort ? clean[1] + clean[1] : clean.slice(2, 4), 16)
  const b = parseInt(isShort ? clean[2] + clean[2] : clean.slice(4, 6), 16)
  const alpha = Math.min(100, Math.max(0, opacityPercent)) / 100
  if ([r, g, b].some((n) => Number.isNaN(n))) return `rgba(0,0,0,${alpha})`
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

type BannerPost = { id: string; title: string; excerpt: string | null; thumbnail: string | null; slug: string }
type Slide = { id: string; title: string; subtitle: string; image: string; ctaLabel: string; ctaLink: string; cover?: boolean }

export function HeroSlider({ config, bannerPosts = [] }: { config: HeroSliderConfig; bannerPosts?: BannerPost[] }) {
  // Slide từ bài "đưa lên banner" — luôn hiển thị dạng cover + phủ tối + tiêu đề (cover:true),
  // đặt lên ĐẦU để tin quan trọng hiện trước. Slide cấu hình tay giữ nguyên chế độ fit của slider.
  const postSlides: Slide[] = bannerPosts.map((p) => ({
    id: `post-${p.id}`,
    title: p.title,
    subtitle: p.excerpt ?? '',
    image: p.thumbnail ?? '',
    ctaLabel: 'Xem chi tiết',
    ctaLink: `/tin-tuc/${p.slug}`,
    cover: true,
  }))
  const slides: Slide[] = [...postSlides, ...((Array.isArray(config.slides) ? config.slides : []) as Slide[])]
  const [current, setCurrent] = useState(0)
  const count = slides.length

  const go = useCallback((next: number) => setCurrent((c) => (count ? (next + count) % count : 0)), [count])
  const prev = useCallback(() => go(current - 1), [current, go])
  const next = useCallback(() => go(current + 1), [current, go])

  // Autoplay — dừng khi chỉ có 1 slide hoặc tắt autoplay.
  useEffect(() => {
    if (!config.autoplay || count <= 1) return
    const ms = Math.max(2, config.interval || 5) * 1000
    const timer = setInterval(() => setCurrent((c) => (c + 1) % count), ms)
    return () => clearInterval(timer)
  }, [config.autoplay, config.interval, count])

  if (count === 0) return null

  const heightClass = HEIGHT_CLASSES[config.height] ?? HEIGHT_CLASSES.full
  // contain = hiện ĐỦ ảnh (không cắt, không phủ tối, không chữ đè) — dùng cho banner có sẵn nội dung.
  const contain = config.fit === 'contain'
  const op = Math.min(100, Math.max(0, config.overlayOpacity))
  const gradientOverlay = `linear-gradient(135deg, ${hexToRgba(config.overlayColor, op)} 0%, ${hexToRgba(
    '#001a33',
    Math.min(op + 18, 95),
  )} 100%)`

  return (
    <div className={`relative ${heightClass} ${contain ? 'bg-white' : 'bg-gray-200'} overflow-hidden`}>
      {slides.map((slide, i) => {
        // slide bài banner (cover:true) luôn cover+chữ; slide tay theo fit của slider
        const slideCover = slide.cover || !contain
        return (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              i === current ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
            aria-hidden={i !== current}
          >
            {slide.image ? (
              <Image src={slide.image} alt={slide.title} fill priority={i === 0} className={slideCover ? 'object-cover' : 'object-contain'} />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-primary to-blue-900" />
            )}
            {slideCover && <div className="absolute inset-0" style={{ background: gradientOverlay }} />}
            {slideCover && <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />}

            {slideCover && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white text-center px-4">
                {slide.title && (
                  <h2 className="text-4xl md:text-5xl font-bold mb-3 max-w-4xl leading-tight drop-shadow-lg">
                    {slide.title}
                  </h2>
                )}
                {slide.subtitle && (
                  <p className="text-lg md:text-xl mb-7 max-w-2xl text-white/95 drop-shadow-md">{slide.subtitle}</p>
                )}
                {slide.ctaLabel && (
                  <Link href={slide.ctaLink || '#'} prefetch={false}>
                    <Button size="lg" className="bg-accent hover:bg-orange-500 text-white font-semibold shadow-lg">
                      {slide.ctaLabel}
                    </Button>
                  </Link>
                )}
              </div>
            )}
          </div>
        )
      })}

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Slide trước"
            className="absolute left-4 top-1/2 -translate-y-1/2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-sm transition hover:bg-black/50"
          >
            <ChevronLeft size={24} />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Slide sau"
            className="absolute right-4 top-1/2 -translate-y-1/2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-sm transition hover:bg-black/50"
          >
            <ChevronRight size={24} />
          </button>

          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 flex gap-2">
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => go(i)}
                aria-label={`Đến slide ${i + 1}`}
                className={`h-2.5 rounded-full transition-all ${
                  i === current ? 'w-7 bg-white' : 'w-2.5 bg-white/50 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
