import { readFile, stat } from 'fs/promises'
import path from 'path'

// Phục vụ file trong public/uploads/ NGAY LÚC CHẠY (đọc đĩa mỗi request).
// Lý do: next start chỉ phục vụ tĩnh các file có mặt trong public/ LÚC BUILD.
// File tải lên qua admin (sau build) sẽ không được phục vụ → 404. Route này khắc phục:
// đọc trực tiếp từ đĩa nên ảnh vừa upload hiện ngay, không cần build lại.
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf',
}

export async function GET(_req: Request, { params }: { params: Promise<{ seg: string[] }> }) {
  const { seg } = await params
  if (!seg || seg.length === 0) return new Response('Not found', { status: 404 })

  const uploadsRoot = path.join(process.cwd(), 'public', 'uploads')
  const filePath = path.resolve(uploadsRoot, ...seg)
  // Chống path traversal: đường dẫn phải nằm trong public/uploads
  if (filePath !== uploadsRoot && !filePath.startsWith(uploadsRoot + path.sep)) {
    return new Response('Not found', { status: 404 })
  }

  try {
    const s = await stat(filePath)
    if (!s.isFile()) return new Response('Not found', { status: 404 })
    const data = await readFile(filePath)
    const type = MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream'
    return new Response(new Uint8Array(data), {
      headers: {
        'Content-Type': type,
        'Content-Length': String(s.size),
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch {
    return new Response('Not found', { status: 404 })
  }
}
