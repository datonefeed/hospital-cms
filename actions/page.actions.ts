'use server'

import { revalidatePath } from 'next/cache'
import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { generateUniqueSlug } from '@/lib/unique-slug'
import { logActivity } from '@/lib/activity-log'
import { getTemplateSections } from '@/lib/page-templates'
import type { SectionType } from '@/types'

export interface CreatePageInput {
  name: string
  slug?: string
  /** id template ở lib/page-templates (blank | about | services | contact). Bỏ trống = trang trống. */
  template?: string
}

export async function getPages() {
  return prisma.page.findMany({
    include: { _count: { select: { sections: true } } },
    orderBy: { updatedAt: 'desc' },
  })
}

/** Dùng cho render landing page công khai (mục 10) — chỉ trả về trang đã PUBLISHED. */
export async function getPageBySlug(slug: string) {
  return prisma.page.findUnique({
    where: { slug, status: 'PUBLISHED' },
    include: { sections: { orderBy: { order: 'asc' } } },
  })
}

export async function getPageWithSections(id: string) {
  return prisma.page.findUnique({
    where: { id },
    include: { sections: { orderBy: { order: 'asc' } } },
  })
}

/**
 * Trả về { error } thay vì throw: Next.js production build redact hết message của Error
 * ném ra từ Server Action (xem memory project_server_action_error_redaction).
 */
export async function createPage(data: CreatePageInput) {
  const name = data.name.trim()
  if (!name) return { error: 'Tên trang không được để trống' }

  const slug = await generateUniqueSlug(data.slug || name, async (candidate) => {
    const found = await prisma.page.findUnique({ where: { slug: candidate } })
    return !!found
  })

  const sectionsToCreate = await resolveTemplateSections(data.template)

  const page = await prisma.page.create({
    data: {
      name,
      slug,
      sections: sectionsToCreate.length
        ? {
            create: sectionsToCreate.map((s, i) => ({
              type: s.type,
              order: i,
              visible: true,
              config: s.config as Prisma.InputJsonValue,
            })),
          }
        : undefined,
    },
  })
  revalidatePath('/admin/pages')
  return page
}

/**
 * Lấy các section của template và điền dữ liệu thật cho những section tham chiếu DB:
 * - team: tự động chọn bác sĩ featured=true & active làm mặc định (không phải fake data — ID thật trong DB,
 *   chỉ là chọn hộ thay vì bắt admin chọn tay). Nếu chưa có bác sĩ featured nào, để doctorIds rỗng
 *   ⇒ section team tự ẩn trên trang public (đúng hành vi đã chốt).
 */
export async function resolveTemplateSections(templateId: string | undefined | null) {
  const sections = getTemplateSections(templateId)
  if (!sections.some((s) => s.type === 'team')) return sections

  const featured = await prisma.doctor.findMany({
    where: { featured: true, active: true },
    orderBy: [{ priority: 'asc' }, { name: 'asc' }],
    select: { id: true },
  })
  const featuredIds = featured.map((d) => d.id)

  return sections.map((s) => (s.type === 'team' ? { ...s, config: { ...s.config, doctorIds: featuredIds } } : s))
}

export async function updatePageSections(pageId: string, sections: { id: string; type: SectionType; order: number; visible: boolean; config: object }[]) {
  await prisma.$transaction(async (tx) => {
    const existing = await tx.section.findMany({ where: { pageId }, select: { id: true } })
    const existingIds = new Set(existing.map((s) => s.id))
    const incomingIds = new Set(sections.map((s) => s.id))
    const toDelete = [...existingIds].filter((id) => !incomingIds.has(id))

    if (toDelete.length) {
      await tx.section.deleteMany({ where: { id: { in: toDelete } } })
    }

    for (const section of sections) {
      if (existingIds.has(section.id)) {
        await tx.section.update({
          where: { id: section.id },
          data: { type: section.type, order: section.order, visible: section.visible, config: section.config },
        })
      } else {
        await tx.section.create({
          data: { pageId, type: section.type, order: section.order, visible: section.visible, config: section.config },
        })
      }
    }
  })

  revalidatePath('/admin/pages')
  revalidatePath('/')
}

export async function addSection(pageId: string, type: SectionType, initialConfig: Prisma.InputJsonValue = {}) {
  const last = await prisma.section.findFirst({ where: { pageId }, orderBy: { order: 'desc' } })
  const section = await prisma.section.create({
    data: { pageId, type, order: (last?.order ?? -1) + 1, visible: true, config: initialConfig },
  })
  revalidatePath('/admin/pages')
  return section
}

export async function updateSectionConfig(sectionId: string, config: object) {
  const section = await prisma.section.update({ where: { id: sectionId }, data: { config } })
  revalidatePath('/admin/pages')
  return section
}

export async function deleteSection(sectionId: string) {
  await prisma.section.delete({ where: { id: sectionId } })
  revalidatePath('/admin/pages')
}

export async function toggleSectionVisible(sectionId: string) {
  const section = await prisma.section.findUniqueOrThrow({ where: { id: sectionId } })
  const updated = await prisma.section.update({ where: { id: sectionId }, data: { visible: !section.visible } })
  revalidatePath('/admin/pages')
  revalidatePath('/')
  return updated
}

export async function publishPage(pageId: string) {
  const page = await prisma.page.update({ where: { id: pageId }, data: { status: 'PUBLISHED' } })
  await logActivity(`Đã xuất bản trang "${page.name}"`)
  revalidatePath('/admin/pages')
  revalidatePath('/')
  return page
}

/** Không có trong mục 7 của tài liệu nhưng cần thiết vì UI danh sách trang có nút ẩn/hủy xuất bản. */
export async function unpublishPage(pageId: string) {
  const page = await prisma.page.update({ where: { id: pageId }, data: { status: 'DRAFT' } })
  revalidatePath('/admin/pages')
  revalidatePath('/')
  return page
}

/** Không có trong mục 7 — cần để lưu tên trang / SEO chỉnh trong Page Builder. */
export async function updatePage(id: string, data: { name?: string; seoTitle?: string; seoDesc?: string }) {
  const page = await prisma.page.update({
    where: { id },
    data: {
      ...(data.name !== undefined ? { name: data.name.trim() } : {}),
      ...(data.seoTitle !== undefined ? { seoTitle: data.seoTitle } : {}),
      ...(data.seoDesc !== undefined ? { seoDesc: data.seoDesc } : {}),
    },
  })
  revalidatePath('/admin/pages')
  return page
}

/** Không có trong mục 7 — cần để nút "Xóa" trong danh sách trang hoạt động. Section tự xóa theo (onDelete: Cascade). */
export async function deletePage(id: string) {
  const page = await prisma.page.delete({ where: { id } })
  await logActivity(`Đã xóa trang "${page.name}"`)
  revalidatePath('/admin/pages')
  revalidatePath('/')
}
