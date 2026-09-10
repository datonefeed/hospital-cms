'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { generateUniqueSlug } from '@/lib/unique-slug'
import { logActivity } from '@/lib/activity-log'
import { publicVisiblePostWhere } from '@/lib/post-visibility'
import type { Status } from '@/types'

export interface PostFormData {
  title: string
  slug?: string
  content: string
  excerpt?: string
  thumbnail?: string
  status?: Status
  categoryId?: string | null
  /** Tên tag dạng tự do (không phải id) — tag chưa tồn tại sẽ được tạo mới (find-or-create). */
  tagNames?: string[]
  seoTitle?: string
  seoDesc?: string
  /** Ghim lên đầu danh sách tin. */
  pinned?: boolean
  /** Bài nổi bật — làm bài lớn trong mục "Tin nổi bật". */
  featured?: boolean
  /** ISO date (yyyy-mm-dd) — hiện bài trên hero banner tới hết ngày này; rỗng/null = không lên banner. */
  bannerUntil?: string | null
  /** ISO datetime — thời điểm đăng khi status = SCHEDULED (lên lịch). */
  publishAt?: string | null
}

/** Tính publishedAt theo trạng thái: đăng ngay = bây giờ; lên lịch = thời điểm hẹn; nháp = null. */
function resolvePublishedAt(status: Status, publishAt?: string | null): Date | null {
  if (status === 'PUBLISHED') return new Date()
  if (status === 'SCHEDULED') {
    const d = publishAt ? new Date(publishAt) : null
    return d && !isNaN(d.getTime()) ? d : new Date()
  }
  return null
}

/** yyyy-mm-dd -> Date cuối ngày đó (23:59:59) để banner còn hiển thị hết ngày hẹn; rỗng -> null. */
function parseBannerUntil(value?: string | null): Date | null {
  if (!value) return null
  const d = new Date(`${value}T23:59:59`)
  return isNaN(d.getTime()) ? null : d
}

const postInclude = { category: true, tags: { include: { tag: true } } } as const

async function resolveTagIds(tagNames: string[]): Promise<string[]> {
  const names = [...new Set(tagNames.map((t) => t.trim()).filter(Boolean))]
  const ids: string[] = []
  for (const name of names) {
    const tag = await prisma.tag.upsert({ where: { name }, update: {}, create: { name } })
    ids.push(tag.id)
  }
  return ids
}

export async function getPosts(filters?: { status?: Status; categoryId?: string }) {
  return prisma.post.findMany({
    where: {
      ...(filters?.status ? { status: filters.status } : {}),
      ...(filters?.categoryId ? { categoryId: filters.categoryId } : {}),
    },
    include: postInclude,
    orderBy: [{ pinned: 'desc' }, { createdAt: 'desc' }],
  })
}

export async function getPostById(id: string) {
  return prisma.post.findUnique({ where: { id }, include: postInclude })
}

/** Dùng cho trang chi tiết bài viết công khai — bài đã đăng HOẶC lên lịch đã tới giờ. */
export async function getPostBySlug(slug: string) {
  return prisma.post.findFirst({ where: { AND: [{ slug }, publicVisiblePostWhere()] }, include: postInclude })
}

/** Danh sách bài công khai (đã đăng + lên lịch đã tới giờ), bài ghim lên đầu. */
export async function getPublicPosts(categoryId?: string) {
  return prisma.post.findMany({
    where: { AND: [publicVisiblePostWhere(), categoryId ? { categoryId } : {}] },
    include: postInclude,
    orderBy: [{ pinned: 'desc' }, { publishedAt: 'desc' }],
  })
}

/** Không có trong mục 7 — cần để CategoriesCard chọn chuyên mục thật thay vì danh sách hardcode. */
export async function getCategories() {
  return prisma.category.findMany({ orderBy: { name: 'asc' } })
}

/**
 * Tạo chuyên mục mới ngay khi đang đăng bài (bệnh viện muốn tự thêm Chuyên mục).
 * Trả { error } theo mẫu tránh redact (xem project_server_action_error_redaction).
 */
export async function createCategory(name: string) {
  const clean = name.trim()
  if (!clean) return { error: 'Tên chuyên mục không được để trống.' }
  const dup = await prisma.category.findFirst({ where: { name: clean } })
  if (dup) return { error: 'Chuyên mục này đã tồn tại.' }
  const slug = await generateUniqueSlug(clean, async (s) => !!(await prisma.category.findUnique({ where: { slug: s } })))
  const category = await prisma.category.create({ data: { name: clean, slug } })
  revalidatePath('/admin/posts')
  return category
}

