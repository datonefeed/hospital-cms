/** Tải 1 file lên /uploads và trả về đường dẫn (URL). Ném lỗi nếu thất bại. */
export async function uploadToUploads(file: File): Promise<string> {
  const fd = new FormData()
  fd.append('files', file)
  const res = await fetch('/api/upload', { method: 'POST', body: fd })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data?.error || 'Tải lên thất bại')
  const url = data?.files?.[0]?.url
  if (!url) throw new Error('Không nhận được đường dẫn tệp')
  return url
}
