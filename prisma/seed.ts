// prisma/seed.ts
// Chạy: npm run seed  (tsx prisma/seed.ts)
//
// Seed nội dung ĐẦY ĐỦ, khớp trang chính thức của BỆNH VIỆN NHI TRUNG ƯƠNG
// (benhviennhitrunguong.gov.vn) — CMS này được dựng lại để thay trang cũ, nên dữ liệu
// (tên bác sĩ, trung tâm, dịch vụ, tin tức, số liệu, liên hệ) lấy đúng của bệnh viện.
// Ảnh (hero/gallery/thumbnail/avatar) là PLACEHOLDER hoặc để trống — admin tải ảnh thật
// lên qua thư viện (lưu ở public/uploads).
//
// Idempotent:
//  - user: upsert (giữ nguyên mật khẩu).
//  - settings: các key DANH TÍNH (tên, slogan, địa chỉ, SĐT...) luôn ghi đè đúng của Nhi TW;
//    các key khác chỉ điền khi trống.
//  - specialties/categories/posts: upsert theo slug.
//  - doctors: chỉ tạo khi bảng đang rỗng (tránh trùng khi chạy lại).
//  - menu + toàn bộ trang: XÂY LẠI mỗi lần seed để luôn khớp bản chuẩn ở đây.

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

// ─── Ảnh placeholder (Unsplash) — admin thay bằng ảnh thật ───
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
  '1538108149393-fbbd81895907',
  '1504439468489-c8920d796a29',
  '1631815588090-d4bfec5b1ccb',
  '1551076805-e1869033e561',
  '1571772996211-2f02c9727629',
  '1497366216548-37526070297c',
].map((id, i) => ({ id: `img-${i + 1}`, url: img(id, 800, 800), alt: 'Hình ảnh Bệnh viện Nhi Trung ương' }))

const NEWS_THUMBS = [
  '1631217868264-e5b90bb7e133', '1579684385127-1ef15d508118', '1512678080530-7760d81faba6',
  '1505751172876-fa1923c5c528', '1550831107-1553da8c8464', '1584515933487-779824d29309',
  '1576091160399-112ba8d25d1d', '1538108149393-fbbd81895907', '1559839734-2b71ea197ec2',
  '1622253692010-333f2da6031d', '1519494026892-80bbd2d6fd0d', '1666214280557-f1b5022eb634',
  '1587351021759-3e566b6af7cc', '1571019613454-1cb2f99b2d8b', '1530026405186-ed1f139313f8',
  '1516574187841-cb9cc2ca948b', '1526256262350-7da7584cf5eb', '1580281658626-ee379f3cce93',
  '1591604021695-0c69b7c05981', '1607990281513-2c110a25bd8c',
]

// ─── Thông tin liên hệ chính thức ───────────────────────────
const CONTACT = {
  address1: 'Cơ sở 1: Số 18, ngõ 879, đường La Thành, phường Láng, TP. Hà Nội',
  address2: 'Cơ sở 2: Thôn Ngọc Than, xã Kiều Phú, TP. Hà Nội',
  hotline: '1900 866 615',
  phoneClc: '0862 33 55 66',
  phoneVaccine: '0987 669 578',
  phoneWork: '024 6273 8532',
  fax: '024 6273 8573',
  emailCskh: 'chamsockhachhang@nch.gov.vn',
  emailWork: 'bvnhitrunguong@nch.gov.vn',
  hours: 'Hành chính: 7h00 – 16h30 (Thứ 2 – Thứ 6) · Khám & Cấp cứu: 24/24',
}
const SLOGAN = 'Tận tâm - Chất lượng vì sức khỏe trẻ em Việt Nam'

// ─── Chuyên khoa / Trung tâm (đầy đủ theo bệnh viện) ────────
// name khớp CHÍNH XÁC specialty của bác sĩ ở DOCTORS. icon từ lib/icon-map. desc = mô tả ngắn.
const CENTERS: { name: string; icon: string; desc: string }[] = [
  // 8 tiêu biểu (hiện ở trang chủ)
  { name: 'Trung tâm Sơ sinh', icon: 'baby', desc: 'Hồi sức, chăm sóc và điều trị trẻ sơ sinh, trẻ sinh non nhẹ cân.' },
  { name: 'Trung tâm Tim mạch', icon: 'heart-pulse', desc: 'Chẩn đoán, can thiệp và phẫu thuật tim mạch cho trẻ em.' },
  { name: 'Trung tâm Hô hấp', icon: 'activity', desc: 'Điều trị hen, viêm phổi và các bệnh lý hô hấp ở trẻ.' },
  { name: 'Trung tâm Thần kinh', icon: 'sparkles', desc: 'Điều trị động kinh, chậm phát triển và rối loạn thần kinh.' },
  { name: 'Trung tâm Nội tiết – Chuyển hóa – Di truyền', icon: 'beaker', desc: 'Nội tiết, đái tháo đường, rối loạn chuyển hóa và bệnh di truyền.' },
  { name: 'Trung tâm Bệnh Nhiệt đới', icon: 'shield', desc: 'Điều trị các bệnh truyền nhiễm, sốt xuất huyết, tay chân miệng.' },
  { name: 'Khoa Ngoại tổng hợp', icon: 'stethoscope', desc: 'Phẫu thuật tiêu hóa, tiết niệu và dị tật bẩm sinh ở trẻ.' },
  { name: 'Khoa Thận và Lọc máu', icon: 'clipboard-list', desc: 'Điều trị bệnh thận, hội chứng thận hư và lọc máu cho trẻ.' },
  // Các trung tâm/khoa còn lại
  { name: 'Trung tâm Ung thư', icon: 'shield', desc: 'Chẩn đoán và điều trị ung thư, bệnh máu ác tính ở trẻ em.' },
  { name: 'Trung tâm Quốc tế', icon: 'users', desc: 'Khám, chữa bệnh chất lượng cao theo tiêu chuẩn quốc tế.' },
  { name: 'Khoa Gây mê – Hồi sức', icon: 'activity', desc: 'Gây mê, hồi sức phục vụ phẫu thuật và thủ thuật cho bệnh nhi.' },
  { name: 'Khoa Điều trị tích cực Nội khoa', icon: 'activity', desc: 'Hồi sức tích cực cho bệnh nhi nội khoa nặng.' },
  { name: 'Khoa Điều trị tích cực Ngoại khoa', icon: 'activity', desc: 'Hồi sức tích cực cho bệnh nhi sau phẫu thuật.' },
  { name: 'Khoa Cấp cứu và Chống độc', icon: 'heart-pulse', desc: 'Tiếp nhận cấp cứu và xử trí ngộ độc 24/24 cho trẻ em.' },
  { name: 'Khoa Gan mật', icon: 'activity', desc: 'Điều trị các bệnh lý gan, mật và ghép gan ở trẻ em.' },
  { name: 'Khoa Tiêu hóa', icon: 'activity', desc: 'Chẩn đoán, điều trị bệnh lý tiêu hóa và dinh dưỡng đường ruột.' },
  { name: 'Khoa Nội soi tiêu hóa', icon: 'search', desc: 'Nội soi chẩn đoán và can thiệp đường tiêu hóa cho trẻ.' },
  { name: 'Khoa Huyết học lâm sàng', icon: 'beaker', desc: 'Điều trị các bệnh lý về máu và cơ quan tạo máu.' },
  { name: 'Khoa Tế bào gốc', icon: 'beaker', desc: 'Ghép tế bào gốc và lưu trữ máu cuống rốn.' },
  { name: 'Khoa Chẩn đoán hình ảnh', icon: 'search', desc: 'Siêu âm, X-quang, CT, MRI phục vụ chẩn đoán.' },
  { name: 'Khoa Dự phòng và Kiểm soát nhiễm khuẩn', icon: 'shield', desc: 'Kiểm soát nhiễm khuẩn bệnh viện và tiêm chủng.' },
  { name: 'Khoa Miễn dịch – Dị ứng – Khớp', icon: 'shield', desc: 'Điều trị bệnh tự miễn, dị ứng và bệnh khớp ở trẻ.' },
  { name: 'Khoa Sọ mặt và Tạo hình', icon: 'smile', desc: 'Phẫu thuật sọ mặt, tạo hình dị tật bẩm sinh cho trẻ.' },
  { name: 'Khoa Ngoại Tiết niệu', icon: 'stethoscope', desc: 'Phẫu thuật và điều trị bệnh lý tiết niệu ở trẻ em.' },
  { name: 'Khoa Sức khỏe vị thành niên', icon: 'smile', desc: 'Chăm sóc sức khỏe thể chất và tâm lý tuổi vị thành niên.' },
  { name: 'Khoa Tâm thần', icon: 'sparkles', desc: 'Đánh giá và điều trị rối loạn tâm thần, tâm lý ở trẻ.' },
  { name: 'Khoa Phục hồi chức năng', icon: 'bone', desc: 'Phục hồi vận động, ngôn ngữ và chức năng cho trẻ.' },
  { name: 'Khoa Chỉnh hình', icon: 'bone', desc: 'Điều trị và phẫu thuật các bệnh lý cơ – xương – khớp.' },
  { name: 'Khoa Tai – Mũi – Họng', icon: 'ear', desc: 'Khám, điều trị và phẫu thuật tai mũi họng, cấy điện cực ốc tai.' },
  { name: 'Khoa Mắt', icon: 'eye', desc: 'Khám, điều trị các bệnh về mắt và tật khúc xạ ở trẻ.' },
  { name: 'Khoa Răng – Hàm – Mặt', icon: 'smile', desc: 'Điều trị răng miệng và phẫu thuật hàm mặt cho trẻ.' },
  { name: 'Khoa Da liễu', icon: 'sparkles', desc: 'Chẩn đoán và điều trị các bệnh lý da liễu ở trẻ em.' },
  { name: 'Khoa Y học Cổ truyền', icon: 'sparkles', desc: 'Kết hợp y học cổ truyền trong điều trị và phục hồi.' },
  { name: 'Khoa Dinh dưỡng', icon: 'clipboard-list', desc: 'Tư vấn, can thiệp dinh dưỡng cho trẻ bệnh và trẻ khỏe.' },
]
const SPECIALTIES = CENTERS.map((c) => c.name)