/** Xóa chuyên mục: gỡ khỏi mọi bài (bài thành "chưa phân loại") rồi xóa — không làm mất bài. */
export async function deleteCategory(id: string) {
  await prisma.post.updateMany({ where: { categoryId: id }, data: { categoryId: null } })
  await prisma.category.delete({ where: { id } })
  revalidatePath('/admin/posts')
  return { ok: true as const }
}

/**
 * Trả về { error } thay vì throw: Next.js production build redact hết message của Error
 * ném ra từ Server Action (xem memory project_server_action_error_redaction).
 */
export async function createPost(data: PostFormData) {
  const title = data.title.trim()
  if (!title) return { error: 'Tiêu đề bài viết không được để trống' }

  const slug = await generateUniqueSlug(data.slug || title, async (candidate) => {
    const found = await prisma.post.findUnique({ where: { slug: candidate } })
    return !!found
  })

  const status = data.status ?? 'DRAFT'
  const tagIds = data.tagNames ? await resolveTagIds(data.tagNames) : []
  const post = await prisma.post.create({
    data: {
      title,
      slug,
      content: data.content,
      excerpt: data.excerpt,
      thumbnail: data.thumbnail,
      status,
      categoryId: data.categoryId ?? null,
      seoTitle: data.seoTitle,
      seoDesc: data.seoDesc,
      pinned: data.pinned ?? false,
      featured: data.featured ?? false,
      bannerUntil: parseBannerUntil(data.bannerUntil),
      publishedAt: resolvePublishedAt(status, data.publishAt),
      tags: tagIds.length ? { create: tagIds.map((tagId) => ({ tagId })) } : undefined,
    },
    include: postInclude,
  })

  if (status === 'PUBLISHED') {
    await logActivity(`Đã đăng bài viết "${post.title}"`)
  }

  revalidatePath('/admin/posts')
  revalidatePath('/tin-tuc')
  return post
}

export async function updatePost(id: string, data: Partial<PostFormData>) {
  const updateData: Record<string, unknown> = {}
  if (data.title !== undefined) updateData.title = data.title.trim()
  if (data.content !== undefined) updateData.content = data.content
  if (data.excerpt !== undefined) updateData.excerpt = data.excerpt
  if (data.thumbnail !== undefined) updateData.thumbnail = data.thumbnail
  if (data.categoryId !== undefined) updateData.categoryId = data.categoryId
  if (data.seoTitle !== undefined) updateData.seoTitle = data.seoTitle
  if (data.seoDesc !== undefined) updateData.seoDesc = data.seoDesc
  if (data.pinned !== undefined) updateData.pinned = data.pinned
  if (data.featured !== undefined) updateData.featured = data.featured
  if (data.bannerUntil !== undefined) updateData.bannerUntil = parseBannerUntil(data.bannerUntil)
  if (data.status !== undefined) {
    updateData.status = data.status
    updateData.publishedAt = resolvePublishedAt(data.status, data.publishAt)
  }

  if (data.tagNames) {
    const tagIds = await resolveTagIds(data.tagNames)
    await prisma.postTag.deleteMany({ where: { postId: id } })
    if (tagIds.length) {
      await prisma.postTag.createMany({ data: tagIds.map((tagId) => ({ postId: id, tagId })) })
    }
  }

  const post = await prisma.post.update({ where: { id }, data: updateData, include: postInclude })
  revalidatePath('/admin/posts')
  revalidatePath('/tin-tuc')
  revalidatePath(`/tin-tuc/${post.slug}`)
  return post
}

export async function deletePost(id: string) {
  await prisma.post.delete({ where: { id } })
  revalidatePath('/admin/posts')
  revalidatePath('/tin-tuc')
}

export async function publishPost(id: string) {
  const post = await prisma.post.update({ where: { id }, data: { status: 'PUBLISHED', publishedAt: new Date() } })
  await logActivity(`Đã đăng bài viết "${post.title}"`)
  revalidatePath('/admin/posts')
  revalidatePath('/tin-tuc')
  return post
}

export async function incrementPostView(id: string) {
  await prisma.post.update({ where: { id }, data: { views: { increment: 1 } } })
}
