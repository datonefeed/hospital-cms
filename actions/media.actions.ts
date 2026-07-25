'use server'

import { revalidatePath } from 'next/cache'
import { unlink } from 'fs/promises'
import path from 'path'
import { prisma } from '@/lib/prisma'
import { logActivity } from '@/lib/activity-log'

/**
 * Xóa file thật trên đĩa (public/<key>). Media.key được lưu dạng "uploads/<tên>".
 * Bỏ qua lỗi (file đã bị xóa tay, hoặc là record cũ lưu trên cloud không có file local).
 */
async function removeLocalFile(key: string | null | undefined) {
  if (!key) return
  try {
    await unlink(path.join(process.cwd(), 'public', key))
  } catch {
    /* file không tồn tại trên đĩa — bỏ qua */
  }
}

export async function getMedia() {
  return prisma.media.findMany({ orderBy: { createdAt: 'desc' } })
}

export async function updateMedia(id: string, data: { filename?: string; alt?: string }) {
  const media = await prisma.media.update({
    where: { id },
    data: {
      ...(data.filename !== undefined ? { filename: data.filename.trim() } : {}),
      ...(data.alt !== undefined ? { alt: data.alt } : {}),
    },
  })
  revalidatePath('/admin/media')
  return media
}

export async function deleteMedia(id: string) {
  const media = await prisma.media.delete({ where: { id } })
  await removeLocalFile(media.key)
  await logActivity(`Đã xóa file "${media.filename}"`)
  revalidatePath('/admin/media')
}

export async function deleteManyMedia(ids: string[]) {
  const items = await prisma.media.findMany({ where: { id: { in: ids } } })
  if (items.length === 0) return
  await prisma.media.deleteMany({ where: { id: { in: ids } } })
  await Promise.all(items.map((item) => removeLocalFile(item.key)))
  await logActivity(`Đã xóa ${items.length} file`)
  revalidatePath('/admin/media')
}
