import type { Section } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { publicVisiblePostWhere } from '@/lib/post-visibility'
import { getDefaultSectionConfig } from '@/lib/section-defaults'
import type {
  AnnouncementConfig,
  ContactConfig,
  FAQConfig,
  GalleryConfig,
  HeroConfig,
  HeroSliderConfig,
  NewsConfig,
  NewsTabsConfig,
  PartnersConfig,
  SectionType,
  ServiceGridConfig,
  StatsConfig,
  TeamConfig,
  TestimonialsConfig,
  TextImageConfig,
  RichTextConfig,
  VideoConfig,
} from '@/types'
import { HeroBanner } from './sections/hero-banner'
import { HeroSlider } from './sections/hero-slider'
import { ServiceGrid } from './sections/service-grid'
import { TextImage } from './sections/text-image'
import { NewsList } from './sections/news-list'
import { FeaturedNews } from './sections/news-featured'
import { NewsTabs, type NewsTabData } from './sections/news-tabs'
import { Gallery } from './sections/gallery'
import { VideoSection } from './sections/video-section'
import { ContactMap } from './sections/contact-map'
import { DoctorTeam } from './sections/doctor-team'
import { FAQ } from './sections/faq'
import { Stats } from './sections/stats'
import { Partners } from './sections/partners'
import { AnnouncementBanner } from './sections/announcement-banner'
import { Testimonials } from './sections/testimonials'
import { RichText } from './sections/rich-text'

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

    case 'hero_slider': {
      const cfg = normalizeConfig<HeroSliderConfig>(section.type, section.config)
      // Bài đang trong hạn "đưa lên banner" → chèn thành slide (tự rớt khi quá hạn).
      const bannerPosts = await prisma.post.findMany({
        where: { AND: [publicVisiblePostWhere(), { bannerUntil: { gt: new Date() } }] },
        orderBy: { publishedAt: 'desc' },
        take: 5,
        select: { id: true, title: true, excerpt: true, thumbnail: true, slug: true },
      })
      return <HeroSlider config={cfg} bannerPosts={bannerPosts} />
    }

    case 'service_grid':
      return <ServiceGrid config={normalizeConfig<ServiceGridConfig>(section.type, section.config)} />

    case 'text_image':
      return <TextImage config={normalizeConfig<TextImageConfig>(section.type, section.config)} />

    case 'news': {
      const cfg = normalizeConfig<NewsConfig>(section.type, section.config)
      const posts = await prisma.post.findMany({
        where: { AND: [publicVisiblePostWhere(), cfg.categoryId ? { categoryId: cfg.categoryId } : {}] },
        include: { category: true },
        orderBy: [{ pinned: 'desc' }, { publishedAt: 'desc' }],
        take: Math.max(1, Math.min(cfg.count || 3, 12)),
      })
      return <NewsList title={cfg.title} showViewAll={cfg.showViewAll} posts={posts} />
    }

    case 'news_featured': {
      const cfg = normalizeConfig<NewsConfig>(section.type, section.config)
      const posts = await prisma.post.findMany({
        where: { AND: [publicVisiblePostWhere(), cfg.categoryId ? { categoryId: cfg.categoryId } : {}] },
        include: { category: true },
        // Bài "nổi bật" (featured) làm bài LỚN; rồi tới ghim, rồi mới nhất.
        orderBy: [{ featured: 'desc' }, { pinned: 'desc' }, { publishedAt: 'desc' }],
        take: Math.max(3, Math.min(cfg.count || 5, 9)),
      })
      return <FeaturedNews title={cfg.title} showViewAll={cfg.showViewAll} posts={posts} />
    }

    case 'news_tabs': {
      const cfg = normalizeConfig<NewsTabsConfig>(section.type, section.config)
      const tabs = Array.isArray(cfg.tabs) ? cfg.tabs : []
      const take = Math.max(1, Math.min(cfg.countPerTab || 4, 12))
      const resolved: NewsTabData[] = await Promise.all(
        tabs.map(async (t) => {
          const tabPosts = await prisma.post.findMany({
            where: { AND: [publicVisiblePostWhere(), t.categoryId ? { categoryId: t.categoryId } : {}] },
            include: { category: true },
            orderBy: [{ pinned: 'desc' }, { publishedAt: 'desc' }],
            take,
          })
          return {
            id: t.id,
            label: t.label,
            posts: tabPosts.map((p) => ({
              id: p.id,
              slug: p.slug,
              title: p.title,
              excerpt: p.excerpt,
              thumbnail: p.thumbnail,
              pinned: p.pinned,
              categoryName: p.category?.name ?? null,
              categoryColor: p.category?.color ?? null,
              date: (p.publishedAt ?? p.createdAt).toLocaleDateString('vi-VN'),
            })),
          }
        }),
      )
      return <NewsTabs title={cfg.title} tabs={resolved} />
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
      let doctors = doctorIds.length
        ? await prisma.doctor.findMany({
            where: { id: { in: doctorIds }, active: true },
            include: { specialty: true },
          })
        : []
      // Dự phòng: chưa chọn bác sĩ (hoặc bác sĩ đã chọn không còn tồn tại) → lấy bác sĩ nổi bật.
      if (doctors.length === 0) {
        doctors = await prisma.doctor.findMany({
          where: { featured: true, active: true },
          include: { specialty: true },
          orderBy: { priority: 'desc' },
          take: 8,
        })
      }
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

    case 'testimonials':
      return <Testimonials config={normalizeConfig<TestimonialsConfig>(section.type, section.config)} />

    case 'rich_text':
      return <RichText config={normalizeConfig<RichTextConfig>(section.type, section.config)} />

    default:
      return null
  }
}
