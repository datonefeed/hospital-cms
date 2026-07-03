import slugify from 'slugify'

/**
 * `slugify` không tự xử lý đúng "Đ"/"đ" (ra "dj" thay vì "d"), nên phải
 * chuẩn hóa 2 ký tự này trước khi gọi slugify.
 */
export function slugifyVi(text: string): string {
  const normalized = text.replace(/đ/g, 'd').replace(/Đ/g, 'D')
  return slugify(normalized, { lower: true, strict: true })
}

/** Sinh slug không trùng bằng cách thêm hậu tố -2, -3... nếu cần. */
export async function generateUniqueSlug(base: string, exists: (slug: string) => Promise<boolean>): Promise<string> {
  const baseSlug = slugifyVi(base) || 'item'
  let slug = baseSlug
  let counter = 2
  while (await exists(slug)) {
    slug = `${baseSlug}-${counter}`
    counter++
  }
  return slug
}
