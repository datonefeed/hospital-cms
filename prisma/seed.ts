// prisma/seed.ts
// Chạy: npm run seed  (tsx prisma/seed.ts)
//
// Seed nội dung MẪU cho BỆNH VIỆN NHI HẢI DƯƠNG. Bố cục/thành phần tham khảo một trang
// bệnh viện nhi tuyến trên, nhưng TOÀN BỘ dữ liệu (tên bác sĩ, số điện thoại, địa chỉ,
// số liệu, bài viết) là NỘI DUNG MẪU — admin thay bằng thông tin thật của bệnh viện.
// KHÔNG dùng dữ liệu thật của bệnh viện khác.
//
// Idempotent: user/settings/specialties/categories upsert; doctors/posts/menu/trang "quản lý"
// dựng lại mỗi lần seed. Settings danh tính (tên/địa chỉ...) luôn ghi đè đúng Hải Dương.

import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import bcrypt from 'bcryptjs'
import { slugifyVi } from '../lib/unique-slug'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
const prisma = new PrismaClient({ adapter })

const DEFAULT_PERMISSIONS = {
  pages: ['view', 'create', 'edit', 'delete'],
  posts: ['view', 'create', 'edit', 'delete'],
  media: ['view', 'create', 'edit', 'delete'],
  menu: ['view', 'create', 'edit', 'delete'],
  doctors: ['view', 'create', 'edit', 'delete'],
  settings: ['view', 'edit'],
  users: ['view', 'create', 'edit', 'delete'],
}

