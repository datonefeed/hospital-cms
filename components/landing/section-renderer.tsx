import type { Section } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { getDefaultSectionConfig } from '@/lib/section-defaults'
import type {
  AnnouncementConfig,
  ContactConfig,
  FAQConfig,
  GalleryConfig,
  HeroConfig,
  NewsConfig,
  PartnersConfig,
  SectionType,
  ServiceGridConfig,
  StatsConfig,
  TeamConfig,
  TextImageConfig,
  VideoConfig,
} from '@/types'
import { HeroBanner } from './sections/hero-banner'
import { ServiceGrid } from './sections/service-grid'
import { TextImage } from './sections/text-image'
import { NewsList } from './sections/news-list'
import { Gallery } from './sections/gallery'
import { VideoSection } from './sections/video-section'
import { ContactMap } from './sections/contact-map'
import { DoctorTeam } from './sections/doctor-team'
import { FAQ } from './sections/faq'
import { Stats } from './sections/stats'
import { Partners } from './sections/partners'
import { AnnouncementBanner } from './sections/announcement-banner'

/**
 * section.config là Json không có validation ở tầng DB — config cũ/lỗi có thể thiếu field
 * (vd bị sửa bởi 1 phiên bản property-editor cũ, hoặc chỉnh tay). Merge với default chuẩn
 * mục 6 trước khi truyền xuống component con để trang public không bao giờ crash trắng vì
 * thiếu field, thay vì rải rác `?? ''` trong từng component.
 */
function normalizeConfig<T extends object>(type: SectionType, config: unknown): T {
  const defaults = getDefaultSectionConfig(type)
  const raw = config && typeof config === 'object' ? (config as object) : {}
  return { ...defaults, ...raw } as T
}

export default async function SectionRenderer({ section }: { section: Section }) {
  if (!section.visible) return null

  switch (section.type) {
    case 'hero':
      return <HeroBanner config={normalizeConfig<HeroConfig>(section.type, section.config)} />

    case 'service_grid':
      return <ServiceGrid config={normalizeConfig<ServiceGridConfig>(section.type, section.config)} />

    case 'text_image':
      return <TextImage config={normalizeConfig<TextImageConfig>(section.type, section.config)} />

    case 'news': {
      const cfg = normalizeConfig<NewsConfig>(section.type, section.config)
      const posts = await prisma.post.findMany({
        where: { status: 'PUBLISHED', ...(cfg.categoryId ? { categoryId: cfg.categoryId } : {}) },
        include: { category: true },
        orderBy: { publishedAt: 'desc' },
        take: Math.max(1, Math.min(cfg.count || 3, 12)),
      })
      return <NewsList title={cfg.title} showViewAll={cfg.showViewAll} posts={posts} />
    }

    case 'gallery':
      return <Gallery config={normalizeConfig<GalleryConfig>(section.type, section.config)} />

    case 'video':
      return <VideoSection config={normalizeConfig<VideoConfig>(section.type, section.config)} />

    case 'contact':
      return <ContactMap config={normalizeConfig<ContactConfig>(section.type, section.config)} />

    case 'team': {
      const cfg = normalizeConfig<TeamConfig>(section.type, section.config)
      const doctorIds = Array.isArray(cfg.doctorIds) ? cfg.doctorIds : []
      const doctors = doctorIds.length
        ? await prisma.doctor.findMany({
            where: { id: { in: doctorIds }, active: true },
            include: { specialty: true },
          })
        : []
      return <DoctorTeam title={cfg.title} columns={cfg.columns} doctors={doctors} />
    }

    case 'faq':
      return <FAQ config={normalizeConfig<FAQConfig>(section.type, section.config)} />

    case 'stats':
      return <Stats config={normalizeConfig<StatsConfig>(section.type, section.config)} />

    case 'partners':
      return <Partners config={normalizeConfig<PartnersConfig>(section.type, section.config)} />

    case 'announcement':
      return <AnnouncementBanner config={normalizeConfig<AnnouncementConfig>(section.type, section.config)} />

    default:
      return null
  }
}