// ─── Ban lãnh đạo & chuyên gia (dữ liệu thật) ───────────────
// avatar để '' — DoctorTeam hiển thị chữ cái đầu; admin tải ảnh thật lên sau.
const DOCTORS = [
  { name: 'Trần Minh Điển', title: 'GS.TS', role: 'Giám đốc Bệnh viện', specialty: null, priority: 100 },
  { name: 'Phạm Duy Hiền', title: 'PGS.TS', role: 'Phó Giám đốc Bệnh viện', specialty: 'Khoa Ngoại tổng hợp', priority: 96 },
  { name: 'Cao Việt Tùng', title: 'TS.BS', role: 'Phó Giám đốc Bệnh viện', specialty: 'Khoa Gây mê – Hồi sức', priority: 95 },
  { name: 'Phan Hữu Phúc', title: 'TS.BS', role: 'Phó Giám đốc Bệnh viện', specialty: 'Khoa Cấp cứu và Chống độc', priority: 94 },
  { name: 'Vũ Chí Dũng', title: 'PGS.TS', role: 'Giám đốc Trung tâm Nội tiết – Chuyển hóa – Di truyền và Liệu pháp phân tử', specialty: 'Trung tâm Nội tiết – Chuyển hóa – Di truyền', priority: 88 },
  { name: 'Cao Vũ Hùng', title: 'TS.BS', role: 'Giám đốc Trung tâm Thần kinh', specialty: 'Trung tâm Thần kinh', priority: 86 },
  { name: 'Bùi Ngọc Lan', title: 'PGS.TS', role: 'Giám đốc Trung tâm Ung thư', specialty: 'Trung tâm Ung thư', priority: 85 },
  { name: 'Vũ Thị Tâm', title: 'BSCKII', role: 'Phụ trách Trung tâm Quốc tế', specialty: 'Trung tâm Quốc tế', priority: 80 },
  { name: 'Lê Thị Hồng Hanh', title: 'PGS.TS', role: 'Giám đốc Trung tâm Hô hấp', specialty: 'Trung tâm Hô hấp', priority: 84 },
  { name: 'Nguyễn Thu Hương', title: 'TS.BS', role: 'Trưởng khoa Thận và Lọc máu', specialty: 'Khoa Thận và Lọc máu', priority: 78 },
  { name: 'Lê Kiến Ngãi', title: 'TS.BS', role: 'Trưởng khoa Dự phòng và Kiểm soát nhiễm khuẩn', specialty: 'Khoa Dự phòng và Kiểm soát nhiễm khuẩn', priority: 76 },
  { name: 'Nguyễn Văn Lâm', title: 'TS.BS', role: 'Giám đốc Trung tâm Bệnh Nhiệt đới', specialty: 'Trung tâm Bệnh Nhiệt đới', priority: 83 },
  { name: 'Nguyễn Lý Thịnh Trường', title: 'PGS.TS', role: 'Giám đốc Trung tâm Tim mạch', specialty: 'Trung tâm Tim mạch', priority: 87 },
  { name: 'Tạ Anh Tuấn', title: 'PGS.TS', role: 'Trưởng khoa Điều trị tích cực Nội khoa', specialty: 'Khoa Điều trị tích cực Nội khoa', priority: 77 },
  { name: 'Nguyễn Phạm Anh Hoa', title: 'PGS.TS', role: 'Trưởng khoa Gan mật', specialty: 'Khoa Gan mật', priority: 75 },
  { name: 'Trần Phan Ninh', title: 'TS.BS', role: 'Trưởng khoa Chẩn đoán hình ảnh', specialty: 'Khoa Chẩn đoán hình ảnh', priority: 74 },
]

// ─── Chuyên mục tin tức (theo bệnh viện) ────────────────────
const CATEGORIES = [
  { name: 'Hoạt động bệnh viện', color: '#0066cc' },
  { name: 'Y học thường thức', color: '#dc2626' },
  { name: 'Bản tin thông tin thuốc', color: '#0891b2' },
  { name: 'Hợp tác quốc tế', color: '#7c3aed' },
  { name: 'Đào tạo - NCKH', color: '#16a34a' },
  { name: 'Công tác xã hội', color: '#ea580c' },
  { name: 'Thông báo', color: '#ff6600' },
]

// ─── Bài viết (tiêu đề thật, nội dung tóm tắt — admin bổ sung bài đầy đủ) ───
function para(...ps: string[]) {
  return ps.map((p) => `<p>${p}</p>`).join('')
}
const POSTS = [
  // Hoạt động bệnh viện
  { cat: 'Hoạt động bệnh viện', thumb: 0, date: '2026-07-22', title: '"Thứ Sáu Xanh" lan tỏa văn hóa đoàn kết, góp phần xây dựng môi trường làm việc xanh – nhân văn tại Bệnh viện Nhi Trung ương', excerpt: 'Phong trào "Thứ Sáu Xanh" lan tỏa tinh thần đoàn kết, xây dựng môi trường làm việc xanh và nhân văn.' },
  { cat: 'Hoạt động bệnh viện', thumb: 1, date: '2026-07-20', title: 'Bệnh viện Nhi Trung ương: 57 năm hành trình "Tận tâm – Chất lượng – Vì sức khỏe trẻ em Việt Nam"', excerpt: 'Nhìn lại 57 năm xây dựng và phát triển với sứ mệnh chăm sóc, bảo vệ sức khỏe trẻ em Việt Nam.' },
  { cat: 'Hoạt động bệnh viện', thumb: 2, date: '2026-07-18', title: 'Nhìn lại 57 năm hành trình Bệnh viện Nhi Trung ương: Những câu chuyện của các thế hệ chung một trái tim vì trẻ em Việt Nam', excerpt: 'Những câu chuyện của nhiều thế hệ thầy thuốc chung một trái tim vì trẻ em Việt Nam.' },
  { cat: 'Hoạt động bệnh viện', thumb: 3, date: '2026-07-15', title: 'Hưởng ứng Tháng hành động vì trẻ em: Bệnh viện Nhi Trung ương khám sức khỏe cho trẻ khuyết tật và có hoàn cảnh khó khăn tại phường Láng', excerpt: 'Bệnh viện tổ chức khám sức khỏe miễn phí cho trẻ khuyết tật và trẻ có hoàn cảnh khó khăn.' },
  // Y học thường thức
  { cat: 'Y học thường thức', thumb: 4, date: '2026-07-21', title: 'Mỗi ngày kéo giãn 1 milimet, từng bước thay đổi khuôn mặt trẻ mắc dị tật sọ mặt', excerpt: 'Kỹ thuật kéo giãn xương giúp từng bước thay đổi khuôn mặt trẻ mắc dị tật sọ mặt.' },
  { cat: 'Y học thường thức', thumb: 5, date: '2026-07-19', title: 'Mất kết nối giữa cha mẹ và trẻ vị thành niên: Thấu hiểu để đồng hành và gắn kết cùng con', excerpt: 'Thấu hiểu tâm lý trẻ vị thành niên để cha mẹ đồng hành và gắn kết cùng con.' },
  { cat: 'Y học thường thức', thumb: 6, date: '2026-07-17', title: 'Teo thực quản có thể chẩn đoán sớm trước và ngay sau sinh – Phát hiện kịp thời giúp tăng cơ hội phẫu thuật thành công cho trẻ', excerpt: 'Chẩn đoán sớm teo thực quản giúp tăng cơ hội phẫu thuật thành công cho trẻ.' },
  { cat: 'Y học thường thức', thumb: 7, date: '2026-07-14', title: '[Hiểu đúng – Chăm tốt] Hướng dẫn chăm sóc hậu phẫu & Lộ trình sửa ngọng cho trẻ khe hở môi – vòm miệng', excerpt: 'Hướng dẫn chăm sóc hậu phẫu và lộ trình sửa ngọng cho trẻ khe hở môi – vòm miệng.' },
  // Bản tin thông tin thuốc
  { cat: 'Bản tin thông tin thuốc', thumb: 8, date: '2026-07-16', title: 'Hiệu quả của liệu pháp miễn dịch insulin đường uống trong phòng ngừa đái tháo đường type 1 ở trẻ có nguy cơ di truyền cao: Thử nghiệm POInT', excerpt: 'Cập nhật kết quả thử nghiệm POInT về liệu pháp miễn dịch insulin đường uống.' },
  { cat: 'Bản tin thông tin thuốc', thumb: 9, date: '2026-07-13', title: 'Vai trò của men vi sinh (probiotic) trong dự phòng viêm phổi liên quan đến thở máy (VAP) ở trẻ sơ sinh', excerpt: 'Đánh giá vai trò của probiotic trong dự phòng viêm phổi liên quan đến thở máy ở trẻ sơ sinh.' },
  { cat: 'Bản tin thông tin thuốc', thumb: 10, date: '2026-07-11', title: 'Hiệu quả của budesonide–formoterol so với salbutamol trong điều trị hen phế quản mức độ nhẹ ở trẻ em', excerpt: 'So sánh hiệu quả budesonide–formoterol với salbutamol trong điều trị hen phế quản nhẹ ở trẻ.' },
  { cat: 'Bản tin thông tin thuốc', thumb: 11, date: '2026-07-09', title: 'Dược động học của morphine đường uống ở trẻ em khoẻ mạnh và ảnh hưởng của đa hình di truyền: một nghiên cứu khám phá', excerpt: 'Nghiên cứu dược động học morphine đường uống ở trẻ em và ảnh hưởng của đa hình di truyền.' },
  // Hợp tác quốc tế
  { cat: 'Hợp tác quốc tế', thumb: 12, date: '2026-07-12', title: 'Bệnh viện Nhi Trung ương chào đón chuyên gia và sinh viên Trường Đại học Teikyo (Nhật Bản) đến tham quan và thực tập lâm sàng', excerpt: 'Bệnh viện đón chuyên gia và sinh viên Đại học Teikyo (Nhật Bản) tham quan, thực tập lâm sàng.' },
  { cat: 'Hợp tác quốc tế', thumb: 13, date: '2026-07-10', title: 'Hội nhập để phát triển: Bệnh viện Nhi Trung ương trao đổi chuyên môn tại 3 bệnh viện hàng đầu Đài Loan (Trung Quốc) và ký kết MOU mở rộng đào tạo, nghiên cứu', excerpt: 'Đoàn công tác trao đổi chuyên môn và ký kết MOU với 3 bệnh viện hàng đầu Đài Loan.' },
  { cat: 'Hợp tác quốc tế', thumb: 14, date: '2026-07-08', title: 'Tăng cường hợp tác quốc tế trong phát hiện sớm dấu hiệu nặng ở bệnh nhi ung thư cùng chuyên gia chương trình PEWS của Bệnh viện Nghiên cứu trẻ em St. Jude (Hoa Kỳ)', excerpt: 'Hợp tác cùng chương trình PEWS của Bệnh viện St. Jude (Hoa Kỳ) phát hiện sớm dấu hiệu nặng ở bệnh nhi ung thư.' },
  { cat: 'Hợp tác quốc tế', thumb: 15, date: '2026-07-06', title: 'Bệnh viện Nhi Trung ương tiếp đón đoàn chuyên gia Tổ chức Trao đổi nguồn lực quốc tế (REI-Inc.) – Đẩy mạnh hợp tác về Hồi sức tích cực và Chăm sóc giảm nhẹ', excerpt: 'Đẩy mạnh hợp tác với REI-Inc. về hồi sức tích cực và chăm sóc giảm nhẹ.' },
  // Đào tạo - NCKH
  { cat: 'Đào tạo - NCKH', thumb: 16, date: '2026-07-07', title: 'Khai giảng lớp "Điều dưỡng Nhi đa khoa" khóa 22: Chuẩn hóa năng lực, nâng cao chất lượng chăm sóc trẻ em', excerpt: 'Khai giảng lớp Điều dưỡng Nhi đa khoa khóa 22 nhằm chuẩn hóa năng lực chăm sóc trẻ em.' },
  { cat: 'Đào tạo - NCKH', thumb: 17, date: '2026-07-05', title: '[Thông báo tuyển sinh] Lớp "Điều dưỡng Nhi đa khoa" khóa 23, năm học 2026', excerpt: 'Thông báo tuyển sinh lớp Điều dưỡng Nhi đa khoa khóa 23, năm học 2026.' },
  { cat: 'Đào tạo - NCKH', thumb: 18, date: '2026-07-03', title: 'Đào tạo, chuyển giao kỹ thuật và định hướng phát triển chuyên sâu cho y tế tuyến tỉnh: Bệnh viện Nhi Trung ương làm việc và hỗ trợ chuyên môn cho Bệnh viện Nhi Hải Dương', excerpt: 'Bệnh viện hỗ trợ chuyên môn, chuyển giao kỹ thuật cho Bệnh viện Nhi Hải Dương.' },
  // Công tác xã hội
  { cat: 'Công tác xã hội', thumb: 19, date: '2026-07-02', title: 'Bệnh viện Nhi Trung ương hỗ trợ chuyên môn và trao tặng trang thiết bị y tế cho Bệnh viện Đa khoa tỉnh Sơn La', excerpt: 'Bệnh viện hỗ trợ chuyên môn và trao tặng trang thiết bị y tế cho Bệnh viện Đa khoa tỉnh Sơn La.' },
  { cat: 'Công tác xã hội', thumb: 5, date: '2026-06-30', title: 'Báo Đội mang yêu thương đến với bệnh nhi tại Bệnh viện Nhi Trung ương', excerpt: 'Chương trình thiện nguyện mang yêu thương và những món quà đến với các bệnh nhi.' },
  { cat: 'Công tác xã hội', thumb: 6, date: '2026-06-01', title: 'Ngày hội của bé 1/6 – Trao yêu thương, gửi trọn nụ cười đến các bệnh nhi', excerpt: 'Ngày hội 1/6 mang niềm vui và nụ cười đến các bệnh nhi đang điều trị.' },
  { cat: 'Công tác xã hội', thumb: 7, date: '2026-05-28', title: 'Khánh thành sân chơi "Mát lành tuổi thơ" và trao tặng 30 ghế đá cho Bệnh viện Nhi Trung ương cơ sở 2', excerpt: 'Khánh thành sân chơi và trao tặng ghế đá phục vụ bệnh nhi và người nhà tại cơ sở 2.' },
  { cat: 'Công tác xã hội', thumb: 8, date: '2026-05-20', title: 'Chương trình "Ngày hội của bé 2026"', excerpt: 'Thông tin về chương trình "Ngày hội của bé 2026" dành cho các bệnh nhi.' },
  // Y học thường thức (bổ sung)
  { cat: 'Y học thường thức', thumb: 4, date: '2026-07-04', title: 'Nguy cơ đuối nước tại bể bơi công cộng và khi học bơi', excerpt: 'Cảnh báo nguy cơ đuối nước tại bể bơi công cộng, khi học bơi và cách phòng tránh cho trẻ.' },
  // Thông báo
  { cat: 'Thông báo', thumb: 9, date: '2026-06-25', title: 'Thư mời tham gia nghiên cứu: Đánh giá kết quả điều trị di chứng do thiếu oxy não', excerpt: 'Thư mời tham gia nghiên cứu đánh giá kết quả điều trị di chứng do thiếu oxy não ở trẻ.' },
  { cat: 'Thông báo', thumb: 10, date: '2026-06-15', title: 'Bệnh viện Nhi Trung ương và Sở Y tế tỉnh Sơn La ký kết biên bản ghi nhớ hợp tác phát triển hệ thống nhi khoa giai đoạn 2026 – 2031', excerpt: 'Ký kết biên bản ghi nhớ hợp tác phát triển hệ thống nhi khoa Sơn La giai đoạn 2026–2031.' },
]