const img = (id: string, w = 1200, h = 700) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`

const HERO = {
  home: img('1519494026892-80bbd2d6fd0d', 1920, 900),
  about: img('1586773860418-d37222d8fce3', 1600, 600),
  services: img('1631815588090-d4bfec5b1ccb', 1600, 600),
  specialties: img('1579684385127-1ef15d508118', 1600, 600),
  contact: img('1516549655169-df83a0774514', 1600, 500),
  parents: img('1476703993599-0035a21b17a9', 1600, 600),
  library: img('1507842217343-583bb7270b66', 1600, 600),
}
const GALLERY = [
  '1538108149393-fbbd81895907', '1504439468489-c8920d796a29', '1631815588090-d4bfec5b1ccb',
  '1551076805-e1869033e561', '1571772996211-2f02c9727629', '1497366216548-37526070297c',
].map((id, i) => ({ id: `img-${i + 1}`, url: img(id, 800, 800), alt: 'Hình ảnh Bệnh viện Nhi Hải Dương' }))
const NEWS_THUMBS = [
  '1631217868264-e5b90bb7e133', '1579684385127-1ef15d508118', '1512678080530-7760d81faba6',
  '1505751172876-fa1923c5c528', '1550831107-1553da8c8464', '1584515933487-779824d29309',
  '1576091160399-112ba8d25d1d', '1538108149393-fbbd81895907', '1559839734-2b71ea197ec2',
  '1622253692010-333f2da6031d', '1519494026892-80bbd2d6fd0d', '1666214280557-f1b5022eb634',
]

// ─── THÔNG TIN LIÊN HỆ (MẪU — admin thay bằng thật) ─────────
const CONTACT = {
  address: 'Thành phố Hải Dương (Quý bệnh viện cập nhật địa chỉ đầy đủ)',
  hotline: '1900 1234',
  email: 'lienhe@benhviennhihaiduong.vn',
  hours: 'Hành chính: 7h00 – 16h30 (Thứ 2 – Thứ 6) · Cấp cứu: 24/7',
}
const SLOGAN = 'Tận tâm chăm sóc - Vì sức khỏe trẻ thơ'

// ─── Chuyên khoa (MẪU) ──────────────────────────────────────
const CENTERS: { name: string; icon: string; desc: string }[] = [
  { name: 'Khoa Sơ sinh', icon: 'baby', desc: 'Chăm sóc và điều trị trẻ sơ sinh, trẻ sinh non nhẹ cân.' },
  { name: 'Khoa Hô hấp', icon: 'activity', desc: 'Điều trị hen, viêm phổi và các bệnh lý hô hấp ở trẻ.' },
  { name: 'Khoa Tiêu hóa', icon: 'clipboard-list', desc: 'Chẩn đoán, điều trị bệnh lý tiêu hóa và dinh dưỡng.' },
  { name: 'Khoa Tim mạch', icon: 'heart-pulse', desc: 'Khám và điều trị các bệnh tim mạch ở trẻ em.' },
  { name: 'Khoa Thần kinh', icon: 'sparkles', desc: 'Điều trị động kinh, chậm phát triển, rối loạn thần kinh.' },
  { name: 'Khoa Truyền nhiễm', icon: 'shield', desc: 'Điều trị sốt xuất huyết, tay chân miệng và bệnh truyền nhiễm.' },
  { name: 'Khoa Ngoại nhi', icon: 'stethoscope', desc: 'Phẫu thuật và điều trị ngoại khoa cho trẻ em.' },
  { name: 'Khoa Hồi sức cấp cứu', icon: 'heart-pulse', desc: 'Cấp cứu và hồi sức tích cực cho bệnh nhi nặng 24/7.' },
  { name: 'Khoa Dinh dưỡng', icon: 'beaker', desc: 'Tư vấn, can thiệp dinh dưỡng cho trẻ bệnh và trẻ khỏe.' },
  { name: 'Khoa Tai – Mũi – Họng', icon: 'ear', desc: 'Khám, điều trị các bệnh tai mũi họng ở trẻ.' },
  { name: 'Khoa Mắt', icon: 'eye', desc: 'Khám, điều trị bệnh về mắt và tật khúc xạ ở trẻ.' },
  { name: 'Khoa Răng – Hàm – Mặt', icon: 'smile', desc: 'Điều trị răng miệng và hàm mặt cho trẻ em.' },
  { name: 'Nhi khoa tổng quát', icon: 'baby', desc: 'Khám và điều trị các bệnh lý nhi khoa thường gặp.' },
]
const SPECIALTIES = CENTERS.map((c) => c.name)

// ─── Đội ngũ bác sĩ (TÊN MẪU — không phải người thật) ───────
const DOCTORS = [
  { name: 'Nguyễn Văn An', title: 'BSCKII', role: 'Giám đốc Bệnh viện', specialty: 'Nhi khoa tổng quát', priority: 100 },
  { name: 'Trần Thị Bình', title: 'BSCKII', role: 'Phó Giám đốc', specialty: 'Khoa Sơ sinh', priority: 92 },
  { name: 'Lê Hoàng Cường', title: 'TS.BS', role: 'Phó Giám đốc', specialty: 'Khoa Ngoại nhi', priority: 90 },
  { name: 'Phạm Thị Dung', title: 'BSCKI', role: 'Trưởng khoa Hô hấp', specialty: 'Khoa Hô hấp', priority: 80 },
  { name: 'Hoàng Minh Đức', title: 'BSCKII', role: 'Trưởng khoa Tim mạch', specialty: 'Khoa Tim mạch', priority: 78 },
  { name: 'Vũ Thị Hoa', title: 'BSCKI', role: 'Trưởng khoa Tiêu hóa', specialty: 'Khoa Tiêu hóa', priority: 76 },
  { name: 'Đỗ Quang Huy', title: 'BSCKI', role: 'Trưởng khoa Thần kinh', specialty: 'Khoa Thần kinh', priority: 74 },
  { name: 'Ngô Thị Lan', title: 'BSCKII', role: 'Trưởng khoa Truyền nhiễm', specialty: 'Khoa Truyền nhiễm', priority: 72 },
  { name: 'Bùi Văn Minh', title: 'BSCKI', role: 'Trưởng khoa Hồi sức cấp cứu', specialty: 'Khoa Hồi sức cấp cứu', priority: 70 },
  { name: 'Đặng Thị Nga', title: 'BSCKI', role: 'Trưởng khoa Dinh dưỡng', specialty: 'Khoa Dinh dưỡng', priority: 68 },
]

const CATEGORIES = [
  { name: 'Tin tức', color: '#0066cc' },
  { name: 'Y học thường thức', color: '#dc2626' },
  { name: 'Thông báo', color: '#ff6600' },
  { name: 'Sự kiện', color: '#16a34a' },
  { name: 'Tuyển dụng', color: '#7c3aed' },
]

function para(...ps: string[]) {
  return ps.map((p) => `<p>${p}</p>`).join('')
}
const POSTS = [
  { cat: 'Y học thường thức', thumb: 1, date: '2026-07-20', title: 'Hướng dẫn cha mẹ phòng chống đuối nước cho trẻ trong dịp hè', excerpt: 'Mùa hè gia tăng tai nạn đuối nước ở trẻ. Bác sĩ khuyến cáo các biện pháp phòng tránh hiệu quả.' },
  { cat: 'Y học thường thức', thumb: 4, date: '2026-07-18', title: 'Dấu hiệu nhận biết và cách chăm sóc trẻ sốt xuất huyết tại nhà', excerpt: 'Nhận biết sớm dấu hiệu cảnh báo giúp cha mẹ đưa trẻ đến viện kịp thời.' },
  { cat: 'Y học thường thức', thumb: 9, date: '2026-07-16', title: 'Lưu ý khi chăm sóc trẻ mắc tay chân miệng', excerpt: 'Tay chân miệng dễ lây trong nhà trẻ, trường học. Cha mẹ cần biết cách chăm sóc và phòng ngừa.' },
  { cat: 'Y học thường thức', thumb: 6, date: '2026-07-14', title: 'Chăm sóc dinh dưỡng đúng cách cho trẻ giai đoạn ăn dặm', excerpt: 'Giai đoạn ăn dặm rất quan trọng với sự phát triển của trẻ.' },
  { cat: 'Y học thường thức', thumb: 12 % 12, date: '2026-07-12', title: 'Cách xử trí khi trẻ bị sốt cao co giật', excerpt: 'Nắm vững cách xử trí đúng giúp bảo vệ an toàn cho trẻ khi sốt cao co giật.' },
  { cat: 'Tin tức', thumb: 0, date: '2026-07-10', title: 'Bệnh viện Nhi Hải Dương nâng cao chất lượng khám, chữa bệnh cho trẻ em', excerpt: 'Bệnh viện tiếp tục đầu tư trang thiết bị và nâng cao chuyên môn phục vụ người bệnh.' },
  { cat: 'Tin tức', thumb: 7, date: '2026-07-08', title: 'Triển khai kỹ thuật mới trong chẩn đoán và điều trị nhi khoa', excerpt: 'Nhiều kỹ thuật chuyên sâu được triển khai giúp nâng cao hiệu quả điều trị.' },
  { cat: 'Thông báo', thumb: 2, date: '2026-07-06', title: 'Thông báo tổng đài tư vấn và đặt lịch khám', excerpt: 'Bệnh viện triển khai tổng đài tư vấn, hỗ trợ đặt lịch khám phục vụ người dân thuận tiện hơn.' },
  { cat: 'Thông báo', thumb: 5, date: '2026-07-04', title: 'Triển khai dịch vụ tiêm chủng vaccine cho trẻ em', excerpt: 'Phòng tiêm chủng cung cấp đầy đủ vaccine với quy trình an toàn, khép kín.' },
  { cat: 'Thông báo', thumb: 10, date: '2026-07-02', title: 'Thông báo lịch nghỉ lễ và bố trí trực cấp cứu 24/7', excerpt: 'Khoa Cấp cứu và các khoa nội trú hoạt động bình thường, bảo đảm cấp cứu 24/7.' },
  { cat: 'Sự kiện', thumb: 8, date: '2026-06-28', title: 'Ngày hội chăm sóc sức khỏe trẻ em', excerpt: 'Chương trình khám, tư vấn sức khỏe miễn phí và nhiều hoạt động ý nghĩa cho các bé.' },
  { cat: 'Tuyển dụng', thumb: 11, date: '2026-06-25', title: 'Thông báo tuyển dụng bác sĩ, điều dưỡng năm 2026', excerpt: 'Bệnh viện tuyển dụng nhân sự chuyên môn đáp ứng nhu cầu phát triển.' },
]

// Toàn văn cho các bài sức khỏe (nội dung chung, an toàn) — khớp theo chuỗi trong tiêu đề.
const FULL_BODIES: { match: string; html: string }[] = [
  {
    match: 'đuối nước',
    html:
      '<p>Mùa hè là thời điểm gia tăng các tai nạn đuối nước ở trẻ em. Chỉ một phút lơ là của người lớn cũng có thể để lại hậu quả đáng tiếc.</p>' +
      '<h3>Phòng tránh</h3>' +
      '<p>Cha mẹ cần trông coi trẻ sát sao khi ở gần ao, hồ, bể bơi; trang bị kỹ năng bơi và kỹ năng an toàn dưới nước cho trẻ; đồng thời học cách sơ cứu đuối nước đúng cách.</p>' +
      '<h3>Khi trẻ bị đuối nước</h3>' +
      '<p>Nhanh chóng đưa trẻ ra khỏi nước, gọi cấp cứu và thực hiện hồi sức đúng kỹ thuật trong khi chờ nhân viên y tế. Tuyệt đối không dốc ngược trẻ chạy.</p>',
  },
  {
    match: 'sốt xuất huyết',
    html:
      '<p>Sốt xuất huyết là bệnh truyền nhiễm phổ biến, có thể diễn biến nặng nếu không được theo dõi và điều trị đúng cách.</p>' +
      '<h3>Dấu hiệu cảnh báo cần đưa trẻ đến viện ngay</h3>' +
      '<p>Đau bụng nhiều, nôn liên tục, chảy máu chân răng, li bì hoặc tay chân lạnh.</p>' +
      '<h3>Chăm sóc tại nhà</h3>' +
      '<p>Cho trẻ uống nhiều nước, hạ sốt đúng cách và tuyệt đối không tự ý dùng thuốc khi chưa có chỉ định của bác sĩ.</p>',
  },
  {
    match: 'tay chân miệng',
    html:
      '<p>Tay chân miệng là bệnh thường gặp ở trẻ nhỏ, phần lớn diễn biến nhẹ nhưng một số trường hợp có thể trở nặng nhanh chóng.</p>' +
      '<p>Cha mẹ nên cho trẻ nghỉ học để tránh lây lan, giữ vệ sinh sạch sẽ, theo dõi sát và đưa trẻ đến viện ngay khi có dấu hiệu sốt cao khó hạ, giật mình, run chi hoặc quấy khóc bất thường.</p>',
  },
  {
    match: 'ăn dặm',
    html:
      '<p>Ăn dặm là bước chuyển quan trọng trong quá trình phát triển của trẻ, thường bắt đầu khi trẻ được khoảng 6 tháng tuổi.</p>' +
      '<p>Cha mẹ nên cho trẻ làm quen với thức ăn từ loãng đến đặc, từ ít đến nhiều, bảo đảm đủ 4 nhóm chất và theo dõi phản ứng của trẻ với từng loại thực phẩm mới.</p>',
  },
  {
    match: 'sốt cao co giật',
    html:
      '<p>Sốt cao co giật thường gặp ở trẻ từ 6 tháng đến 5 tuổi và đa số lành tính, nhưng cha mẹ cần biết cách xử trí đúng để tránh biến chứng.</p>' +
      '<p>Khi trẻ co giật, cần đặt trẻ nằm nghiêng ở nơi an toàn, không cho bất cứ vật gì vào miệng trẻ, ghi nhớ thời gian co giật và đưa trẻ đến cơ sở y tế để được thăm khám.</p>',
  },
]
function bodyFor(title: string): string | null {
  return FULL_BODIES.find((b) => title.includes(b.match))?.html ?? null
}

// ─── Section builders ───────────────────────────────────────
type Sec = { type: string; config: Record<string, unknown> }
const svc = (icon: string, label: string, link: string, description?: string) => ({
  id: `svc-${slugifyVi(label).slice(0, 28)}`, icon, label, link, color: '#0066cc', ...(description ? { description } : {}),
})
const stat = (number: string, label: string, icon: string) => ({ id: `stat-${slugifyVi(label).slice(0, 24)}`, number, label, icon, color: '#ffffff' })
const faqItem = (question: string, answer: string) => ({ id: `faq-${slugifyVi(question).slice(0, 24)}`, question, answer })

async function main() {
  await prisma.user.upsert({
    where: { email: 'admin@benhvien.vn' },
    update: {},
    create: { email: 'admin@benhvien.vn', password: await bcrypt.hash('Admin@123', 10), name: 'Quản trị viên', role: 'ADMIN', status: 'ACTIVE', permissions: DEFAULT_PERMISSIONS },
  })

  // Settings — danh tính ghi đè đúng Hải Dương; còn lại điền khi trống
  const identity: Record<string, string> = {
    site_name: 'Bệnh viện Nhi Hải Dương',
    site_slogan: SLOGAN,
    site_description: 'Bệnh viện Nhi Hải Dương - khám, chữa bệnh và chăm sóc sức khỏe trẻ em với đội ngũ y bác sĩ tận tâm và trang thiết bị hiện đại.',
    contact_address: CONTACT.address,
    contact_phone: CONTACT.hotline,
    contact_email: CONTACT.email,
    footer_text: '© 2026 Bệnh viện Nhi Hải Dương. Tất cả quyền được bảo lưu.',
    seo_meta_title: 'Bệnh viện Nhi Hải Dương',
    seo_meta_description: 'Khám, chữa bệnh và chăm sóc sức khỏe trẻ em tại Hải Dương. Đặt lịch khám cùng đội ngũ bác sĩ chuyên khoa nhi.',
  }
  const other: Record<string, string> = {
    primary_color: '#0066cc', secondary_color: '#ff6600', font_family: 'Be Vietnam Pro', border_radius: 'rounded',
    footer_show_social: 'true', footer_show_quicklinks: 'true', footer_show_contact: 'true', seo_sitemap_url: '/sitemap.xml',
    social_links: JSON.stringify([
      { id: 'facebook', url: 'https://facebook.com/', visible: true },
      { id: 'youtube', url: 'https://youtube.com/', visible: true },
      { id: 'zalo', url: 'https://zalo.me/', visible: true },
    ]),
  }
  const existing = Object.fromEntries((await prisma.setting.findMany()).map((s) => [s.key, s.value]))
  const isEmpty = (v: string | undefined) => v === undefined || v.trim() === '' || v.trim() === '[]' || v.trim() === '{}'
  for (const [key, value] of Object.entries(identity)) await prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } })
  for (const [key, value] of Object.entries(other)) {
    if (existing[key] === undefined) await prisma.setting.create({ data: { key, value } })
    else if (isEmpty(existing[key])) await prisma.setting.update({ where: { key }, data: { value } })
  }

  // Chuyên khoa
  const specByName = new Map<string, string>()
  const keepSlugs = new Set<string>()
  for (const name of SPECIALTIES) {
    const slug = slugifyVi(name); keepSlugs.add(slug)
    const s = await prisma.specialty.upsert({ where: { slug }, update: { name }, create: { name, slug } })
    specByName.set(name, s.id)
  }
  const orphan = await prisma.specialty.findMany({ where: { slug: { notIn: [...keepSlugs] }, doctors: { none: {} } }, select: { id: true } })
  if (orphan.length) await prisma.specialty.deleteMany({ where: { id: { in: orphan.map((s) => s.id) } } })

  // Chuyên mục
  const catByName = new Map<string, string>()
  for (const c of CATEGORIES) {
    const slug = slugifyVi(c.name)
    const cat = await prisma.category.upsert({ where: { slug }, update: { color: c.color }, create: { name: c.name, slug, color: c.color } })
    catByName.set(c.name, cat.id)
  }

  // Bác sĩ — dựng lại
  await prisma.doctor.deleteMany({})
  for (const d of DOCTORS) {
    await prisma.doctor.create({
      data: {
        name: d.name, title: d.title, avatar: '', specialtyId: d.specialty ? specByName.get(d.specialty) ?? null : null,
        yearsExperience: 0, shortBio: d.role, fullBio: para(`${d.title} ${d.name} — ${d.role} tại Bệnh viện Nhi Hải Dương.`),
        education: [], workExperience: [d.role], scheduleDays: [], scheduleTime: '', featured: true, active: true, priority: d.priority,
      },
    })
  }

  // Bài viết — dựng lại
  await prisma.post.deleteMany({})
  for (const p of POSTS) {
    const slug = slugifyVi(p.title).slice(0, 80)
    await prisma.post.create({
      data: {
        title: p.title, slug, excerpt: p.excerpt,
        content: bodyFor(p.title) ?? para(p.excerpt, 'Nội dung chi tiết sẽ được cập nhật. Vui lòng theo dõi website Bệnh viện Nhi Hải Dương để biết thêm thông tin.'),
        thumbnail: img(NEWS_THUMBS[p.thumb % NEWS_THUMBS.length], 800, 500),
        status: 'PUBLISHED', categoryId: catByName.get(p.cat) ?? null, publishedAt: new Date(p.date),
      },
    })
  }

  // Menu
  const catSlug = (name: string) => slugifyVi(name)
  type MItem = { label: string; type?: 'INTERNAL' | 'GROUP' | 'EXTERNAL'; target?: string; children?: MItem[] }
  const headerItems: MItem[] = [
    { label: 'Trang chủ', target: 'trang-chu' },
    { label: 'Giới thiệu', target: 'gioi-thieu', children: [
      { label: 'Về bệnh viện', target: 'gioi-thieu' },
      { label: 'Ban lãnh đạo', target: 'gioi-thieu-ban-lanh-dao' },
      { label: 'Cơ cấu tổ chức', target: 'gioi-thieu-co-cau' },
      { label: 'Đội ngũ chuyên gia', target: 'chuyen-khoa' },
    ] },
    { label: 'Tin tức - Sự kiện', target: 'tin-tuc', children: [
      { label: 'Tất cả tin tức', target: 'tin-tuc' },
      { label: 'Tin tức', target: `tin-tuc?category=${catSlug('Tin tức')}` },
      { label: 'Y học thường thức', target: `tin-tuc?category=${catSlug('Y học thường thức')}` },
      { label: 'Thông báo', target: `tin-tuc?category=${catSlug('Thông báo')}` },
      { label: 'Sự kiện', target: `tin-tuc?category=${catSlug('Sự kiện')}` },
    ] },
    { label: 'Chuyên khoa', target: 'chuyen-khoa' },
    { label: 'Dịch vụ', target: 'dich-vu' },
    { label: 'Cha mẹ cần biết', target: 'cha-me-can-biet', children: [
      { label: 'Cẩm nang sức khỏe', target: `tin-tuc?category=${catSlug('Y học thường thức')}` },
      { label: 'Câu hỏi thường gặp', target: 'cha-me-can-biet' },
      { label: 'Quy trình khám bệnh', target: 'lien-he' },
    ] },
    { label: 'Thư viện', target: 'thu-vien' },
    { label: 'Liên hệ', target: 'lien-he' },
  ]
  const footerItems: MItem[] = [
    { label: 'Giới thiệu', target: 'gioi-thieu' }, { label: 'Chuyên khoa', target: 'chuyen-khoa' },
    { label: 'Dịch vụ', target: 'dich-vu' }, { label: 'Tin tức - Sự kiện', target: 'tin-tuc' }, { label: 'Liên hệ', target: 'lien-he' },
  ]
  async function createMenuItems(menuId: string, items: MItem[], parentId: string | null = null) {
    for (let i = 0; i < items.length; i++) {
      const it = items[i]
      const created = await prisma.menuItem.create({ data: { menuId, label: it.label, linkType: it.type ?? 'INTERNAL', target: it.target ?? null, order: i, visible: true, parentId } })
      if (it.children?.length) await createMenuItems(menuId, it.children, created.id)
    }
  }
  for (const position of ['HEADER', 'FOOTER', 'MOBILE'] as const) {
    const menu = await prisma.menu.upsert({ where: { position }, update: {}, create: { position } })
    await prisma.menuItem.deleteMany({ where: { menuId: menu.id } })
    await createMenuItems(menu.id, position === 'FOOTER' ? footerItems : headerItems)
  }

  // Trang
  const featured = await prisma.doctor.findMany({ where: { featured: true, active: true }, orderBy: { priority: 'desc' }, select: { id: true } })
  const featuredIds = featured.map((d) => d.id)
  const allActive = await prisma.doctor.findMany({ where: { active: true }, orderBy: { priority: 'desc' }, select: { id: true } })
  const allActiveIds = allActive.map((d) => d.id)

  async function buildPage(slug: string, meta: { name: string; description?: string; seoTitle?: string; seoDesc?: string }, sections: Sec[]) {
    const page = await prisma.page.upsert({
      where: { slug },
      update: { name: meta.name, status: 'PUBLISHED', description: meta.description, seoTitle: meta.seoTitle, seoDesc: meta.seoDesc },
      create: { slug, name: meta.name, status: 'PUBLISHED', description: meta.description, seoTitle: meta.seoTitle, seoDesc: meta.seoDesc },
    })
    await prisma.section.deleteMany({ where: { pageId: page.id } })
    for (let i = 0; i < sections.length; i++) await prisma.section.create({ data: { pageId: page.id, type: sections[i].type, order: i, visible: true, config: sections[i].config as any } })
  }

  const contactSection: Sec = {
    type: 'contact',
    config: { title: 'Thông tin liên hệ', address: CONTACT.address, phone: `Tổng đài: ${CONTACT.hotline}`, email: CONTACT.email, workingHours: CONTACT.hours, googleMapsEmbed: '', showForm: true },
  }
  const CENTERS_8 = CENTERS.slice(0, 8).map((c) => svc(c.icon, c.name, '/chuyen-khoa', c.desc))
  const CENTERS_ALL = CENTERS.map((c) => svc(c.icon, c.name, '/chuyen-khoa', c.desc))
  const SERVICES = [
    svc('stethoscope', 'Khám nhi tổng quát', '/dich-vu'),
    svc('syringe', 'Tiêm chủng vaccine', '/dich-vu'),
    svc('baby', 'Khám chuyên khoa nhi', '/dich-vu'),
    svc('beaker', 'Xét nghiệm', '/dich-vu'),
    svc('activity', 'Chẩn đoán hình ảnh', '/dich-vu'),
    svc('heart-pulse', 'Cấp cứu 24/7', '/lien-he'),
  ]
  const STATS = [
    stat('20+', 'Năm xây dựng & phát triển', 'calendar'),
    stat('100+', 'Cán bộ, y bác sĩ', 'users'),
    stat('500+', 'Lượt khám mỗi ngày', 'heart-pulse'),
    stat('13', 'Khoa & chuyên khoa', 'stethoscope'),
    stat('150', 'Giường bệnh', 'clipboard-list'),
    stat('95%', 'Người bệnh hài lòng', 'smile'),
  ]
  const TESTIMONIALS = {
    title: 'Lời cảm ơn từ người bệnh', columns: 3,
    items: [
      { id: 't-1', quote: 'Con tôi được các bác sĩ chăm sóc rất tận tình. Gia đình vô cùng biết ơn tập thể y bác sĩ của bệnh viện.', author: 'Chị Nguyễn Thị H.', role: 'Phụ huynh bệnh nhi', avatar: '' },
      { id: 't-2', quote: 'Quy trình khám nhanh gọn, nhân viên thân thiện, chu đáo. Tôi rất yên tâm khi đưa con đến khám.', author: 'Anh Trần Văn M.', role: 'Phụ huynh bệnh nhi', avatar: '' },
      { id: 't-3', quote: 'Cảm ơn các y bác sĩ đã tận tâm điều trị cho cháu. Chúc bệnh viện ngày càng phát triển.', author: 'Gia đình bệnh nhi', role: 'Người nhà bệnh nhân', avatar: '' },
    ],
  }
  const HOME_FAQ = [
    faqItem('Làm thế nào để đặt lịch khám?', `Quý phụ huynh có thể gọi tổng đài ${CONTACT.hotline}, đặt qua website hoặc đến trực tiếp quầy tiếp đón của bệnh viện.`),
    faqItem('Bệnh viện làm việc vào khung giờ nào?', 'Giờ hành chính 7h00–16h30 (Thứ 2–Thứ 6). Khoa Cấp cứu tiếp nhận bệnh nhi 24/7 tất cả các ngày.'),
    faqItem('Bệnh viện có tiếp nhận bảo hiểm y tế không?', 'Có. Quý phụ huynh vui lòng mang theo thẻ BHYT của trẻ và giấy tờ tùy thân khi đến khám.'),
    faqItem('Cần chuẩn bị gì khi đưa trẻ đi khám?', 'Nên mang sổ khám bệnh, đơn thuốc cũ, kết quả xét nghiệm trước đó (nếu có) và thẻ BHYT.'),
  ]

  // TRANG CHỦ
  await buildPage('trang-chu',
    { name: 'Trang chủ', description: `Bệnh viện Nhi Hải Dương - ${SLOGAN}`, seoTitle: 'Bệnh viện Nhi Hải Dương', seoDesc: SLOGAN },
    [
      { type: 'announcement', config: { text: `📞 Cấp cứu 24/7 · Tổng đài: ${CONTACT.hotline}`, backgroundColor: '#e6f2ff', textColor: '#003366', link: '/lien-he', visible: true } },
      { type: 'hero_slider', config: { height: 'full', overlayColor: '#003366', overlayOpacity: 50, autoplay: true, interval: 5, slides: [
        { id: 'slide-1', title: 'BỆNH VIỆN NHI HẢI DƯƠNG', subtitle: SLOGAN, image: HERO.home, ctaLabel: 'Đặt lịch khám', ctaLink: '/lien-he' },
        { id: 'slide-2', title: 'Khám chữa bệnh chất lượng cao', subtitle: 'Trang thiết bị hiện đại, đội ngũ tận tâm', image: HERO.services, ctaLabel: 'Xem dịch vụ', ctaLink: '/dich-vu' },
        { id: 'slide-3', title: 'Đội ngũ y bác sĩ giàu kinh nghiệm', subtitle: 'Luôn đồng hành cùng sức khỏe của bé', image: HERO.about, ctaLabel: 'Đội ngũ bác sĩ', ctaLink: '/chuyen-khoa' },
        { id: 'slide-4', title: 'Tiêm chủng vaccine an toàn cho bé', subtitle: 'Khám sàng lọc kỹ lưỡng, theo dõi sau tiêm', image: HERO.parents, ctaLabel: 'Tìm hiểu thêm', ctaLink: '/dich-vu' },
      ] } },
      { type: 'service_grid', config: { title: 'Truy cập nhanh', columns: 4, items: [
        svc('clock', 'Thời gian làm việc', '/lien-he'), svc('stethoscope', 'Đặt lịch khám', '/lien-he'),
        svc('clipboard-list', 'Quy trình khám bệnh', '/cha-me-can-biet'), svc('syringe', 'Tiêm chủng vaccine', '/dich-vu'),
      ] } },
      { type: 'service_grid', config: { title: 'Dịch vụ nổi bật', columns: 3, items: SERVICES } },
      { type: 'service_grid', config: { title: 'Chuyên khoa tiêu biểu', columns: 4, items: CENTERS_8 } },
      { type: 'stats', config: { title: 'Những con số ấn tượng', items: STATS } },
      { type: 'team', config: { title: 'Đội ngũ bác sĩ', columns: 4, doctorIds: featuredIds } },
      { type: 'news_tabs', config: { title: 'Tin tức - Sự kiện', countPerTab: 4, tabs: [
        { id: 'tab-tin-tuc', label: 'Tin tức', categoryId: catByName.get('Tin tức') ?? null },
        { id: 'tab-yhtt', label: 'Y học thường thức', categoryId: catByName.get('Y học thường thức') ?? null },
        { id: 'tab-thong-bao', label: 'Thông báo', categoryId: catByName.get('Thông báo') ?? null },
        { id: 'tab-su-kien', label: 'Sự kiện', categoryId: catByName.get('Sự kiện') ?? null },
      ] } },
      { type: 'video', config: { title: 'Giới thiệu Bệnh viện Nhi Hải Dương', videoUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', thumbnail: '', autoplay: false } },
      { type: 'testimonials', config: TESTIMONIALS },
      { type: 'gallery', config: { title: 'Thư viện ảnh', columns: 3, images: GALLERY } },
      { type: 'faq', config: { title: 'Câu hỏi thường gặp', items: HOME_FAQ } },
      contactSection,
    ],
  )

  // GIỚI THIỆU
  await buildPage('gioi-thieu',
    { name: 'Giới thiệu', description: 'Giới thiệu Bệnh viện Nhi Hải Dương.', seoTitle: 'Giới thiệu - Bệnh viện Nhi Hải Dương' },
    [
      { type: 'hero', config: { title: 'Về Bệnh viện Nhi Hải Dương', subtitle: SLOGAN, backgroundImage: HERO.about, overlayColor: '#003366', overlayOpacity: 50, height: 'md', cta1Label: 'Liên hệ', cta1Link: '/lien-he', cta2Label: '', cta2Link: '' } },
      { type: 'text_image', config: { title: 'Đôi nét về bệnh viện', content: para(
        'Bệnh viện Nhi Hải Dương là cơ sở khám, chữa bệnh chuyên khoa nhi, chăm sóc và bảo vệ sức khỏe trẻ em trên địa bàn tỉnh và khu vực lân cận.',
        'Với đội ngũ y bác sĩ tận tâm cùng hệ thống trang thiết bị ngày càng hiện đại, bệnh viện không ngừng nâng cao chất lượng khám chữa bệnh, lấy người bệnh làm trung tâm.',
      ), image: img('1504439468489-c8920d796a29', 900, 700), imagePosition: 'left', buttonLabel: 'Xem chuyên khoa', buttonLink: '/chuyen-khoa' } },
      { type: 'stats', config: { title: 'Những con số ấn tượng', items: STATS } },
      { type: 'team', config: { title: 'Ban lãnh đạo & Đội ngũ', columns: 4, doctorIds: featuredIds } },
      { type: 'gallery', config: { title: 'Hình ảnh bệnh viện', columns: 3, images: GALLERY } },
    ],
  )
  await buildPage('gioi-thieu-ban-lanh-dao',
    { name: 'Ban lãnh đạo', description: 'Ban lãnh đạo Bệnh viện Nhi Hải Dương.', seoTitle: 'Ban lãnh đạo - Bệnh viện Nhi Hải Dương' },
    [
      { type: 'hero', config: { title: 'Ban lãnh đạo', subtitle: 'Tận tâm dẫn dắt vì sức khỏe trẻ em', backgroundImage: HERO.about, overlayColor: '#003366', overlayOpacity: 50, height: 'sm', cta1Label: '', cta1Link: '', cta2Label: '', cta2Link: '' } },
      { type: 'team', config: { title: 'Ban Giám đốc & Trưởng khoa', columns: 4, doctorIds: featuredIds } },
    ],
  )
  await buildPage('gioi-thieu-co-cau',
    { name: 'Cơ cấu tổ chức', description: 'Các khoa, phòng của Bệnh viện Nhi Hải Dương.', seoTitle: 'Cơ cấu tổ chức - Bệnh viện Nhi Hải Dương' },
    [
      { type: 'hero', config: { title: 'Cơ cấu tổ chức', subtitle: 'Hệ thống các khoa, phòng chuyên môn', backgroundImage: HERO.specialties, overlayColor: '#003366', overlayOpacity: 50, height: 'sm', cta1Label: '', cta1Link: '', cta2Label: '', cta2Link: '' } },
      { type: 'service_grid', config: { title: 'Các khoa tiêu biểu', columns: 4, items: CENTERS_8 } },
      { type: 'stats', config: { title: 'Quy mô bệnh viện', items: STATS } },
    ],
  )

  // CHUYÊN KHOA
  await buildPage('chuyen-khoa',
    { name: 'Chuyên khoa', description: 'Hệ thống chuyên khoa của Bệnh viện Nhi Hải Dương.', seoTitle: 'Chuyên khoa - Bệnh viện Nhi Hải Dương' },
    [
      { type: 'hero', config: { title: 'Chuyên khoa', subtitle: 'Hệ thống chuyên khoa toàn diện cho trẻ em', backgroundImage: HERO.specialties, overlayColor: '#003366', overlayOpacity: 50, height: 'md', cta1Label: 'Đặt lịch khám', cta1Link: '/lien-he', cta2Label: '', cta2Link: '' } },
      { type: 'service_grid', config: { title: `Các khoa (${CENTERS_ALL.length})`, columns: 4, items: CENTERS_ALL } },
      { type: 'team', config: { title: 'Đội ngũ bác sĩ', columns: 4, doctorIds: allActiveIds } },
      { type: 'news', config: { title: 'Tin chuyên môn', count: 3, categoryId: null, showViewAll: true } },
    ],
  )

  // DỊCH VỤ
  await buildPage('dich-vu',
    { name: 'Dịch vụ', description: 'Các dịch vụ khám, chữa bệnh của Bệnh viện Nhi Hải Dương.', seoTitle: 'Dịch vụ - Bệnh viện Nhi Hải Dương' },
    [
      { type: 'hero', config: { title: 'Dịch vụ của chúng tôi', subtitle: 'Chất lượng · Tận tâm · Chuyên nghiệp', backgroundImage: HERO.services, overlayColor: '#003366', overlayOpacity: 50, height: 'md', cta1Label: 'Đặt lịch khám', cta1Link: '/lien-he', cta2Label: '', cta2Link: '' } },
      { type: 'service_grid', config: { title: 'Dịch vụ nổi bật', columns: 3, items: SERVICES } },
      { type: 'stats', config: { title: 'Cam kết chất lượng', items: STATS } },
      { type: 'faq', config: { title: 'Câu hỏi thường gặp', items: HOME_FAQ } },
      contactSection,
    ],
  )

  // CHA MẸ CẦN BIẾT
  await buildPage('cha-me-can-biet',
    { name: 'Cha mẹ cần biết', description: 'Cẩm nang chăm sóc sức khỏe trẻ em.', seoTitle: 'Cha mẹ cần biết - Bệnh viện Nhi Hải Dương' },
    [
      { type: 'hero', config: { title: 'Cha mẹ cần biết', subtitle: 'Cẩm nang chăm sóc và đồng hành cùng con', backgroundImage: HERO.parents, overlayColor: '#003366', overlayOpacity: 45, height: 'md', cta1Label: '', cta1Link: '', cta2Label: '', cta2Link: '' } },
      { type: 'text_image', config: { title: 'Đồng hành cùng cha mẹ chăm sóc con', content: para(
        'Bệnh viện Nhi Hải Dương mong muốn trở thành người bạn đồng hành đáng tin cậy của cha mẹ trên hành trình chăm sóc và nuôi dạy con.',
        'Chuyên mục tổng hợp kiến thức thiết thực về dinh dưỡng, tiêm chủng, phòng bệnh và cách xử trí khi trẻ ốm.',
      ), image: img('1476703993599-0035a21b17a9', 900, 700), imagePosition: 'right', buttonLabel: 'Xem tin sức khỏe', buttonLink: `/tin-tuc?category=${catSlug('Y học thường thức')}` } },
      { type: 'faq', config: { title: 'Những câu hỏi cha mẹ hay gặp', items: HOME_FAQ } },
      { type: 'news', config: { title: 'Kiến thức sức khỏe cho bé', count: 6, categoryId: catByName.get('Y học thường thức') ?? null, showViewAll: true } },
    ],
  )

  // THƯ VIỆN
  await buildPage('thu-vien',
    { name: 'Thư viện', description: 'Thư viện ảnh và lời cảm ơn.', seoTitle: 'Thư viện - Bệnh viện Nhi Hải Dương' },
    [
      { type: 'hero', config: { title: 'Thư viện', subtitle: 'Hình ảnh hoạt động và những lời tri ân', backgroundImage: HERO.library, overlayColor: '#003366', overlayOpacity: 50, height: 'sm', cta1Label: '', cta1Link: '', cta2Label: '', cta2Link: '' } },
      { type: 'gallery', config: { title: 'Thư viện ảnh', columns: 3, images: GALLERY } },
      { type: 'testimonials', config: TESTIMONIALS },
    ],
  )

  // LIÊN HỆ
  await buildPage('lien-he',
    { name: 'Liên hệ', description: 'Thông tin liên hệ và đặt lịch khám.', seoTitle: 'Liên hệ - Bệnh viện Nhi Hải Dương' },
    [
      { type: 'hero', config: { title: 'Liên hệ với chúng tôi', subtitle: 'Chúng tôi luôn sẵn sàng hỗ trợ quý phụ huynh', backgroundImage: HERO.contact, overlayColor: '#003366', overlayOpacity: 50, height: 'sm', cta1Label: '', cta1Link: '', cta2Label: '', cta2Link: '' } },
      contactSection,
      { type: 'gallery', config: { title: 'Hình ảnh bệnh viện', columns: 3, images: GALLERY.slice(0, 3) } },
    ],
  )

  await prisma.page.deleteMany({ where: { slug: 'zz-contact-test' } })

  console.log('✅ Seed nội dung Bệnh viện Nhi Hải Dương thành công!')
  console.log(`   - ${DOCTORS.length} bác sĩ (mẫu), ${POSTS.length} bài viết, ${SPECIALTIES.length} chuyên khoa`)
}

main().catch((err) => { console.error(err); process.exitCode = 1 }).finally(() => prisma.$disconnect())
