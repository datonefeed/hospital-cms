import type { MetadataRoute } from 'next'
import { prisma } from '@/lib/prisma'
import { publicVisiblePostWhere } from '@/lib/post-visibility'

export const dynamic = 'force-dynamic'

const BASE = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000').replace(/\/$/, '')

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [pages, posts] = await Promise.all([
    prisma.page.findMany({ where: { status: 'PUBLISHED' }, select: { slug: true, updatedAt: true } }),
    prisma.post.findMany({ where: publicVisiblePostWhere(), select: { slug: true, updatedAt: true } }),
  ])

  const pageUrls: MetadataRoute.Sitemap = pages
    .filter((p) => p.slug !== 'trang-chu')
    .map((p) => ({ url: `${BASE}/${p.slug}`, lastModified: p.updatedAt, changeFrequency: 'weekly', priority: 0.7 }))

  const postUrls: MetadataRoute.Sitemap = posts.map((p) => ({
    url: `${BASE}/tin-tuc/${p.slug}`,
    lastModified: p.updatedAt,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  return [
    { url: BASE, changeFrequency: 'daily', priority: 1 },
    { url: `${BASE}/tin-tuc`, changeFrequency: 'daily', priority: 0.8 },
    ...pageUrls,
    ...postUrls,
  ]
}