// ─── Toàn văn một số bài (lấy từ trang gốc) — khớp theo chuỗi trong tiêu đề ───
const FULL_BODIES: { match: string; html: string }[] = [
  {
    match: 'đuối nước',
    html:
      '<p>Chỉ trong 2 tháng mùa hè, Bệnh viện Nhi Trung ương đã tiếp nhận khoảng 20 trường hợp trẻ đuối nước, với hậu quả từ tử vong đến di chứng thần kinh không hồi phục.</p>' +
      '<h3>Những nguyên nhân chính</h3>' +
      '<ul><li><strong>Chủ quan về kỹ năng bơi:</strong> cha mẹ tin tưởng quá mức vào khả năng bơi của trẻ, bỏ qua rủi ro va chạm, xô đẩy hoặc chấn thương đầu trong bể bơi đông.</li>' +
      '<li><strong>Lớp học bơi quá đông:</strong> giáo viên khó giám sát toàn diện khi phải hướng dẫn nhiều học viên cùng lúc.</li>' +
      '<li><strong>Phó mặc trách nhiệm:</strong> nhiều phụ huynh rời khỏi khu vực bể bơi hoặc mải dùng điện thoại vì cho rằng đã có người giám sát.</li>' +
      '<li><strong>Nhân lực cứu hộ chưa đủ năng lực:</strong> nhiều bể bơi thiếu nhân viên cứu hộ có kỹ năng cấp cứu chuyên nghiệp.</li></ul>' +
      '<h3>Cấp cứu đúng cách</h3>' +
      '<p>Tuyệt đối không dốc ngược trẻ lên vai và chạy. Thay vào đó cần thực hiện hồi sức tim phổi ngay lập tức, vì não chỉ chịu đựng thiếu oxy tối đa 4–5 phút.</p>',
  },
  {
    match: 'kéo giãn 1 milimet',
    html:
      '<p>Dính liền sớm khớp sọ trán – đỉnh một bên là dị tật bẩm sinh hiếm gặp, khiến khuôn mặt biến dạng bất đối xứng, trán bẹt và lõm vào trong. Tình trạng này có thể ảnh hưởng đến sự phát triển của hộp sọ, nền sọ, vòm sọ và gây các biến dạng thứ phát như lệch mũi, loạn thị, lác hoặc tăng áp lực nội sọ.</p>' +
      '<h3>Phương pháp điều trị hiện đại</h3>' +
      '<p>Thay vì phẫu thuật truyền thống cần can thiệp rộng, Bệnh viện Nhi Trung ương triển khai kỹ thuật kéo giãn phức hợp trán – ổ mắt. Thiết bị được kích hoạt hai lần mỗi ngày (0,5 mm mỗi lần), tổng tốc độ 1 mm/ngày. Khi đạt mục tiêu (trung bình 30 mm), quá trình dừng để xương mới ổn định trong 3 tháng trước khi tháo thiết bị.</p>' +
      '<h3>Ưu điểm nổi bật</h3>' +
      '<p>Kỹ thuật có thể áp dụng sớm từ 6 tháng tuổi, giảm khuyết xương và tái phát biến dạng, cho phép mô mềm thích nghi dần. Cơ thể tự hình thành xương mới trong quá trình kéo giãn, mang lại hiệu quả thẩm mỹ cao hơn so với đại phẫu truyền thống.</p>',
  },
  {
    match: 'Mất kết nối',
    html:
      '<p>Bài viết phân tích các nguyên nhân khiến cha mẹ và trẻ vị thành niên (10–19 tuổi) dần xa cách và đề xuất giải pháp tăng sự gắn kết.</p>' +
      '<h3>Các yếu tố dẫn đến mất kết nối</h3>' +
      '<ul><li><strong>Giao tiếp không hiệu quả:</strong> cha mẹ thường phê bình hoặc áp đặt, trong khi trẻ khó diễn đạt cảm xúc.</li>' +
      '<li><strong>Khác biệt thế hệ:</strong> người lớn ưu tiên ổn định và kỷ luật, còn trẻ coi trọng sáng tạo và tự do.</li>' +
      '<li><strong>Thiếu thời gian chất lượng:</strong> công việc, công nghệ và lịch trình hạn chế thời gian cha mẹ – con.</li>' +
      '<li><strong>Tác động của công nghệ:</strong> mạng xã hội gây xung đột về thời lượng sử dụng và quyền riêng tư.</li></ul>' +
      '<h3>Giải pháp</h3>' +
      '<p>Cha mẹ nên hiểu tính cách của bản thân và con, xây dựng không gian an toàn, tôn trọng trong gia đình và quản lý cảm xúc chung để tăng sự kết nối.</p>',
  },
  {
    match: 'Teo thực quản',
    html:
      '<p>Teo thực quản là một dị tật bẩm sinh của đường tiêu hóa. Theo thống kê, cứ khoảng 3.000 trẻ sinh ra sống thì có 1 trẻ mắc teo thực quản.</p>' +
      '<h3>Dấu hiệu cảnh báo</h3>' +
      '<p>Trẻ có thể sặc khi bú, trào dịch nước bọt, tím tái. Khoảng 30% bệnh nhi mắc kèm các dị tật bẩm sinh khác liên quan đến tim, cột sống, hệ tiết niệu hoặc chi thể.</p>' +
      '<h3>Chẩn đoán và điều trị</h3>' +
      '<p>Bệnh hoàn toàn có thể được chẩn đoán sớm từ thời kỳ bào thai và chẩn đoán chính xác ngay sau sinh. Bệnh nhi cần phẫu thuật sớm để tái lập lưu thông tiêu hóa và cắt đường rò sang đường thở.</p>' +
      '<p>Mỗi năm Bệnh viện Nhi Trung ương phẫu thuật khoảng 50–60 bệnh nhi teo thực quản, trong đó 20–30 ca phẫu thuật nội soi với tỷ lệ thành công tương đương các trung tâm y khoa lớn trên thế giới.</p>',
  },
  {
    match: 'Tận tâm – Chất lượng – Vì sức khỏe',
    html:
      '<h3>Lịch sử hình thành</h3>' +
      '<p>Bệnh viện Nhi Trung ương được thành lập ngày 14/7/1969 với tên Viện Bảo vệ sức khỏe trẻ em, trên nền tảng Khoa Nhi của Bệnh viện Bạch Mai. Năm 1981, công trình “Bệnh viện Nhi Việt Nam – Thụy Điển” được khánh thành tại số 18, ngõ 879 đường La Thành, Hà Nội. Năm 2016 xây dựng tòa nhà 15 tầng hiện đại; ngày 1/6/2026, cơ sở 2 tại xã Kiều Phú chính thức hoạt động.</p>' +
      '<h3>Những thành tựu nổi bật</h3>' +
      '<ul><li>Khám chữa bệnh: xử lý thành công nhiều ca bệnh phức tạp bằng công nghệ tiên tiến.</li>' +
      '<li>Chỉ đạo tuyến: hỗ trợ chuyên môn cho 27 bệnh viện vệ tinh.</li>' +
      '<li>Đào tạo: cơ sở thực hành chính cho 11 trường đại học với hàng trăm khóa mỗi năm.</li>' +
      '<li>Nghiên cứu khoa học: trên 200 bài báo khoa học mỗi năm.</li>' +
      '<li>Hợp tác quốc tế: mạng lưới với 25 quốc gia trên 5 châu lục.</li></ul>' +
      '<p>Bệnh viện cam kết làm chủ kỹ thuật cao, nâng cao chất lượng điều trị bệnh hiếm, bệnh phức tạp và xây dựng đội ngũ nhân lực chất lượng cao, hướng tới trở thành trung tâm nhi khoa chuyên sâu hàng đầu khu vực.</p>',
  },
  {
    match: 'budesonide',
    html:
      '<p>Một thử nghiệm lâm sàng ngẫu nhiên cho thấy budesonide–formoterol giúp giảm 45% tần suất cơn hen kịch phát so với salbutamol ở trẻ 5–15 tuổi mắc hen phế quản mức độ nhẹ.</p>' +
      '<h3>Thiết kế nghiên cứu</h3>' +
      '<p>Nghiên cứu tiến hành tại 15 trung tâm ở New Zealand trong 52 tuần, gồm 360 trẻ chia hai nhóm: budesonide–formoterol (179 trẻ) và salbutamol (181 trẻ).</p>' +
      '<h3>Kết quả chính</h3>' +
      '<p>Tần suất cơn hen cấp thấp hơn đáng kể ở nhóm budesonide–formoterol: 0,23 so với 0,41 cơn/trẻ/năm (RR = 0,55). Hiệu quả cao hơn ở nhóm trẻ 12–15 tuổi, bé nam và FeNO ≥ 44 ppb. Không có khác biệt về biến cố bất lợi giữa hai nhóm.</p>',
  },
  {
    match: 'Teikyo',
    html:
      '<p>Bệnh viện Nhi Trung ương tiếp đón đoàn gồm 3 giảng viên và 8 sinh viên y khoa Trường Đại học Teikyo (Nhật Bản) trong tuần 13–17/7/2026, trong khuôn khổ chương trình hợp tác đào tạo nhân lực y khoa giữa hai bên.</p>' +
      '<p>Đoàn do GS.TS. Yoshino Yusuke – Giám đốc Viện Quốc tế Châu Á về Kiểm soát bệnh truyền nhiễm dẫn đầu. Trong một tuần, sinh viên tham quan và thực tập tại nhiều khoa, trung tâm chuyên sâu như Sơ sinh, Tim mạch, Hô hấp, Bệnh Nhiệt đới… và tiếp cận các ca bệnh điển hình dưới sự hướng dẫn của chuyên gia.</p>' +
      '<p>Hai bên đã ký Biên bản ghi nhớ (MOU) từ năm 2018. GS.TS. Trần Minh Điển – Giám đốc bệnh viện bày tỏ mong muốn tiếp tục mở rộng các chương trình đào tạo và nghiên cứu chuyên sâu.</p>',
  },
  {
    match: 'Ngày hội của bé 1/6',
    html:
      '<p>Nhân dịp Quốc tế Thiếu nhi 1/6, Bệnh viện Nhi Trung ương tổ chức chương trình “Ngày hội của bé” mang lại niềm vui cho các bệnh nhi đang điều trị.</p>' +
      '<h3>Các hoạt động chính</h3>' +
      '<p>Sự kiện diễn ra chiều 28/5 tại Hội trường J với nhiều tiết mục ca múa nhạc, xiếc, ảo thuật, giao lưu nghệ thuật trong không gian trang trí rực rỡ.</p>' +
      '<h3>Hỗ trợ thiết thực</h3>' +
      '<p>Bệnh viện cung cấp “phiếu mua hàng 0 đồng” cho bệnh nhi và gia đình; có 24 gian hàng từ các nhà hảo tâm cung cấp sách, đồ chơi, bánh kẹo, sữa và các dịch vụ cắt tóc, vẽ tranh. Tổng giá trị hỗ trợ viện phí, suất ăn và dịch vụ lên đến khoảng 2 tỷ đồng.</p>',
  },
  {
    match: 'khóa 22',
    html:
      '<p>Ngày 17/7/2026, Bệnh viện Nhi Trung ương khai giảng lớp “Điều dưỡng Nhi đa khoa” khóa 22 với 23 học viên đến từ nhiều trường như Đại học Y Hà Nội, Đại học Thăng Long, Cao đẳng Y tế Hà Nội.</p>' +
      '<p>Khóa học kéo dài 6 tháng (7/2026 – 1/2027) với 1.040 tiết, kết hợp lý thuyết và thực hành: kỹ năng giao tiếp, kiểm soát nhiễm khuẩn, kỹ thuật điều dưỡng nhi khoa, cấp cứu nhi khoa và thực hành lâm sàng tại 8 khoa/trung tâm.</p>' +
      '<p>Sau khi hoàn thành, học viên nhận Giấy xác nhận thời gian thực hành 6 tháng và Chứng chỉ đào tạo liên tục Điều dưỡng Nhi đa khoa.</p>',
  },
  {
    match: 'Nhìn lại 57 năm',
    html:
      '<p>Nhân kỷ niệm 57 năm thành lập (1969–2026), bài viết kể lại hành trình của bệnh viện qua câu chuyện của nhiều thế hệ thầy thuốc.</p>' +
      '<p><strong>PGS.TS. Tạ Anh Tuấn</strong> (Khoa Điều trị tích cực Nội khoa) nhớ về những ngày đầu chỉ hơn 10 giường bệnh, máy thở hạn chế, các bác sĩ phải luân phiên bóp bóng duy trì hô hấp cho bệnh nhi.</p>' +
      '<p><strong>TS.BS. Nguyễn Thị Hương Giang</strong> (Khoa Phục hồi chức năng) chia sẻ ý nghĩa sâu sắc khi giúp trẻ khuyết tật. <strong>ĐDCKI. Vũ Thị Mai Hương</strong> (Trung tâm Sơ sinh) gắn bó từ 1994, với ký ức hành trình 97 ngày chăm sóc một bé gái sinh non.</p>' +
      '<p>Sức mạnh của bệnh viện đến từ hơn 2.200 viên chức, người lao động với sự đoàn kết, tri thức và khát vọng vì sức khỏe trẻ em Việt Nam.</p>',
  },
  {
    match: 'Sở Y tế tỉnh Sơn La ký kết',
    html:
      '<p>Bệnh viện Nhi Trung ương ký kết biên bản ghi nhớ với Sở Y tế tỉnh Sơn La phát triển hệ thống nhi khoa giai đoạn 2026–2031, hợp tác toàn diện về chăm sóc sức khỏe trẻ em.</p>' +
      '<h3>Hoạt động trong chuyến công tác 17–18/6/2026</h3>' +
      '<ul><li>Khám bệnh cộng đồng cho 300 trẻ tại xã Yên Châu, phát hiện 135 ca bệnh (chủ yếu suy dinh dưỡng, sâu răng, viêm đường hô hấp).</li>' +
      '<li>Tư vấn tổ chức hệ thống nhi khoa và phát triển kỹ thuật chuyên sâu.</li>' +
      '<li>Trao tặng trang thiết bị y tế cho cơ sở y tế địa phương.</li>' +
      '<li>Đào tạo cán bộ về hồi sức, tiêu hóa, huyết học nhi khoa.</li></ul>' +
      '<p>Mục tiêu hợp tác hướng tới xây dựng năng lực bền vững cho toàn hệ thống y tế địa phương.</p>',
  },
  {
    match: 'Đài Loan',
    html:
      '<p>Từ ngày 8–13/6/2026, đoàn công tác do GS.TS. Trần Minh Điển dẫn đầu thăm và làm việc tại các bệnh viện nhi hàng đầu Đài Loan.</p>' +
      '<p>Đoàn gồm lãnh đạo và đại diện nhiều trung tâm chuyên khoa (Tim mạch, Hô hấp, Ung thư, Miễn dịch – Dị ứng – Khớp), tham quan ba bệnh viện nhi tiêu biểu: MacKay, Đại học Quốc gia Đài Loan và Chang Gung.</p>' +
      '<p>Điểm nổi bật là ký kết Biên bản ghi nhớ (MOU) với Bệnh viện Chang Gung ngày 11/6, mở ra cơ hội đào tạo và nghiên cứu khoa học nhi khoa, tiếp cận mô hình quản lý tiên tiến và kỹ thuật hiện đại.</p>',
  },
  {
    match: 'Thứ Sáu Xanh',
    html:
      '<p>Nhân kỷ niệm 97 năm Ngày thành lập Công đoàn Việt Nam (28/7/1929–28/7/2026), Công đoàn Bệnh viện Nhi Trung ương tổ chức chuỗi hoạt động “Thứ Sáu Xanh” tại Cơ sở 2, xây dựng môi trường làm việc xanh và gắn kết cán bộ, viên chức.</p>' +
      '<ul><li><strong>“Đổi pin cũ lấy sen đá”:</strong> phối hợp Ngân hàng UOB thu gom pin đã qua sử dụng, nâng cao ý thức bảo vệ môi trường.</li>' +
      '<li><strong>“Trà chiều – Chạm vị”:</strong> không gian để nhân viên thư giãn, chia sẻ và gắn kết giữa các khoa phòng.</li>' +
      '<li><strong>Vệ sinh khuôn viên:</strong> chỉnh trang cảnh quan, xây dựng môi trường văn minh, thân thiện.</li></ul>' +
      '<p>Theo TS.BS. Cao Việt Tùng – Phó Giám đốc, màu xanh là biểu tượng của chất lượng chuyên môn, sự an toàn của người bệnh và tinh thần đoàn kết.</p>',
  },
  {
    match: 'insulin',
    html:
      '<h3>Đặt vấn đề</h3><p>Đái tháo đường type 1 (T1D) là bệnh tự miễn với tỷ lệ mắc mới gia tăng toàn cầu. Nghiên cứu POInT đánh giá hiệu quả và độ an toàn của liệu pháp miễn dịch insulin đường uống trong ngăn ngừa hình thành tự kháng thể đảo tụy.</p>' +
      '<h3>Phương pháp</h3><p>Thử nghiệm đa trung tâm, mù đôi, ngẫu nhiên tại 7 trung tâm ở Đức, Ba Lan, Thụy Điển, Bỉ và Anh; trên trẻ 4–7 tháng tuổi nguy cơ cao (HLA DR4-DQ8, điểm nguy cơ đa gen cao).</p>' +
      '<h3>Kết quả</h3><p>Từ 7/2017–2/2021, 1.050 trẻ được phân ngẫu nhiên (insulin 528, chứng 522). Tỷ lệ xuất hiện ≥2 tự kháng thể là 10% (insulin) so với 9% (chứng) — không khác biệt. Ở nhóm đã có ≥2 tự kháng thể, tỷ lệ không mắc T1D sau 3 năm cao hơn ở nhóm insulin (63,2% so với 35,5%; p=0,048).</p>' +
      '<h3>Kết luận</h3><p>Insulin đường uống liều cao không ngăn ngừa xuất hiện tự kháng thể, nhưng có thể làm chậm tiến triển T1D ở trẻ đã khởi phát tự miễn, nhất là nhóm có genotype nhạy cảm. (Nguồn: The Lancet 2025.)</p>',
  },
  {
    match: 'probiotic',
    html:
      '<h3>Bối cảnh</h3><p>Viêm phổi liên quan thở máy (VAP) là nhiễm khuẩn bệnh viện phổ biến, nghiêm trọng tại khoa hồi sức sơ sinh (NICU), làm tăng gánh nặng bệnh tật và tử vong. Một số nghiên cứu cho thấy men vi sinh (probiotic) có thể giảm viêm ruột hoại tử và nhiễm khuẩn huyết khởi phát muộn ở trẻ sinh non.</p>' +
      '<h3>Phương pháp</h3><p>Nghiên cứu RCT tại NICU, Đại học Tanta (Ai Cập), 5/2023–5/2024, 80 trẻ chia hai nhóm: chứng (40) và probiotic (40, bổ sung Bifidobacterium animalis subsp. lactis BB-12, 1×10⁹ CFU, 2 lần/ngày qua ống thông dạ dày).</p>' +
      '<h3>Kết quả & Kết luận</h3><p>Tỷ lệ VAP giảm đáng kể ở nhóm probiotic (p=0,017; OR=0,28), giảm 72% nguy cơ mắc VAP, cải thiện dung nạp ăn, rút ngắn thời gian thở máy và nằm viện. Men vi sinh là liệu pháp phòng ngừa VAP hiệu quả, an toàn, chi phí thấp; cần thêm nghiên cứu cỡ mẫu lớn.</p>',
  },
  {
    match: 'morphine',
    html:
      '<p>Nghiên cứu khám phá đặc điểm dược động học và yếu tố di truyền ảnh hưởng đến hiệu quả morphine đường uống ở trẻ em khỏe mạnh.</p>' +
      '<h3>Phương pháp</h3><p>13 trẻ (5–17 tuổi) không có tiền sử bệnh lý nhận một liều đơn morphine uống (0,5 mg/kg, tối đa 20 mg) trước thủ thuật; lấy mẫu máu phân tích dược động học và kiểu gen.</p>' +
      '<h3>Kết quả</h3><p>Morphine có thời gian bán thải ~75 phút; chất chuyển hóa có hoạt tính M6G kéo dài hơn 170 phút; mức đau giảm từ 6 xuống 2 điểm sau 90 phút. Biến thể rs563649 trên gen OPRM1 liên quan đến giảm đáp ứng giảm đau với opioid.</p>' +
      '<p>Nghiên cứu nhấn mạnh vai trò của chất chuyển hóa có hoạt tính và yếu tố di truyền trong tối ưu liều morphine cho trẻ.</p>',
  },
  {
    match: 'PEWS',
    html:
      '<p>Ngày 9/6/2026, Bệnh viện Nhi Trung ương tiếp đón đoàn chuyên gia Chương trình PEWS (Hệ thống cảnh báo sớm nhi khoa) của Bệnh viện Nghiên cứu trẻ em St. Jude (Hoa Kỳ), tăng cường hợp tác trong phát hiện sớm dấu hiệu nặng ở bệnh nhi ung thư.</p>' +
      '<p>Đoàn làm việc với Ban Giám đốc và nhân viên y tế về triển khai Hệ thống cảnh báo sớm Nhi khoa, đào tạo hồi sức cấp cứu nhi khoa, hướng dẫn chấm điểm PEWS và giải đáp các trường hợp khó đánh giá; tham quan Trung tâm Ung thư, các khoa điều trị tích cực và Khoa Huyết học lâm sàng.</p>' +
      '<p>Hoạt động hướng tới nâng cao chất lượng điều trị, mục tiêu nâng tỷ lệ sống thêm của trẻ mắc ung thư lên 60% vào năm 2030 tại Việt Nam.</p>',
  },
  {
    match: 'REI-Inc',
    html:
      '<p>Sáng 29/4/2026, Bệnh viện Nhi Trung ương tiếp đón đoàn chuyên gia Tổ chức Trao đổi nguồn lực quốc tế (REI-Inc.), gồm ThS.BS. Mervin Loi V-Ter (Trường Y khoa Duke-NUS), BS. Kok Jun Yi (chuyên gia chăm sóc giảm nhẹ) cùng đại diện REI-Inc. tại Việt Nam.</p>' +
      '<p>Hai bên xác định hồi sức tích cực và chăm sóc giảm nhẹ là trọng tâm hợp tác. TS.BS. Phan Hữu Phúc – Phó Giám đốc nhấn mạnh đây là hai nội dung ưu tiên đẩy mạnh thời gian tới.</p>' +
      '<p>Hai bên thống nhất thúc đẩy hợp tác qua đào tạo chuyên sâu, hội thảo chuyên đề, dự án nghiên cứu chung và ký kết MOU với các bệnh viện liên quan ở Singapore.</p>',
  },
  {
    match: 'khóa 23',
    html:
      '<p>Bệnh viện Nhi Trung ương thông báo tuyển sinh lớp “Điều dưỡng Nhi đa khoa” khóa 23, năm học 2026.</p>' +
      '<ul><li><strong>Thời gian học:</strong> tập trung 06 tháng liên tục.</li>' +
      '<li><strong>Đối tượng:</strong> điều dưỡng đa khoa trình độ từ Cao đẳng trở lên.</li>' +
      '<li><strong>Hình thức:</strong> xét hồ sơ và phỏng vấn.</li>' +
      '<li><strong>Nhận hồ sơ:</strong> đến khi đủ hồ sơ mở lớp.</li></ul>' +
      '<p>Nơi nhận hồ sơ: Phòng Quản lý đào tạo – Viện Đào tạo và Nghiên cứu Sức khỏe Trẻ em – Bệnh viện Nhi Trung ương (số 18 ngõ 879 đường La Thành, phường Láng, TP. Hà Nội). Email: quanlydaotao@nch.gov.vn · ĐT: 024 6273 8883.</p>',
  },
  {
    match: 'Nhi Hải Dương',
    html:
      '<p>Ngày 18/7/2026, Bệnh viện Nhi Trung ương khảo sát và hỗ trợ chuyên môn tại Bệnh viện Nhi Hải Dương, do TTND.GS.TS. Trần Minh Điển dẫn đầu, nhằm nâng cao năng lực điều trị tuyến tỉnh và xây dựng mạng lưới Nhi khoa chất lượng cao.</p>' +
      '<p>Đoàn chuyên gia khảo sát các khoa lâm sàng (sơ sinh, hồi sức cấp cứu, gây mê, ngoại khoa, tai mũi họng, tiêu hóa) và cận lâm sàng (chẩn đoán hình ảnh, xét nghiệm, vi sinh). Hai bên ưu tiên hợp tác chuyển giao kỹ thuật ngoại khoa, gồm phẫu thuật nội soi điều trị tồn tại ống phúc tinh mạc.</p>' +
      '<p>Đoàn cũng khám sức khỏe tình nguyện cho 50 trẻ có hoàn cảnh khó khăn, ghi nhận nhiều ca suy dinh dưỡng, chậm phát triển và bệnh lý bẩm sinh cần theo dõi.</p>',
  },
  {
    match: 'Báo Đội',
    html:
      '<p>Chiều 8/7/2026, Bệnh viện Nhi Trung ương đón đoàn công tác Báo Thiếu niên Tiền phong và Nhi đồng trong chương trình “Báo Đội cùng tuổi thơ vượt khó khăn thử thách”.</p>' +
      '<p>Nhà báo Nguyễn Phan Khuê – Tổng Biên tập chia sẻ các hoạt động thiện nguyện nhằm lan tỏa tinh thần nhân ái và tiếp thêm động lực cho trẻ em khó khăn. Đại diện bệnh viện cảm ơn sự quan tâm, cho biết tiếp nhận nhiều ca nặng từ khắp cả nước.</p>' +
      '<p>Đoàn trao tặng sữa, ấn phẩm báo chí và hỗ trợ 5 triệu đồng cho một bệnh nhi có hoàn cảnh đặc biệt khó khăn.</p>',
  },
  {
    match: 'Khánh thành sân chơi',
    html:
      '<p>Sáng 21/5/2026, trước thềm Ngày Quốc tế Thiếu nhi 1/6, Bệnh viện Nhi Trung ương phối hợp Công ty TNHH Đại Bắc khánh thành sân chơi “Mát lành tuổi thơ” và trao tặng 30 ghế đá cho cơ sở 2.</p>' +
      '<p>Sân chơi được bố trí tại khu khám bệnh của Trung tâm Quốc tế, mang đến không gian vận động an toàn cho trẻ trong thời gian chờ khám, giúp phụ huynh theo dõi con dễ dàng hơn.</p>' +
      '<p>TS. Hoàng Minh Phương – Phó Giám đốc nhấn mạnh các không gian thư giãn có ý nghĩa thiết thực trong hỗ trợ tâm lý, nâng cao chất lượng chăm sóc toàn diện. Đến nay bệnh viện đã xây dựng 16 sân chơi và 1 “Lớp học Hy vọng” cho bệnh nhi.</p>',
  },
  {
    match: 'Ngày hội của bé 2026',
    html:
      '<p>Bệnh viện Nhi Trung ương tổ chức chương trình đặc biệt cho bệnh nhi đang điều trị nhân dịp Tết Thiếu nhi 1/6.</p>' +
      '<h3>Chương trình nghệ thuật</h3><p>14:30–16:30, thứ Năm 28/5/2026, tại Hội trường J.</p>' +
      '<h3>Chương trình hội chợ</h3><p>07:30–10:00, thứ Bảy 30/5/2026, tại khuôn viên căng tin.</p>' +
      '<p>Chương trình mang đến “một không gian ngập tràn tiếng cười” nhằm xoa dịu khó khăn và tạo khoảnh khắc ấm áp cho các em nhỏ. Bệnh viện kính mời phụ huynh và trẻ em tham dự.</p>',
  },
]
function bodyFor(title: string): string | null {
  return FULL_BODIES.find((b) => title.includes(b.match))?.html ?? null
}

