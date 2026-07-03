import { createUploadthing, type FileRouter } from 'uploadthing/next'
import { UploadThingError } from 'uploadthing/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import type { MediaType } from '@prisma/client'

const f = createUploadthing()

function mediaTypeFromMime(mime: string): MediaType {
  if (mime.startsWith('image/')) return 'IMAGE'
  if (mime.startsWith('video/')) return 'VIDEO'
  return 'DOCUMENT'
}

export const ourFileRouter = {
  mediaUploader: f({
    image: { maxFileSize: '8MB', maxFileCount: 10 },
    video: { maxFileSize: '64MB', maxFileCount: 5 },
    'application/pdf': { maxFileSize: '16MB', maxFileCount: 10 },
  })
    .middleware(async () => {
      const session = await auth()
      if (!session?.user) throw new UploadThingError('Unauthorized')
      return { userId: session.user.id }
    })
    .onUploadComplete(async ({ file, metadata }) => {
      const media = await prisma.media.create({
        data: {
          filename: file.name,
          url: file.ufsUrl,
          key: file.key,
          type: mediaTypeFromMime(file.type),
          size: file.size,
        },
      })
      // onUploadComplete chạy trong webhook callback từ Uploadthing, không mang cookie phiên
      // đăng nhập gốc — không dùng được auth()/logActivity(), phải ghi trực tiếp bằng userId
      // đã lấy từ middleware() (chạy trong request gốc của trình duyệt).
      try {
        await prisma.activityLog.create({
          data: { userId: metadata.userId, action: `Đã tải lên file "${media.filename}"` },
        })
      } catch (error) {
        console.error('[onUploadComplete] không ghi được nhật ký hoạt động:', error)
      }
      revalidatePath('/admin/media')
      return { mediaId: media.id }
    }),
} satisfies FileRouter

export type OurFileRouter = typeof ourFileRouter
