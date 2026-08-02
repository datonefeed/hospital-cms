// prisma/import-departments.ts
// Chạy 1 LẦN để nạp nội dung các khoa/phòng (từ file Word khách gửi) vào DB.
// Chạy: npx tsx prisma/import-departments.ts
//
// TRƯỚC KHI CHẠY: copy thư mục ảnh vào public/uploads/khoa/ (ảnh đã nén sẵn).
// Dữ liệu (text + đường dẫn ảnh) nằm trong prisma/import-departments.data.json.
//
// An toàn: chỉ tạo/ghi lại các trang khoa + trang Giới thiệu + gắn menu Chuyên khoa.
// KHÔNG đụng bài viết, bác sĩ, cài đặt, hay các trang khác.

import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import fs from 'fs'
import path from 'path'

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) })

interface Item {
  slug: string
  title: string
  kind: 'dept' | 'intro' | 'su-menh'
  html: string
  images: number
}

const HERO_IMG = 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1600&h=600&q=80'

async function buildPage(slug: string, name: string, sections: { type: string; config: Record<string, unknown> }[]) {
  const page = await prisma.page.upsert({
    where: { slug },
    update: { name, status: 'PUBLISHED', seoTitle: name },
    create: { slug, name, status: 'PUBLISHED', seoTitle: name },
  })
  await prisma.section.deleteMany({ where: { pageId: page.id } })
  for (let i = 0; i < sections.length; i++) {
    await prisma.section.create({
      data: { pageId: page.id, type: sections[i].type, order: i, visible: true, config: sections[i].config as any },
    })
  }
  return page
}

function hero(title: string, subtitle = '') {
  return {
    type: 'hero',
    config: {
      title,
      subtitle,
      backgroundImage: HERO_IMG,
      overlayColor: '#003366',
      overlayOpacity: 55,
      height: 'sm',
      cta1Label: '',
      cta1Link: '',
      cta2Label: '',
      cta2Link: '',
    },
  }
}
const rich = (html: string) => ({ type: 'rich_text', config: { title: '', content: html } })

async function main() {
  const dataPath = path.join(process.cwd(), 'prisma/import-departments.data.json')
  const data: Item[] = JSON.parse(fs.readFileSync(dataPath, 'utf8'))
  const depts = data.filter((d) => d.kind === 'dept')

  // 1) Dựng từng trang
  for (const d of data) {
    const subtitle = d.kind === 'dept' ? 'Bệnh viện Nhi Hải Dương' : 'Tận tâm chăm sóc - Vì sức khỏe trẻ thơ'
    await buildPage(d.slug, d.title, [hero(d.title, subtitle), rich(d.html)])
    console.log('  trang:', d.slug, `(${d.images} ảnh)`)
  }

  // 2) Gắn menu
  const header = await prisma.menu.findUnique({ where: { position: 'HEADER' }, include: { items: true } })
  if (header) {
    // 2a) Các khoa → menu con của "Chuyên khoa"
    const ck = header.items.find((i) => i.label === 'Chuyên khoa')
    if (ck) {
      await prisma.menuItem.deleteMany({ where: { menuId: header.id, parentId: ck.id } })
      // dòng đầu: trang tổng "Chuyên khoa" (giữ danh sách), rồi từng khoa
      await prisma.menuItem.create({
        data: { menuId: header.id, label: 'Tất cả chuyên khoa', linkType: 'INTERNAL', target: 'chuyen-khoa', order: 0, visible: true, parentId: ck.id },
      })
      for (let i = 0; i < depts.length; i++) {
        await prisma.menuItem.create({
          data: { menuId: header.id, label: depts[i].title, linkType: 'INTERNAL', target: depts[i].slug, order: i + 1, visible: true, parentId: ck.id },
        })
      }
      console.log(`  gắn ${depts.length} khoa vào menu "Chuyên khoa"`)
    }
    // 2b) "Tầm nhìn - Sứ mệnh" → menu con của "Giới thiệu"
    const gt = header.items.find((i) => i.label === 'Giới thiệu')
    if (gt && data.some((d) => d.slug === 'tam-nhin-su-menh')) {
      const existed = await prisma.menuItem.findFirst({ where: { menuId: header.id, parentId: gt.id, target: 'tam-nhin-su-menh' } })
      if (!existed) {
        const order = await prisma.menuItem.count({ where: { menuId: header.id, parentId: gt.id } })
        await prisma.menuItem.create({
          data: { menuId: header.id, label: 'Tầm nhìn - Sứ mệnh', linkType: 'INTERNAL', target: 'tam-nhin-su-menh', order, visible: true, parentId: gt.id },
        })
      }
    }
  }

  console.log(`\n✅ Import xong ${data.length} trang (${depts.length} khoa/phòng).`)
  console.log('   Nhớ đã copy ảnh vào public/uploads/khoa/ chưa? Nếu chưa, ảnh sẽ không hiện.')
}

main()
  .catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
