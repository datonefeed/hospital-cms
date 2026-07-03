'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { logActivity } from '@/lib/activity-log'
import { UTApi } from 'uploadthing/server'

const utapi = new UTApi()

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
  await utapi.deleteFiles(media.key)
  await logActivity(`Đã xóa file "${media.filename}"`)
  revalidatePath('/admin/media')
}

export async function deleteManyMedia(ids: string[]) {
  const items = await prisma.media.findMany({ where: { id: { in: ids } } })
  if (items.length === 0) return
  await prisma.media.deleteMany({ where: { id: { in: ids } } })
  await utapi.deleteFiles(items.map((item) => item.key))
  await logActivity(`Đã xóa ${items.length} file`)
  revalidatePath('/admin/media')
}
