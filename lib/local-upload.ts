'use client'

export interface UploadedFile {
  id: string
  url: string
  filename: string
  type: string
}

/**
 * Tải file lên máy chủ nội bộ (POST /api/upload → lưu vào public/uploads).
 * Dùng XMLHttpRequest để có tiến trình (%). Thay cho Uploadthing (không dùng cloud nữa).
 */
export function uploadLocalFiles(files: File[], onProgress?: (percent: number) => void): Promise<UploadedFile[]> {
  return new Promise((resolve, reject) => {
    const form = new FormData()
    files.forEach((f) => form.append('files', f))

    const xhr = new XMLHttpRequest()
    xhr.open('POST', '/api/upload')

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress((e.loaded / e.total) * 100)
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(JSON.parse(xhr.responseText).files as UploadedFile[])
        } catch {
          reject(new Error('Phản hồi máy chủ không hợp lệ.'))
        }
      } else {
        let message = 'Tải file lên thất bại.'
        try {
          message = JSON.parse(xhr.responseText).error || message
        } catch {
          /* giữ message mặc định */
        }
        reject(new Error(message))
      }
    }
    xhr.onerror = () => reject(new Error('Lỗi kết nối khi tải file lên.'))
    xhr.send(form)
  })
}