// ─── Section builders ───────────────────────────────────────
type Sec = { type: string; config: Record<string, unknown> }
const svc = (icon: string, label: string, link: string, description?: string) => ({
  id: `svc-${slugifyVi(label).slice(0, 28)}`,
  icon,
  label,
  link,
  color: '#0066cc',
  ...(description ? { description } : {}),
})
const stat = (number: string, label: string, icon: string) => ({ id: `stat-${slugifyVi(label).slice(0, 24)}`, number, label, icon, color: '#ffffff' })
const faqItem = (question: string, answer: string) => ({ id: `faq-${slugifyVi(question).slice(0, 24)}`, question, answer })

async function main() {
  // 1) Tài khoản admin
  await prisma.user.upsert({
    where: { email: 'admin@benhvien.vn' },
    update: {},
    create: {
      email: 'admin@benhvien.vn',
      password: await bcrypt.hash('Admin@123', 10),
      name: 'Quản trị viên',
      role: 'ADMIN',
      status: 'ACTIVE',
      permissions: DEFAULT_PERMISSIONS,
    },
  })

  // 2) Cài đặt — DANH TÍNH luôn ghi đè đúng Nhi TW, còn lại chỉ điền khi trống
  const identity: Record<string, string> = {
    site_name: 'Bệnh viện Nhi Trung ương',
    site_slogan: SLOGAN,
    site_description:
      'Bệnh viện Nhi Trung ương - bệnh viện chuyên khoa nhi tuyến cuối, đầu ngành cả nước về khám, chữa bệnh, đào tạo và nghiên cứu khoa học vì sức khỏe trẻ em Việt Nam.',
    contact_address: `${CONTACT.address1} — ${CONTACT.address2}`,
    contact_phone: CONTACT.hotline,
    contact_email: CONTACT.emailWork,
    footer_text: '© 2026 Bệnh viện Nhi Trung ương. Tất cả quyền được bảo lưu.',
    seo_meta_title: 'Bệnh viện Nhi Trung ương',
    seo_meta_description:
      'Bệnh viện Nhi Trung ương - khám, chữa bệnh và chăm sóc sức khỏe trẻ em. Đặt lịch khám, tư vấn cùng đội ngũ chuyên gia nhi khoa hàng đầu. Hotline 1900 866 615.',
  }
  const other: Record<string, string> = {
    primary_color: '#0066cc',
    secondary_color: '#ff6600',
    font_family: 'Be Vietnam Pro',
    border_radius: 'rounded',
    footer_show_social: 'true',
    footer_show_quicklinks: 'true',
    footer_show_contact: 'true',
    seo_sitemap_url: '/sitemap.xml',
    social_links: JSON.stringify([
      { id: 'facebook', url: 'https://facebook.com/', visible: true },
      { id: 'youtube', url: 'https://youtube.com/', visible: true },
      { id: 'zalo', url: 'https://zalo.me/', visible: true },
      { id: 'tiktok', url: 'https://tiktok.com/', visible: true },
    ]),
  }
  const existing = Object.fromEntries((await prisma.setting.findMany()).map((s) => [s.key, s.value]))
  const isEmpty = (v: string | undefined) => v === undefined || v.trim() === '' || v.trim() === '[]' || v.trim() === '{}'
  for (const [key, value] of Object.entries(identity)) {
    await prisma.setting.upsert({ where: { key }, update: { value }, create: { key, value } })
  }
  for (const [key, value] of Object.entries(other)) {
    if (existing[key] === undefined) await prisma.setting.create({ data: { key, value } })
    else if (isEmpty(existing[key])) await prisma.setting.update({ where: { key }, data: { value } })
  }

  // 3) Chuyên khoa / Trung tâm
  const specByName = new Map<string, string>()
  const keepSlugs = new Set<string>()
  for (const name of SPECIALTIES) {
    const slug = slugifyVi(name)
    keepSlugs.add(slug)
    const s = await prisma.specialty.upsert({ where: { slug }, update: { name }, create: { name, slug } })
    specByName.set(name, s.id)
  }
  const orphanSpecs = await prisma.specialty.findMany({
    where: { slug: { notIn: [...keepSlugs] }, doctors: { none: {} } },
    select: { id: true },
  })
  if (orphanSpecs.length) await prisma.specialty.deleteMany({ where: { id: { in: orphanSpecs.map((s) => s.id) } } })

  // 4) Chuyên mục bài viết
  const catByName = new Map<string, string>()
  for (const c of CATEGORIES) {
    const slug = slugifyVi(c.name)
    const cat = await prisma.category.upsert({ where: { slug }, update: { color: c.color }, create: { name: c.name, slug, color: c.color } })
    catByName.set(c.name, cat.id)
  }

  // 5) Bác sĩ — dựng lại theo danh sách chuẩn (thay dữ liệu demo cũ)
  await prisma.doctor.deleteMany({})
  for (const d of DOCTORS) {
    await prisma.doctor.create({
      data: {
        name: d.name,
        title: d.title,
        avatar: '',
        specialtyId: d.specialty ? specByName.get(d.specialty) ?? null : null,
        yearsExperience: 0,
        shortBio: d.role,
        fullBio: para(`${d.title} ${d.name} — ${d.role} tại Bệnh viện Nhi Trung ương.`),
        education: [],
        workExperience: [d.role],
        scheduleDays: [],
        scheduleTime: '',
        featured: true,
        active: true,
        priority: d.priority,
      },
    })
  }

  // 6) Bài viết — dựng lại theo danh sách chuẩn (thay dữ liệu demo cũ)
  await prisma.post.deleteMany({})
  for (const p of POSTS) {
    const slug = slugifyVi(p.title).slice(0, 80)
    await prisma.post.create({
      data: {
        title: p.title,
        slug,
        excerpt: p.excerpt,
        content:
          bodyFor(p.title) ??
          para(
            p.excerpt,
            'Nội dung chi tiết bài viết sẽ được cập nhật. Vui lòng theo dõi website Bệnh viện Nhi Trung ương để biết thêm thông tin.',
          ),
        thumbnail: img(NEWS_THUMBS[p.thumb % NEWS_THUMBS.length], 800, 500),
        status: 'PUBLISHED',
        categoryId: catByName.get(p.cat) ?? null,
        publishedAt: new Date(p.date),
      },
    })
  }

  // 7) Menu — xây lại HEADER / FOOTER / MOBILE (menu con 2 cấp, mọi đích đều CÓ THẬT)
  const catSlug = (name: string) => slugifyVi(name)
  type MItem = { label: string; type?: 'INTERNAL' | 'GROUP' | 'EXTERNAL'; target?: string; children?: MItem[] }
  const headerItems: MItem[] = [
    { label: 'Trang chủ', target: 'trang-chu' },
    {
      label: 'Giới thiệu',
      target: 'gioi-thieu',
      children: [
        { label: 'Về bệnh viện', target: 'gioi-thieu' },
        { label: 'Ban lãnh đạo', target: 'gioi-thieu-ban-lanh-dao' },
        { label: 'Cơ cấu tổ chức', target: 'gioi-thieu-co-cau' },
        { label: 'Đội ngũ chuyên gia', target: 'chuyen-khoa' },
      ],
    },
    {
      label: 'Tin tức - Sự kiện',
      target: 'tin-tuc',
      children: [
        { label: 'Tất cả tin tức', target: 'tin-tuc' },
        { label: 'Hoạt động bệnh viện', target: `tin-tuc?category=${catSlug('Hoạt động bệnh viện')}` },
        { label: 'Y học thường thức', target: `tin-tuc?category=${catSlug('Y học thường thức')}` },
        { label: 'Bản tin thông tin thuốc', target: `tin-tuc?category=${catSlug('Bản tin thông tin thuốc')}` },
        { label: 'Hợp tác quốc tế', target: `tin-tuc?category=${catSlug('Hợp tác quốc tế')}` },
        { label: 'Công tác xã hội', target: `tin-tuc?category=${catSlug('Công tác xã hội')}` },
      ],
    },
    { label: 'Chuyên khoa', target: 'chuyen-khoa' },
    { label: 'Dịch vụ', target: 'dich-vu' },
    {
      label: 'Cha mẹ cần biết',
      target: 'cha-me-can-biet',
      children: [
        { label: 'Cẩm nang sức khỏe', target: `tin-tuc?category=${catSlug('Y học thường thức')}` },
        { label: 'Câu hỏi thường gặp', target: 'cha-me-can-biet' },
        { label: 'Quy trình khám bệnh', target: 'lien-he' },
      ],
    },
    { label: 'Đào tạo - NCKH', target: `tin-tuc?category=${catSlug('Đào tạo - NCKH')}` },
    { label: 'Thư viện', target: 'thu-vien' },
    { label: 'Liên hệ', target: 'lien-he' },
  ]
  const footerItems: MItem[] = [
    { label: 'Giới thiệu', target: 'gioi-thieu' },
    { label: 'Chuyên khoa', target: 'chuyen-khoa' },
    { label: 'Dịch vụ', target: 'dich-vu' },
    { label: 'Tin tức - Sự kiện', target: 'tin-tuc' },
    { label: 'Liên hệ', target: 'lien-he' },
  ]
  async function createMenuItems(menuId: string, items: MItem[], parentId: string | null = null) {
    for (let i = 0; i < items.length; i++) {
      const it = items[i]
      const created = await prisma.menuItem.create({
        data: { menuId, label: it.label, linkType: it.type ?? 'INTERNAL', target: it.target ?? null, order: i, visible: true, parentId },
      })
      if (it.children?.length) await createMenuItems(menuId, it.children, created.id)
    }
  }
  for (const position of ['HEADER', 'FOOTER', 'MOBILE'] as const) {
    const menu = await prisma.menu.upsert({ where: { position }, update: {}, create: { position } })
    await prisma.menuItem.deleteMany({ where: { menuId: menu.id } })
    await createMenuItems(menu.id, position === 'FOOTER' ? footerItems : headerItems)
  }

  // 8) Các trang — xây lại mỗi lần seed
  const featured = await prisma.doctor.findMany({ where: { featured: true, active: true }, orderBy: { priority: 'desc' }, select: { id: true } })
  const featuredIds = featured.map((d) => d.id)
  const allActive = await prisma.doctor.findMany({ where: { active: true }, orderBy: { priority: 'desc' }, select: { id: true } })
  const allActiveIds = allActive.map((d) => d.id)

  async function buildPage(
    slug: string,
    meta: { name: string; description?: string; seoTitle?: string; seoDesc?: string },
    sections: Sec[],
  ) {
    const page = await prisma.page.upsert({
      where: { slug },
      update: { name: meta.name, status: 'PUBLISHED', description: meta.description, seoTitle: meta.seoTitle, seoDesc: meta.seoDesc },
      create: { slug, name: meta.name, status: 'PUBLISHED', description: meta.description, seoTitle: meta.seoTitle, seoDesc: meta.seoDesc },
    })
    await prisma.section.deleteMany({ where: { pageId: page.id } })
    for (let i = 0; i < sections.length; i++) {
      await prisma.section.create({ data: { pageId: page.id, type: sections[i].type, order: i, visible: true, config: sections[i].config as any } })
    }
  }

  const contactSection: Sec = {
    type: 'contact',
    config: {
      title: 'Thông tin liên hệ',
      address: `${CONTACT.address1}\n${CONTACT.address2}`,
      phone: `Tổng đài ${CONTACT.hotline} · Khám CLC ${CONTACT.phoneClc} · Tiêm chủng ${CONTACT.phoneVaccine}`,
      email: `${CONTACT.emailWork} · CSKH: ${CONTACT.emailCskh}`,
      workingHours: CONTACT.hours,
      googleMapsEmbed: '',
      showForm: true,
    },
  }

  const SERVICES_9 = [
    svc('heart-pulse', 'Phẫu thuật, can thiệp tim mạch', '/dich-vu'),
    svc('activity', 'Phẫu thuật động kinh kháng thuốc', '/dich-vu'),
    svc('activity', 'Phẫu thuật ghép tạng', '/dich-vu'),
    svc('baby', 'Sàng lọc sơ sinh', '/dich-vu'),
    svc('beaker', 'Ghép tế bào gốc', '/dich-vu'),
    svc('beaker', 'Lưu trữ máu cuống rốn', '/dich-vu'),
    svc('stethoscope', 'Khám chất lượng cao', '/dich-vu'),
    svc('syringe', 'Tiêm chủng Vaccine', '/dich-vu'),
    svc('ear', 'Cấy điện cực ốc tai', '/dich-vu'),
  ]
  const CENTERS_8 = CENTERS.slice(0, 8).map((c) => svc(c.icon, c.name, '/chuyen-khoa', c.desc))
  const CENTERS_ALL = CENTERS.map((c) => svc(c.icon, c.name, '/chuyen-khoa', c.desc))
  const STATS_6 = [
    stat('57', 'Năm hình thành và phát triển', 'calendar'),
    stat('>100', 'PGS, TS, bác sĩ CKII', 'users'),
    stat('~5.000', 'Lượt khám mỗi ngày', 'heart-pulse'),
    stat('30.000', 'Ca phẫu thuật mỗi năm', 'activity'),
    stat('174', 'Điểm cầu Telehealth', 'clipboard-list'),
    stat('0.43%', 'Tỉ lệ nhiễm khuẩn bệnh viện', 'shield'),
  ]
  const TESTIMONIALS = {
    title: 'Lời cảm ơn từ người bệnh',
    columns: 3,
    items: [
      { id: 't-1', quote: 'Gia đình xin chân thành cảm ơn tập thể y bác sĩ đã tận tình cứu chữa và chăm sóc cho cháu. Sự tận tâm của các bác sĩ là niềm tin lớn nhất của chúng tôi.', author: 'Gia đình bệnh nhi', role: 'Người nhà bệnh nhân', avatar: '' },
      { id: 't-2', quote: 'Các bác sĩ và điều dưỡng luôn ân cần, chu đáo. Quy trình khám chữa bệnh chuyên nghiệp giúp gia đình yên tâm khi đưa con đến điều trị.', author: 'Chị Nguyễn Thị H.', role: 'Phụ huynh bệnh nhi', avatar: '' },
      { id: 't-3', quote: 'Cảm ơn các y bác sĩ đã đồng hành cùng gia đình trong suốt quá trình điều trị dài ngày. Chúc bệnh viện ngày càng phát triển.', author: 'Anh Trần Văn M.', role: 'Phụ huynh bệnh nhi', avatar: '' },
    ],
  }
  const HOME_FAQ = [
    faqItem('Làm thế nào để đặt lịch khám?', 'Quý phụ huynh có thể gọi tổng đài 1900 866 615, đặt qua website hoặc đến trực tiếp quầy tiếp đón của bệnh viện để được hướng dẫn.'),
    faqItem('Bệnh viện làm việc vào khung giờ nào?', 'Giờ hành chính từ 7h00 đến 16h30 (Thứ 2 - Thứ 6). Khoa Cấp cứu tiếp nhận bệnh nhi 24/24 tất cả các ngày trong tuần.'),
    faqItem('Bệnh viện có tiếp nhận bảo hiểm y tế không?', 'Có. Quý phụ huynh vui lòng mang theo thẻ BHYT của trẻ và giấy tờ tùy thân khi đến khám để được hưởng đầy đủ quyền lợi.'),
    faqItem('Khám chất lượng cao đăng ký ở đâu?', 'Quý phụ huynh liên hệ số 0862 33 55 66 hoặc tổng đài 1900 866 615 (nhánh số 2) để được tư vấn dịch vụ khám chất lượng cao.'),
  ]

  // 8a) TRANG CHỦ
  await buildPage(
    'trang-chu',
    { name: 'Trang chủ', description: `Bệnh viện Nhi Trung ương - ${SLOGAN}`, seoTitle: 'Bệnh viện Nhi Trung ương', seoDesc: SLOGAN },
    [
      { type: 'announcement', config: { text: `📞 Khám & Cấp cứu 24/24 · Tổng đài: ${CONTACT.hotline}`, backgroundColor: '#e6f2ff', textColor: '#003366', link: '/lien-he', visible: true } },
      {
        type: 'hero_slider',
        config: {
          height: 'full', overlayColor: '#003366', overlayOpacity: 50, autoplay: true, interval: 5,
          slides: [
            { id: 'slide-1', title: 'BỆNH VIỆN NHI TRUNG ƯƠNG', subtitle: SLOGAN, image: HERO.home, ctaLabel: 'Đăng ký khám', ctaLink: '/lien-he' },
            { id: 'slide-2', title: 'Chuyên khoa nhi tuyến cuối, đầu ngành cả nước', subtitle: 'Trang thiết bị hiện đại, kỹ thuật chuyên sâu hàng đầu', image: HERO.services, ctaLabel: 'Xem dịch vụ', ctaLink: '/dich-vu' },
            { id: 'slide-3', title: 'Đội ngũ chuyên gia hàng đầu về nhi khoa', subtitle: 'Hơn 100 giáo sư, tiến sĩ, bác sĩ CKII', image: HERO.about, ctaLabel: 'Đội ngũ chuyên gia', ctaLink: '/chuyen-khoa' },
            { id: 'slide-4', title: 'Tiêm chủng vaccine an toàn cho bé', subtitle: 'Khám sàng lọc kỹ lưỡng, theo dõi sau tiêm', image: HERO.parents, ctaLabel: 'Tìm hiểu thêm', ctaLink: '/dich-vu' },
          ],
        },
      },
      {
        type: 'service_grid',
        config: {
          title: 'Truy cập nhanh', columns: 4,
          items: [
            svc('clock', 'Thời gian làm việc', '/lien-he'),
            svc('stethoscope', 'Khám chất lượng cao', '/dich-vu'),
            svc('clipboard-list', 'Quy trình khám bệnh', '/cha-me-can-biet'),
            svc('syringe', 'Tiêm chủng vaccine', '/dich-vu'),
          ],
        },
      },
      { type: 'service_grid', config: { title: 'Dịch vụ nổi bật', columns: 3, items: SERVICES_9 } },
      { type: 'service_grid', config: { title: 'Chuyên khoa tiêu biểu', columns: 4, items: CENTERS_8 } },
      { type: 'stats', config: { title: 'Những con số ấn tượng', items: STATS_6 } },
      { type: 'team', config: { title: 'Đội ngũ chuyên gia', columns: 4, doctorIds: featuredIds } },
      {
        type: 'news_tabs',
        config: {
          title: 'Tin tức - Sự kiện', countPerTab: 4,
          tabs: [
            { id: 'tab-hoat-dong', label: 'Hoạt động bệnh viện', categoryId: catByName.get('Hoạt động bệnh viện') ?? null },
            { id: 'tab-yhtt', label: 'Y học thường thức', categoryId: catByName.get('Y học thường thức') ?? null },
            { id: 'tab-thuoc', label: 'Bản tin thông tin thuốc', categoryId: catByName.get('Bản tin thông tin thuốc') ?? null },
            { id: 'tab-htqt', label: 'Hợp tác quốc tế', categoryId: catByName.get('Hợp tác quốc tế') ?? null },
          ],
        },
      },
      { type: 'video', config: { title: 'Giới thiệu Bệnh viện Nhi Trung ương', videoUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', thumbnail: '', autoplay: false } },
      { type: 'testimonials', config: TESTIMONIALS },
      { type: 'gallery', config: { title: 'Thư viện ảnh', columns: 3, images: GALLERY } },
      { type: 'faq', config: { title: 'Câu hỏi thường gặp', items: HOME_FAQ } },
      contactSection,
    ],
  )

  // 8b) GIỚI THIỆU (dựng lại theo Nhi TW)
  await buildPage(
    'gioi-thieu',
    { name: 'Giới thiệu', description: 'Giới thiệu Bệnh viện Nhi Trung ương.', seoTitle: 'Giới thiệu - Bệnh viện Nhi Trung ương' },
    [
      { type: 'hero', config: { title: 'Về Bệnh viện Nhi Trung ương', subtitle: SLOGAN, backgroundImage: HERO.about, overlayColor: '#003366', overlayOpacity: 50, height: 'md', cta1Label: 'Liên hệ', cta1Link: '/lien-he', cta2Label: '', cta2Link: '' } },
      {
        type: 'text_image',
        config: {
          title: 'Bệnh viện chuyên khoa nhi tuyến cuối',
          content: para(
            'Bệnh viện Nhi Trung ương là bệnh viện chuyên khoa nhi tuyến cuối, đầu ngành của cả nước về khám, chữa bệnh, đào tạo và nghiên cứu khoa học trong lĩnh vực nhi khoa.',
            'Trải qua 57 năm hình thành và phát triển, bệnh viện không ngừng lớn mạnh với đội ngũ chuyên gia hàng đầu, hệ thống trang thiết bị hiện đại và nhiều kỹ thuật chuyên sâu ngang tầm khu vực và quốc tế.',
            'Với phương châm "Tận tâm - Chất lượng vì sức khỏe trẻ em Việt Nam", bệnh viện luôn lấy người bệnh làm trung tâm, không ngừng nâng cao chất lượng khám chữa bệnh và chăm sóc toàn diện cho trẻ em.',
          ),
          image: img('1504439468489-c8920d796a29', 900, 700), imagePosition: 'left', buttonLabel: 'Xem chuyên khoa', buttonLink: '/chuyen-khoa',
        },
      },
      { type: 'stats', config: { title: 'Những con số ấn tượng', items: STATS_6 } },
      { type: 'team', config: { title: 'Ban lãnh đạo & Đội ngũ chuyên gia', columns: 4, doctorIds: featuredIds } },
      { type: 'gallery', config: { title: 'Hình ảnh bệnh viện', columns: 3, images: GALLERY } },
    ],
  )

  // 8b-2) Ban lãnh đạo
  await buildPage(
    'gioi-thieu-ban-lanh-dao',
    { name: 'Ban lãnh đạo', description: 'Ban lãnh đạo và đội ngũ chuyên gia Bệnh viện Nhi Trung ương.', seoTitle: 'Ban lãnh đạo - Bệnh viện Nhi Trung ương' },
    [
      { type: 'hero', config: { title: 'Ban lãnh đạo', subtitle: 'Những người dẫn dắt bằng tâm huyết và trách nhiệm vì sức khỏe trẻ em', backgroundImage: HERO.about, overlayColor: '#003366', overlayOpacity: 50, height: 'sm', cta1Label: '', cta1Link: '', cta2Label: '', cta2Link: '' } },
      { type: 'team', config: { title: 'Ban Giám đốc & Trưởng các đơn vị', columns: 4, doctorIds: featuredIds } },
    ],
  )

  // 8b-3) Cơ cấu tổ chức
  await buildPage(
    'gioi-thieu-co-cau',
    { name: 'Cơ cấu tổ chức', description: 'Cơ cấu các trung tâm, khoa, phòng của Bệnh viện Nhi Trung ương.', seoTitle: 'Cơ cấu tổ chức - Bệnh viện Nhi Trung ương' },
    [
      { type: 'hero', config: { title: 'Cơ cấu tổ chức', subtitle: 'Hệ thống trung tâm, khoa, phòng chuyên sâu', backgroundImage: HERO.specialties, overlayColor: '#003366', overlayOpacity: 50, height: 'sm', cta1Label: '', cta1Link: '', cta2Label: '', cta2Link: '' } },
      { type: 'service_grid', config: { title: 'Các trung tâm & khoa tiêu biểu', columns: 4, items: CENTERS_8 } },
      { type: 'stats', config: { title: 'Quy mô bệnh viện', items: STATS_6 } },
    ],
  )

  // 8c) CHUYÊN KHOA
  await buildPage(
    'chuyen-khoa',
    { name: 'Chuyên khoa', description: 'Hệ thống trung tâm, khoa chuyên sâu của Bệnh viện Nhi Trung ương.', seoTitle: 'Chuyên khoa - Bệnh viện Nhi Trung ương' },
    [
      { type: 'hero', config: { title: 'Chuyên khoa & Trung tâm', subtitle: 'Hệ thống chuyên khoa toàn diện, đáp ứng mọi nhu cầu chăm sóc sức khỏe trẻ em', backgroundImage: HERO.specialties, overlayColor: '#003366', overlayOpacity: 50, height: 'md', cta1Label: 'Đăng ký khám', cta1Link: '/lien-he', cta2Label: '', cta2Link: '' } },
      { type: 'service_grid', config: { title: `Các trung tâm & khoa (${CENTERS_ALL.length})`, columns: 4, items: CENTERS_ALL } },
      { type: 'team', config: { title: 'Đội ngũ chuyên gia', columns: 4, doctorIds: allActiveIds } },
      { type: 'news', config: { title: 'Tin chuyên môn', count: 3, categoryId: null, showViewAll: true } },
    ],
  )

  // 8d) DỊCH VỤ (dựng lại theo Nhi TW)
  await buildPage(
    'dich-vu',
    { name: 'Dịch vụ', description: 'Các dịch vụ khám, chữa bệnh của Bệnh viện Nhi Trung ương.', seoTitle: 'Dịch vụ - Bệnh viện Nhi Trung ương' },
    [
      { type: 'hero', config: { title: 'Dịch vụ của chúng tôi', subtitle: 'Kỹ thuật chuyên sâu · Chất lượng cao · Tận tâm', backgroundImage: HERO.services, overlayColor: '#003366', overlayOpacity: 50, height: 'md', cta1Label: 'Đăng ký khám', cta1Link: '/lien-he', cta2Label: '', cta2Link: '' } },
      { type: 'service_grid', config: { title: 'Dịch vụ nổi bật', columns: 3, items: SERVICES_9 } },
      { type: 'stats', config: { title: 'Cam kết chất lượng', items: STATS_6 } },
      { type: 'faq', config: { title: 'Câu hỏi thường gặp', items: HOME_FAQ } },
      contactSection,
    ],
  )

  // 8e) CHA MẸ CẦN BIẾT
  await buildPage(
    'cha-me-can-biet',
    { name: 'Cha mẹ cần biết', description: 'Cẩm nang chăm sóc sức khỏe trẻ em dành cho cha mẹ.', seoTitle: 'Cha mẹ cần biết - Bệnh viện Nhi Trung ương' },
    [
      { type: 'hero', config: { title: 'Cha mẹ cần biết', subtitle: 'Cẩm nang chăm sóc sức khỏe và đồng hành cùng con yêu', backgroundImage: HERO.parents, overlayColor: '#003366', overlayOpacity: 45, height: 'md', cta1Label: '', cta1Link: '', cta2Label: '', cta2Link: '' } },
      {
        type: 'text_image',
        config: {
          title: 'Đồng hành cùng cha mẹ chăm sóc con',
          content: para(
            'Bệnh viện Nhi Trung ương mong muốn trở thành người bạn đồng hành đáng tin cậy của cha mẹ trên hành trình chăm sóc và nuôi dạy con.',
            'Chuyên mục "Cha mẹ cần biết" tổng hợp kiến thức thiết thực về dinh dưỡng, tiêm chủng, phòng bệnh và cách xử trí khi trẻ ốm.',
          ),
          image: img('1476703993599-0035a21b17a9', 900, 700), imagePosition: 'right', buttonLabel: 'Xem tin sức khỏe', buttonLink: `/tin-tuc?category=${catSlug('Y học thường thức')}`,
        },
      },
      { type: 'faq', config: { title: 'Những câu hỏi cha mẹ hay gặp', items: HOME_FAQ } },
      { type: 'news', config: { title: 'Kiến thức sức khỏe cho bé', count: 6, categoryId: catByName.get('Y học thường thức') ?? null, showViewAll: true } },
    ],
  )

  // 8f) THƯ VIỆN
  await buildPage(
    'thu-vien',
    { name: 'Thư viện', description: 'Thư viện ảnh và lời cảm ơn của người bệnh gửi tới Bệnh viện Nhi Trung ương.', seoTitle: 'Thư viện - Bệnh viện Nhi Trung ương' },
    [
      { type: 'hero', config: { title: 'Thư viện', subtitle: 'Hình ảnh hoạt động và những lời tri ân', backgroundImage: HERO.library, overlayColor: '#003366', overlayOpacity: 50, height: 'sm', cta1Label: '', cta1Link: '', cta2Label: '', cta2Link: '' } },
      { type: 'gallery', config: { title: 'Thư viện ảnh', columns: 3, images: GALLERY } },
      { type: 'testimonials', config: TESTIMONIALS },
    ],
  )

  // 8g) LIÊN HỆ
  await buildPage(
    'lien-he',
    { name: 'Liên hệ', description: 'Thông tin liên hệ và đăng ký khám tại Bệnh viện Nhi Trung ương.', seoTitle: 'Liên hệ - Bệnh viện Nhi Trung ương' },
    [
      { type: 'hero', config: { title: 'Liên hệ với chúng tôi', subtitle: 'Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ quý phụ huynh', backgroundImage: HERO.contact, overlayColor: '#003366', overlayOpacity: 50, height: 'sm', cta1Label: '', cta1Link: '', cta2Label: '', cta2Link: '' } },
      contactSection,
      { type: 'gallery', config: { title: 'Hình ảnh bệnh viện', columns: 3, images: GALLERY.slice(0, 3) } },
    ],
  )

  // Xóa trang test cũ nếu còn
  await prisma.page.deleteMany({ where: { slug: 'zz-contact-test' } })

  console.log('✅ Seed nội dung Bệnh viện Nhi Trung ương thành công!')
  console.log(`   - ${DOCTORS.length} chuyên gia, ${POSTS.length} bài viết, ${SPECIALTIES.length} chuyên khoa, ${CATEGORIES.length} chuyên mục`)
  console.log('   - Trang: trang-chu, gioi-thieu(+ban-lanh-dao, co-cau), chuyen-khoa, dich-vu, cha-me-can-biet, thu-vien, lien-he')
  console.log('   - Menu 2 cấp đầy đủ; danh tính site đã đổi sang Nhi Trung ương')
}

main()
  .catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
