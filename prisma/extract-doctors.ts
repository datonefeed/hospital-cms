// prisma/extract-doctors.ts
// Trích LÃNH ĐẠO KHOA (Trưởng/Phó khoa) + ảnh từ nội dung 24 trang khoa (import-departments.data.json)
// → tạo hồ sơ Doctor thật, thay 10 bác sĩ mẫu.
// Chạy: npx tsx prisma/extract-doctors.ts
//
// Chỉ lấy khoa LÂM SÀNG (slug khoa-* / khu-*), bỏ phòng hành chính.
// Ghép ảnh↔tên theo cột bảng Word (hàng ảnh -> hàng chú thích ngay dưới, cùng cột).
// LƯU Ý: xoá & dựng lại toàn bộ Doctor mỗi lần chạy (giống seed) — đừng chạy lại sau khi
// khách đã tự sửa bác sĩ trong admin.

import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import fs from 'fs'
import path from 'path'

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) })

interface Item { slug: string; title: string; kind: string; html: string }

const ROLE = /(Phó trưởng khoa|Phó khoa|Quyền trưởng khoa|Phụ trách khoa|Trưởng khoa)/
const TITLE = /(Bác sĩ|BSCK|BS\.|CKI|CKII|Thạc sĩ|ThS|Tiến sĩ|TS\.|PGS|GS\.|Dược sĩ|DS\.|Cử nhân|Kỹ sư|Chuyên khoa|Điều dưỡng)/i

function cellsOf(rowHtml: string): string[] {
  return (rowHtml.match(/<t[dh][\s\S]*?<\/t[dh]>/g) || [])
}
function imgSrc(cell: string): string | null {
  const m = cell.match(/<img[^>]*src="([^"]+)"/)
  return m ? m[1] : null
}
function linesOf(cell: string): string[] {
  const ps = cell.match(/<p[^>]*>([\s\S]*?)<\/p>/g)
  const raw = ps && ps.length ? ps.map((p) => p.replace(/<[^>]+>/g, ' ')) : [cell.replace(/<[^>]+>/g, ' ')]
  return raw.map((s) => s.replace(/\s+/g, ' ').trim()).filter(Boolean)
}

// Từ text chú thích -> {role, name, title} hoặc null nếu không phải lãnh đạo.
function parseCaption(lines: string[]): { role: string; name: string; title: string } | null {
  const joined = lines.join(' ')
  const roleM = joined.match(ROLE)
  if (!roleM) return null
  const role = roleM[1]

  let name = ''
  let title = ''
  for (const line of lines) {
    // dòng chứa vai trò: có thể kèm tên sau dấu ':' hoặc sau cụm vai trò
    if (ROLE.test(line)) {
      const after = line.replace(ROLE, '').replace(/^[:\s.–-]+/, '').trim()
      if (after && !TITLE.test(after) && isName(after)) name = after
      continue
    }
    if (TITLE.test(line) && !title) { title = line; continue }
    if (!name && isName(line)) name = line
  }
  if (!name) return null
  return { role, name, title: title || 'Bác sĩ' }
}

// Tên người VN: 2-5 từ, không chứa số/vai trò/học vị, độ dài hợp lý.
function isName(s: string): boolean {
  const t = s.trim()
  if (t.length < 4 || t.length > 40) return false
  if (/\d/.test(t)) return false
  if (ROLE.test(t) || TITLE.test(t)) return false
  const words = t.split(/\s+/)
  if (words.length < 2 || words.length > 5) return false
  // mỗi từ bắt đầu bằng chữ hoa (kể cả có dấu)
  return words.every((w) => w[0] === w[0].toLocaleUpperCase('vi') && w[0] !== w[0].toLocaleLowerCase('vi'))
}

function para(text: string) {
  return `<p>${text}</p>`
}

async function main() {
  const data: Item[] = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'prisma/import-departments.data.json'), 'utf8'))
  const depts = data.filter((d) => d.kind === 'dept' && /^(khoa|khu)-/.test(d.slug))

  type Doc = { name: string; title: string; avatar: string; role: string; dept: Item; head: boolean }
  const docs: Doc[] = []

  for (const dept of depts) {
    const tables = dept.html.match(/<table[\s\S]*?<\/table>/g) || []
    const seen = new Set<string>()
    for (const table of tables) {
      const rows = table.match(/<tr[\s\S]*?<\/tr>/g) || []
      for (let i = 0; i < rows.length - 1; i++) {
        const cur = cellsOf(rows[i])
        const hasImg = cur.some((c) => imgSrc(c))
        if (!hasImg) continue
        const next = cellsOf(rows[i + 1])
        if (next.some((c) => imgSrc(c))) continue // hàng dưới cũng là ảnh -> không phải chú thích
        for (let c = 0; c < cur.length; c++) {
          const src = imgSrc(cur[c])
          if (!src) continue
          const cap = next[c] ? parseCaption(linesOf(next[c])) : null
          if (!cap) continue
          if (seen.has(cap.name)) continue
          seen.add(cap.name)
          const head = /Trưởng khoa|Phụ trách|Quyền/.test(cap.role) && !/Phó/.test(cap.role)
          docs.push({ name: cap.name, title: cap.title, avatar: src, role: cap.role, dept, head })
        }
      }
    }
  }

  console.log(`Trích được ${docs.length} lãnh đạo từ ${depts.length} khoa lâm sàng:\n`)
  for (const d of docs) {
    console.log(`  ${d.head ? '★' : ' '} ${d.name.padEnd(22)} | ${d.title.slice(0, 28).padEnd(28)} | ${d.role.padEnd(16)} | ${d.dept.title}`)
  }

  // Ghi DB: xoá bác sĩ cũ, dựng lại
  await prisma.doctor.deleteMany({})
  // upsert Specialty theo từng khoa (để hiện dòng khoa xanh)
  const specCache = new Map<string, string>()
  async function specId(dept: Item): Promise<string> {
    if (specCache.has(dept.slug)) return specCache.get(dept.slug)!
    const s = await prisma.specialty.upsert({
      where: { slug: dept.slug },
      update: { name: dept.title },
      create: { name: dept.title, slug: dept.slug },
    })
    specCache.set(dept.slug, s.id)
    return s.id
  }

  let order = 0
  for (const d of docs) {
    const sid = await specId(d.dept)
    const priority = d.head ? 90 - order : 60 - order
    order++
    await prisma.doctor.create({
      data: {
        name: d.name,
        title: d.title,
        avatar: d.avatar,
        specialtyId: sid,
        yearsExperience: 0,
        shortBio: `${d.role} ${d.dept.title}`,
        fullBio: para(`${d.title} ${d.name} — ${d.role} ${d.dept.title}, Bệnh viện Nhi Hải Dương.`),
        education: [],
        workExperience: [`${d.role} ${d.dept.title}`],
        scheduleDays: [],
        scheduleTime: '',
        featured: d.head, // Trưởng khoa lên trang chủ; Phó khoa có trong hệ thống nhưng chưa featured
        active: true,
        priority: Math.max(priority, 1),
      },
    })
  }

  const nFeatured = docs.filter((d) => d.head).length
  console.log(`\n✅ Tạo ${docs.length} bác sĩ thật (${nFeatured} trưởng khoa featured lên trang chủ, ${docs.length - nFeatured} phó khoa).`)
  console.log('   Xem lại/sửa ảnh ghép nhầm tại Admin → Đội ngũ Bác sĩ.')
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1 })
  .finally(() => prisma.$disconnect())
