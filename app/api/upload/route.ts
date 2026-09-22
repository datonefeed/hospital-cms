import { NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import { randomUUID } from 'crypto'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import type { MediaType } from '@prisma/client'

// Lưu file vào ổ đĩa máy chủ (public/uploads) thay vì cloud — không phụ thuộc internet.
// File được Next phục vụ tĩnh tại /uploads/<tên>. Khi xóa media, file trên đĩa cũng bị xóa
// (xem actions/media.actions.ts) nhờ trường Media.key = "uploads/<tên>".
export const runtime = 'nodejs'

const MAX_SIZE: Record<string, number> = {
  image: 8 * 1024 * 1024,
  video: 64 * 1024 * 1024,
  pdf: 16 * 1024 * 1024,
}

function classify(mime: string): { type: MediaType; cap: number } | null {
  if (mime.startsWith('image/')) return { type: 'IMAGE', cap: MAX_SIZE.image }
  if (mime.startsWith('video/')) return { type: 'VIDEO', cap: MAX_SIZE.video }
  if (mime === 'application/pdf') return { type: 'DOCUMENT', cap: MAX_SIZE.pdf }
  return null
}

function extFor(filename: string, mime: string): string {
  const fromName = path.extname(filename)
  if (fromName) return fromName.toLowerCase()
  if (mime === 'image/jpeg') return '.jpg'
  if (mime === 'image/png') return '.png'
  if (mime === 'image/webp') return '.webp'
  if (mime === 'image/gif') return '.gif'
  if (mime === 'image/svg+xml') return '.svg'
  if (mime === 'video/mp4') return '.mp4'
  if (mime === 'application/pdf') return '.pdf'
  return ''
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: 'Bạn cần đăng nhập để tải file lên.' }, { status: 401 })
  }

  // Thư mục lưu file. Ưu tiên UPLOADS_DIR (đặt trong .env nếu cwd của PM2 không phải gốc dự án).
  const uploadsDir = process.env.UPLOADS_DIR
    ? path.resolve(process.env.UPLOADS_DIR)
    : path.join(process.cwd(), 'public', 'uploads')

  try {
    const formData = await request.formData()
    const files = formData.getAll('files').filter((f): f is File => f instanceof File)
    if (files.length === 0) {
      return NextResponse.json({ error: 'Không có file nào được gửi lên.' }, { status: 400 })
    }

    // Tạo thư mục — nếu thiếu quyền ghi sẽ báo rõ thay vì 500 trơn.
    try {
      await mkdir(uploadsDir, { recursive: true })
    } catch (err) {
      console.error('[upload] không tạo được thư mục lưu file:', uploadsDir, err)
      return NextResponse.json(
        { error: `Máy chủ không tạo/ghi được thư mục lưu file (${uploadsDir}). Kiểm tra quyền ghi hoặc đặt UPLOADS_DIR.` },
        { status: 500 },
      )
    }

    const created = []
    for (const file of files) {
      const info = classify(file.type)
      if (!info) {
        return NextResponse.json({ error: `Định dạng không hỗ trợ: ${file.name}` }, { status: 400 })
      }
      if (file.size > info.cap) {
        return NextResponse.json({ error: `File "${file.name}" vượt quá dung lượng cho phép.` }, { status: 400 })
      }

      const safeName = `${randomUUID()}${extFor(file.name, file.type)}`
      const buffer = Buffer.from(await file.arrayBuffer())
      try {
        await writeFile(path.join(uploadsDir, safeName), buffer)
      } catch (err) {
        console.error('[upload] không ghi được file:', path.join(uploadsDir, safeName), err)
        return NextResponse.json(
          { error: `Máy chủ không ghi được file vào ${uploadsDir}. Kiểm tra quyền ghi của tài khoản chạy ứng dụng.` },
          { status: 500 },
        )
      }

      const media = await prisma.media.create({
        data: {
          filename: file.name,
          url: `/uploads/${safeName}`,
          key: `uploads/${safeName}`, // đường dẫn tương đối trong public/ để xóa file khi xóa media
          type: info.type,
          size: file.size,
        },
      })
      created.push({ id: media.id, url: media.url, filename: media.filename, type: media.type })

      try {
        await prisma.activityLog.create({
          data: { userId: session.user.id, action: `Đã tải lên file "${media.filename}"` },
        })
      } catch (error) {
        console.error('[upload] không ghi được nhật ký hoạt động:', error)
      }
    }

    revalidatePath('/admin/media')
    return NextResponse.json({ files: created })
  } catch (err) {
    // Bắt mọi lỗi còn lại (formData, prisma...) để trả thông báo rõ thay vì 500 bị Next che.
    const msg = err instanceof Error ? err.message : String(err)
    console.error('[upload] lỗi không mong đợi. cwd=', process.cwd(), 'uploadsDir=', uploadsDir, '\n', err)
    return NextResponse.json({ error: `Tải lên thất bại phía máy chủ: ${msg}` }, { status: 500 })
  }
}
