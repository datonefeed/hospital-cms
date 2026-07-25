// prisma/seed.ts
// Chạy: npm run seed  (tsx prisma/seed.ts)
//
// Seed nội dung ĐẦY ĐỦ, chỉn chu cho Bệnh viện Nhi Hải Phòng, để admin mở vào chỉnh
// sửa thay vì bắt đầu từ trang trống. Tham khảo độ phong phú của một trang bệnh viện nhi
// tuyến trung ương nhưng toàn bộ dữ liệu (tên bác sĩ, số điện thoại, địa chỉ, bài viết…)
// là NỘI DUNG MẪU do ta tự soạn — admin thay bằng thông tin thật của bệnh viện.
//
// Idempotent:
//  - user / settings / specialties / categories / posts: upsert (không tạo trùng).
//  - settings: chỉ ĐIỀN các key đang trống, GIỮ NGUYÊN giá trị admin đã đặt (tên, logo, SĐT…).
//  - doctors: chỉ tạo khi bảng đang rỗng (tránh nhân đôi khi chạy lại).
//  - menu + các trang "được quản lý" (trang-chu, lien-he, chuyen-khoa, cha-me-can-biet):
//    XÂY LẠI mỗi lần seed để luôn khớp bản chuẩn ở đây.
//  - Trang "gioi-thieu" và "dich-vu" do admin tự dựng: KHÔNG đụng tới nội dung
//    (dich-vu chỉ được chuyển sang PUBLISHED để menu trỏ tới không bị nháp).
//
// Ảnh dùng Unsplash làm PLACEHOLDER tạm — admin thay bằng ảnh thật sau.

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

// ─── Ảnh placeholder (Unsplash) ─────────────────────────────
const img = (id: string, w = 1200, h = 700) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=80`
const portrait = (id: string) => img(id, 600, 600)

const HERO = {
  home: img('1519494026892-80bbd2d6fd0d', 1920, 900),
  about: img('1586773860418-d37222d8fce3', 1600, 600),
  services: img('1631815588090-d4bfec5b1ccb', 1600, 600),
  specialties: img('1579684385127-1ef15d508118', 1600, 600),
  contact: img('1516549655169-df83a0774514', 1600, 500),
  parents: img('1476703993599-0035a21b17a9', 1600, 600),
}

const GALLERY = [
  '1538108149393-fbbd81895907',
  '1504439468489-c8920d796a29',
  '1631815588090-d4bfec5b1ccb',
  '1551076805-e1869033e561',
  '1571772996211-2f02c9727629',
  '1497366216548-37526070297c',
].map((id, i) => ({ id: `img-${i + 1}`, url: img(id, 800, 800), alt: 'Hình ảnh Bệnh viện Nhi Hải Phòng' }))

const NEWS_THUMBS = [
  '1631217868264-e5b90bb7e133',
  '1579684385127-1ef15d508118',
  '1512678080530-7760d81faba6',
  '1505751172876-fa1923c5c528',
  '1550831107-1553da8c8464',
  '1584515933487-779824d29309',
  '1576091160399-112ba8d25d1d',
  '1538108149393-fbbd81895907',
  '1559839734-2b71ea197ec2',
  '1622253692010-333f2da6031d',
  '1519494026892-80bbd2d6fd0d',
  '1666214280557-f1b5022eb634',
  '1587351021759-3e566b6af7cc',
  '1571019613454-1cb2f99b2d8b',
]

// ─── Chuyên khoa / Trung tâm ────────────────────────────────
const SPECIALTIES = [
  'Trung tâm Sơ sinh',
  'Trung tâm Tim mạch',
  'Trung tâm Hô hấp',
  'Trung tâm Thần kinh',
  'Trung tâm Nội tiết – Chuyển hóa – Di truyền',
  'Trung tâm Bệnh Nhiệt đới',
  'Khoa Ngoại tổng hợp',
  'Khoa Thận – Lọc máu',
  'Nhi khoa tổng quát',
]

// ─── Đội ngũ bác sĩ (NỘI DUNG MẪU) ──────────────────────────
// specialty: đối chiếu theo tên ở SPECIALTIES ở trên.
const DOCTORS = [
  {
    name: 'Nguyễn Văn An', title: 'GS.TS.BS', specialty: 'Trung tâm Tim mạch', years: 32, priority: 100, featured: true,
    role: 'Giám đốc Bệnh viện',
    shortBio: 'Chuyên gia đầu ngành về tim mạch nhi, gần 30 năm gắn bó với công tác điều trị và đào tạo.',
    education: ['Tiến sĩ Y học – Đại học Y Hà Nội', 'Nghiên cứu sinh Tim mạch nhi – Cộng hòa Pháp'],
    work: ['Giám đốc Bệnh viện Nhi Hải Phòng', 'Nguyên Trưởng khoa Tim mạch'],
    days: ['T2', 'T4', 'T6'], time: '08:00 – 11:30',
    avatar: portrait('1612349317150-e413f6a5b16d'),
  },
  {
    name: 'Trần Thị Bình', title: 'PGS.TS.BS', specialty: 'Trung tâm Sơ sinh', years: 28, priority: 92, featured: true,
    role: 'Phó Giám đốc',
    shortBio: 'Chuyên sâu hồi sức sơ sinh và chăm sóc trẻ sinh non nhẹ cân.',
    education: ['Tiến sĩ Y học – Đại học Y Dược Hải Phòng', 'Đào tạo Hồi sức sơ sinh – Nhật Bản'],
    work: ['Phó Giám đốc phụ trách chuyên môn', 'Giám đốc Trung tâm Sơ sinh'],
    days: ['T3', 'T5'], time: '13:30 – 16:30',
    avatar: portrait('1594824476967-48c8b964273f'),
  },
  {
    name: 'Lê Hoàng Cường', title: 'PGS.TS.BS', specialty: 'Khoa Ngoại tổng hợp', years: 26, priority: 90, featured: true,
    role: 'Phó Giám đốc',
    shortBio: 'Phẫu thuật viên nhi khoa với hàng nghìn ca phẫu thuật dị tật bẩm sinh thành công.',
    education: ['Tiến sĩ Ngoại khoa – Đại học Y Hà Nội', 'Fellowship Phẫu thuật nhi – Hàn Quốc'],
    work: ['Phó Giám đốc', 'Trưởng khoa Ngoại tổng hợp'],
    days: ['T2', 'T5'], time: '08:00 – 11:30',
    avatar: portrait('1622253692010-333f2da6031d'),
  },
  {
    name: 'Phạm Thị Dung', title: 'TS.BS', specialty: 'Trung tâm Hô hấp', years: 22, priority: 88, featured: true,
    role: 'Phó Giám đốc',
    shortBio: 'Chuyên gia hô hấp nhi, điều trị hen phế quản và các bệnh phổi mạn ở trẻ em.',
    education: ['Tiến sĩ Y học – Đại học Y Dược Hải Phòng'],
    work: ['Phó Giám đốc', 'Giám đốc Trung tâm Hô hấp'],
    days: ['T4', 'T6'], time: '08:00 – 11:30',
    avatar: portrait('1584467735815-f778f274e296'),
  },
  {
    name: 'Hoàng Minh Đức', title: 'TS.BS', specialty: 'Trung tâm Thần kinh', years: 20, priority: 80, featured: true,
    role: 'Giám đốc Trung tâm Thần kinh',
    shortBio: 'Chẩn đoán và điều trị động kinh, chậm phát triển và rối loạn thần kinh ở trẻ.',
    education: ['Tiến sĩ Thần kinh học – Đại học Y Hà Nội'],
    work: ['Giám đốc Trung tâm Thần kinh'],
    days: ['T2', 'T3', 'T5'], time: '13:30 – 16:30',
    avatar: portrait('1537368910025-700350fe46c7'),
  },
  {
    name: 'Vũ Thị Hạnh', title: 'BSCKII', specialty: 'Khoa Thận – Lọc máu', years: 24, priority: 78, featured: true,
    role: 'Trưởng khoa Thận – Lọc máu',
    shortBio: 'Điều trị bệnh thận, hội chứng thận hư và lọc máu cho trẻ em.',
    education: ['Bác sĩ Chuyên khoa II – Nhi khoa'],
    work: ['Trưởng khoa Thận – Lọc máu'],
    days: ['T3', 'T6'], time: '08:00 – 11:30',
    avatar: portrait('1559839734-2b71ea197ec2'),
  },
  {
    name: 'Đỗ Quang Huy', title: 'TS.BS', specialty: 'Trung tâm Nội tiết – Chuyển hóa – Di truyền', years: 19, priority: 76, featured: true,
    role: 'Giám đốc Trung tâm Nội tiết',
    shortBio: 'Chuyên sâu về nội tiết nhi, đái tháo đường và rối loạn tăng trưởng ở trẻ.',
    education: ['Tiến sĩ Y học – Đại học Y Hà Nội'],
    work: ['Giám đốc Trung tâm Nội tiết – Chuyển hóa – Di truyền'],
    days: ['T2', 'T4'], time: '13:30 – 16:30',
    avatar: portrait('1607990281513-2c110a25bd8c'),
  },
  {
    name: 'Ngô Thị Lan', title: 'BSCKII', specialty: 'Trung tâm Bệnh Nhiệt đới', years: 21, priority: 74, featured: true,
    role: 'Giám đốc Trung tâm Bệnh Nhiệt đới',
    shortBio: 'Điều trị các bệnh truyền nhiễm, sốt xuất huyết, tay chân miệng ở trẻ em.',
    education: ['Bác sĩ Chuyên khoa II – Truyền nhiễm'],
    work: ['Giám đốc Trung tâm Bệnh Nhiệt đới'],
    days: ['T4', 'T5'], time: '08:00 – 11:30',
    avatar: portrait('1591604021695-0c69b7c05981'),
  },
  {
    name: 'Bùi Văn Nam', title: 'TS.BS', specialty: 'Trung tâm Tim mạch', years: 16, priority: 60, featured: false,
    role: 'Phó khoa Tim mạch',
    shortBio: 'Can thiệp tim mạch và siêu âm tim cho trẻ sơ sinh, trẻ nhỏ.',
    education: ['Tiến sĩ Y học – Đại học Y Dược Hải Phòng'],
    work: ['Phó khoa Tim mạch'],
    days: ['T3', 'T5'], time: '08:00 – 11:30',
    avatar: portrait('1651008376811-b90baee60c1f'),
  },
  {
    name: 'Đặng Thị Oanh', title: 'BSCKI', specialty: 'Trung tâm Sơ sinh', years: 12, priority: 50, featured: false,
    role: 'Bác sĩ điều trị',
    shortBio: 'Chăm sóc và điều trị trẻ sơ sinh, vàng da sơ sinh.',
    education: ['Bác sĩ Chuyên khoa I – Nhi khoa'],
    work: ['Bác sĩ Trung tâm Sơ sinh'],
    days: ['T2', 'T6'], time: '13:30 – 16:30',
    avatar: portrait('1573496359142-b8d87734a5a2'),
  },
  {
    name: 'Trịnh Văn Phú', title: 'BSCKII', specialty: 'Khoa Ngoại tổng hợp', years: 18, priority: 55, featured: false,
    role: 'Bác sĩ phẫu thuật',
    shortBio: 'Phẫu thuật tiêu hóa, tiết niệu nhi khoa.',
    education: ['Bác sĩ Chuyên khoa II – Ngoại nhi'],
    work: ['Bác sĩ khoa Ngoại tổng hợp'],
    days: ['T4'], time: '08:00 – 11:30',
    avatar: portrait('1582750433449-648ed127bb54'),
  },
  {
    name: 'Lý Thị Quyên', title: 'TS.BS', specialty: 'Trung tâm Hô hấp', years: 14, priority: 52, featured: false,
    role: 'Bác sĩ điều trị',
    shortBio: 'Điều trị viêm phổi, viêm tiểu phế quản và hen ở trẻ nhỏ.',
    education: ['Tiến sĩ Y học – Đại học Y Hà Nội'],
    work: ['Bác sĩ Trung tâm Hô hấp'],
    days: ['T3', 'T5'], time: '13:30 – 16:30',
    avatar: portrait('1580281658626-ee379f3cce93'),
  },
]

// ─── Chuyên mục & bài viết (NỘI DUNG MẪU) ───────────────────
function para(...ps: string[]) {
  return ps.map((p) => `<p>${p}</p>`).join('')
}

const POSTS = [
  {
    title: 'Bệnh viện Nhi Hải Phòng: Hành trình tận tâm vì sức khỏe trẻ em thành phố Cảng',
    cat: 'Tin tức', thumb: 0, date: '2026-07-20',
    excerpt: 'Nhìn lại chặng đường xây dựng và phát triển của Bệnh viện Nhi Hải Phòng cùng những dấu ấn trong công tác khám, chữa bệnh cho trẻ em.',
    content: para(
      'Trải qua nhiều năm xây dựng và trưởng thành, Bệnh viện Nhi Hải Phòng đã không ngừng lớn mạnh cả về quy mô, đội ngũ và chất lượng chuyên môn, trở thành địa chỉ tin cậy chăm sóc sức khỏe trẻ em của thành phố Cảng và khu vực Duyên hải Bắc Bộ.',
      'Với hệ thống trang thiết bị hiện đại cùng đội ngũ y bác sĩ giàu kinh nghiệm, bệnh viện đã triển khai thành công nhiều kỹ thuật chuyên sâu, cứu chữa kịp thời cho hàng nghìn trẻ em mỗi năm.',
      'Trong thời gian tới, bệnh viện tiếp tục đầu tư phát triển chuyên môn, nâng cao chất lượng phục vụ, hướng tới mục tiêu trở thành bệnh viện nhi khoa hàng đầu khu vực.',
    ),
  },
  {
    title: 'Hướng dẫn cha mẹ phòng chống đuối nước cho trẻ trong dịp hè',
    cat: 'Sức khỏe', thumb: 1, date: '2026-07-18',
    excerpt: 'Mùa hè là thời điểm gia tăng các tai nạn đuối nước ở trẻ em. Bác sĩ khuyến cáo cha mẹ những biện pháp phòng tránh hiệu quả.',
    content: para(
      'Đuối nước là một trong những nguyên nhân hàng đầu gây tử vong do tai nạn ở trẻ em, đặc biệt vào mùa hè. Chỉ một phút lơ là của người lớn cũng có thể để lại hậu quả đáng tiếc.',
      'Cha mẹ cần trông coi trẻ sát sao khi ở gần ao, hồ, bể bơi; trang bị kỹ năng bơi và kỹ năng an toàn dưới nước cho trẻ; đồng thời học cách sơ cứu đuối nước đúng cách.',
      'Khi phát hiện trẻ bị đuối nước, cần nhanh chóng đưa trẻ ra khỏi nước, gọi cấp cứu và thực hiện hồi sức đúng kỹ thuật trong khi chờ nhân viên y tế.',
    ),
  },
  {
    title: 'Thông báo cập nhật tổng đài tư vấn và đặt lịch khám',
    cat: 'Thông báo', thumb: 2, date: '2026-07-15',
    excerpt: 'Bệnh viện Nhi Hải Phòng thông báo số tổng đài tư vấn, hỗ trợ đặt lịch khám mới nhằm phục vụ người dân thuận tiện hơn.',
    content: para(
      'Nhằm nâng cao chất lượng phục vụ, Bệnh viện Nhi Hải Phòng triển khai tổng đài tư vấn và hỗ trợ đặt lịch khám hoạt động trong giờ hành chính.',
      'Quý phụ huynh có thể gọi tổng đài để được hướng dẫn về quy trình khám, chuẩn bị hồ sơ và đặt lịch trước, giúp giảm thời gian chờ đợi khi đến bệnh viện.',
      'Bệnh viện rất mong nhận được sự đồng hành của quý phụ huynh trong việc chăm sóc sức khỏe cho các bé.',
    ),
  },
  {
    title: 'Hội thảo khoa học: Cập nhật chẩn đoán và điều trị bệnh hô hấp ở trẻ em',
    cat: 'Sự kiện', thumb: 3, date: '2026-07-12',
    excerpt: 'Bệnh viện tổ chức hội thảo khoa học với sự tham gia của nhiều chuyên gia đầu ngành về hô hấp nhi.',
    content: para(
      'Hội thảo là dịp để các y bác sĩ cập nhật những tiến bộ mới nhất trong chẩn đoán và điều trị các bệnh lý hô hấp thường gặp ở trẻ em như viêm phổi, viêm tiểu phế quản và hen phế quản.',
      'Nhiều báo cáo chuyên môn giá trị đã được trình bày, mở ra hướng tiếp cận điều trị hiệu quả và an toàn hơn cho bệnh nhi.',
    ),
  },
  {
    title: 'Dấu hiệu nhận biết và cách chăm sóc trẻ sốt xuất huyết tại nhà',
    cat: 'Sức khỏe', thumb: 4, date: '2026-07-10',
    excerpt: 'Nhận biết sớm các dấu hiệu cảnh báo của sốt xuất huyết giúp cha mẹ đưa trẻ đến viện kịp thời.',
    content: para(
      'Sốt xuất huyết là bệnh truyền nhiễm phổ biến, có thể diễn biến nặng nếu không được theo dõi và điều trị đúng cách.',
      'Cha mẹ cần đưa trẻ đến cơ sở y tế ngay khi trẻ có các dấu hiệu cảnh báo như đau bụng nhiều, nôn liên tục, chảy máu chân răng, li bì hoặc tay chân lạnh.',
      'Trong quá trình chăm sóc tại nhà, cần cho trẻ uống nhiều nước, hạ sốt đúng cách và tuyệt đối không tự ý dùng thuốc khi chưa có chỉ định của bác sĩ.',
    ),
  },
  {
    title: 'Triển khai tiêm chủng vaccine dịch vụ cho trẻ em',
    cat: 'Thông báo', thumb: 5, date: '2026-07-08',
    excerpt: 'Phòng tiêm chủng của bệnh viện cung cấp đầy đủ các loại vaccine cho trẻ với quy trình an toàn, khép kín.',
    content: para(
      'Bệnh viện Nhi Hải Phòng triển khai dịch vụ tiêm chủng với đầy đủ các loại vaccine phòng bệnh cho trẻ em theo khuyến cáo.',
      'Trẻ được khám sàng lọc trước tiêm, theo dõi sau tiêm và lưu hồ sơ tiêm chủng đầy đủ, bảo đảm an toàn tối đa.',
    ),
  },
  {
    title: 'Chăm sóc dinh dưỡng đúng cách cho trẻ trong giai đoạn ăn dặm',
    cat: 'Sức khỏe', thumb: 6, date: '2026-07-05',
    excerpt: 'Giai đoạn ăn dặm rất quan trọng với sự phát triển của trẻ. Bác sĩ dinh dưỡng chia sẻ những nguyên tắc cần lưu ý.',
    content: para(
      'Ăn dặm là bước chuyển quan trọng trong quá trình phát triển của trẻ, thường bắt đầu khi trẻ được khoảng 6 tháng tuổi.',
      'Cha mẹ nên cho trẻ làm quen với thức ăn từ loãng đến đặc, từ ít đến nhiều, bảo đảm đủ 4 nhóm chất và theo dõi phản ứng của trẻ với từng loại thực phẩm mới.',
    ),
  },
  {
    title: 'Bệnh viện tiếp nhận và điều trị thành công ca bệnh tim bẩm sinh phức tạp',
    cat: 'Tin tức', thumb: 7, date: '2026-07-02',
    excerpt: 'Ê-kíp bác sĩ Trung tâm Tim mạch đã can thiệp thành công cho một bệnh nhi mắc tim bẩm sinh phức tạp.',
    content: para(
      'Một bệnh nhi nhỏ tuổi mắc dị tật tim bẩm sinh phức tạp đã được các bác sĩ Trung tâm Tim mạch của bệnh viện can thiệp thành công.',
      'Sau can thiệp, sức khỏe của bé ổn định và tiếp tục được theo dõi, chăm sóc. Đây là minh chứng cho năng lực chuyên môn ngày càng được nâng cao của bệnh viện.',
    ),
  },
  {
    title: 'Ngày hội hiến máu tình nguyện “Giọt hồng vì trẻ thơ”',
    cat: 'Sự kiện', thumb: 8, date: '2026-06-28',
    excerpt: 'Cán bộ, nhân viên bệnh viện cùng cộng đồng chung tay tham gia ngày hội hiến máu vì bệnh nhi.',
    content: para(
      'Ngày hội hiến máu tình nguyện thu hút đông đảo cán bộ, nhân viên y tế và người dân tham gia, góp phần bổ sung nguồn máu quý giá phục vụ cấp cứu và điều trị cho bệnh nhi.',
      'Đây là hoạt động nhân văn được bệnh viện duy trì thường niên, lan tỏa tinh thần sẻ chia trong cộng đồng.',
    ),
  },
  {
    title: 'Lưu ý khi chăm sóc trẻ mắc tay chân miệng',
    cat: 'Sức khỏe', thumb: 9, date: '2026-06-25',
    excerpt: 'Tay chân miệng dễ lây lan trong môi trường nhà trẻ, trường học. Cha mẹ cần biết cách chăm sóc và phòng ngừa.',
    content: para(
      'Tay chân miệng là bệnh thường gặp ở trẻ nhỏ, phần lớn diễn biến nhẹ nhưng một số trường hợp có thể trở nặng nhanh chóng.',
      'Cha mẹ cần cho trẻ nghỉ học để tránh lây lan, giữ vệ sinh sạch sẽ, theo dõi sát và đưa trẻ đến viện ngay khi có dấu hiệu sốt cao khó hạ, giật mình, run chi hoặc quấy khóc bất thường.',
    ),
  },
  {
    title: 'Thông báo lịch nghỉ lễ và bố trí trực cấp cứu 24/7',
    cat: 'Thông báo', thumb: 10, date: '2026-06-20',
    excerpt: 'Bệnh viện thông báo lịch làm việc dịp lễ và bảo đảm công tác cấp cứu liên tục 24/7.',
    content: para(
      'Trong dịp nghỉ lễ, bộ phận khám theo yêu cầu tạm nghỉ, riêng khoa Cấp cứu và các khoa điều trị nội trú vẫn hoạt động bình thường, bảo đảm cấp cứu 24/7.',
      'Quý phụ huynh có nhu cầu khám bệnh vui lòng liên hệ tổng đài để được hướng dẫn cụ thể.',
    ),
  },
  {
    title: 'Hợp tác đào tạo, nâng cao năng lực chuyên môn cho đội ngũ y bác sĩ',
    cat: 'Tin tức', thumb: 11, date: '2026-06-15',
    excerpt: 'Bệnh viện ký kết hợp tác đào tạo, chuyển giao kỹ thuật nhằm nâng cao chất lượng khám chữa bệnh.',
    content: para(
      'Bệnh viện Nhi Hải Phòng đẩy mạnh hợp tác với các cơ sở y tế tuyến trên trong đào tạo và chuyển giao kỹ thuật chuyên sâu.',
      'Thông qua các chương trình hợp tác, đội ngũ y bác sĩ của bệnh viện được cập nhật kiến thức, làm chủ nhiều kỹ thuật mới, mang lại lợi ích thiết thực cho người bệnh.',
    ),
  },
  {
    title: 'Cách xử trí khi trẻ bị sốt cao co giật',
    cat: 'Sức khỏe', thumb: 12, date: '2026-06-10',
    excerpt: 'Sốt cao co giật khiến nhiều cha mẹ hoảng loạn. Nắm vững cách xử trí đúng giúp bảo vệ an toàn cho trẻ.',
    content: para(
      'Sốt cao co giật thường gặp ở trẻ từ 6 tháng đến 5 tuổi và đa số lành tính, nhưng cha mẹ cần biết cách xử trí đúng để tránh biến chứng.',
      'Khi trẻ co giật, cần đặt trẻ nằm nghiêng ở nơi an toàn, không cho bất cứ vật gì vào miệng trẻ, ghi nhớ thời gian co giật và đưa trẻ đến cơ sở y tế để được thăm khám.',
    ),
  },
  {
    title: 'Thông báo tuyển dụng bác sĩ, điều dưỡng năm 2026',
    cat: 'Tuyển dụng', thumb: 13, date: '2026-06-05',
    excerpt: 'Bệnh viện Nhi Hải Phòng thông báo tuyển dụng nhân sự chuyên môn nhằm đáp ứng nhu cầu phát triển.',
    content: para(
      'Bệnh viện Nhi Hải Phòng thông báo tuyển dụng bác sĩ, điều dưỡng và kỹ thuật viên cho nhiều vị trí chuyên môn.',
      'Ứng viên quan tâm vui lòng theo dõi thông tin chi tiết về tiêu chuẩn, hồ sơ và thời hạn nộp được đăng tải trên website và niêm yết tại bệnh viện.',
    ),
  },
]

// ─── Section builder ────────────────────────────────────────
type Sec = { type: string; config: Record<string, unknown> }
const svc = (icon: string, label: string, link: string) => ({ id: `svc-${slugifyVi(label)}`, icon, label, link, color: '#0066cc' })
const stat = (number: string, label: string, icon: string) => ({ id: `stat-${slugifyVi(label)}`, number, label, icon, color: '#ffffff' })
const faqItem = (question: string, answer: string) => ({ id: `faq-${slugifyVi(question).slice(0, 24)}`, question, answer })

const CONTACT = {
  address: 'Số 214 đường Lê Lợi, phường Máy Tơ, quận Ngô Quyền, TP. Hải Phòng',
  phone: '0225 3826 116',
  hotline: '1900 6688',
  email: 'bvnhihaiphong@gmail.com',
  hours: 'Hành chính: 7h00 – 16h30 (Thứ 2 – Thứ 6) · Cấp cứu 24/7',
}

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

  // 2) Cài đặt — chỉ điền key đang trống, giữ nguyên giá trị admin đã đặt
  const desiredSettings: Record<string, string> = {
    site_name: 'Bệnh viện Nhi Hải Phòng',
    site_slogan: 'Sức khỏe trẻ thơ - Sứ mệnh của chúng tôi',
    site_description:
      'Bệnh viện Nhi Hải Phòng - địa chỉ khám, chữa bệnh và chăm sóc sức khỏe trẻ em tin cậy tại thành phố Hải Phòng với đội ngũ y bác sĩ giàu kinh nghiệm và trang thiết bị hiện đại.',
    contact_address: CONTACT.address,
    contact_phone: CONTACT.phone,
    contact_email: CONTACT.email,
    primary_color: '#0066cc',
    secondary_color: '#ff6600',
    font_family: 'Be Vietnam Pro',
    border_radius: 'rounded',
    footer_text: '© 2026 Bệnh viện Nhi Hải Phòng. Tất cả quyền được bảo lưu.',
    footer_show_social: 'true',
    footer_show_quicklinks: 'true',
    footer_show_contact: 'true',
    seo_meta_title: 'Bệnh viện Nhi Hải Phòng',
    seo_meta_description:
      'Khám, chữa bệnh và chăm sóc sức khỏe trẻ em tại Hải Phòng. Đặt lịch khám, tư vấn cùng đội ngũ bác sĩ chuyên khoa nhi giàu kinh nghiệm.',
    seo_sitemap_url: '/sitemap.xml',
    social_links: JSON.stringify([
      { id: 'facebook', url: 'https://facebook.com/', visible: true },
      { id: 'youtube', url: 'https://youtube.com/', visible: true },
      { id: 'zalo', url: 'https://zalo.me/', visible: true },
    ]),
  }
  const existing = Object.fromEntries((await prisma.setting.findMany()).map((s) => [s.key, s.value]))
  const isEmpty = (v: string | undefined) => v === undefined || v.trim() === '' || v.trim() === '[]' || v.trim() === '{}'
  for (const [key, value] of Object.entries(desiredSettings)) {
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
  // Dọn các chuyên khoa cũ không nằm trong danh sách và KHÔNG có bác sĩ nào (an toàn)
  const orphanSpecs = await prisma.specialty.findMany({
    where: { slug: { notIn: [...keepSlugs] }, doctors: { none: {} } },
    select: { id: true },
  })
  if (orphanSpecs.length) {
    await prisma.specialty.deleteMany({ where: { id: { in: orphanSpecs.map((s) => s.id) } } })
  }

  // 4) Chuyên mục bài viết
  const CATEGORIES = [
    { name: 'Tin tức', color: '#0066cc' },
    { name: 'Thông báo', color: '#ff6600' },
    { name: 'Sự kiện', color: '#16a34a' },
    { name: 'Sức khỏe', color: '#dc2626' },
    { name: 'Tuyển dụng', color: '#7c3aed' },
    { name: 'Văn bản pháp quy', color: '#0891b2' },
  ]
  const catByName = new Map<string, string>()
  for (const c of CATEGORIES) {
    const slug = slugifyVi(c.name)
    const cat = await prisma.category.upsert({ where: { slug }, update: { color: c.color }, create: { name: c.name, slug, color: c.color } })
    catByName.set(c.name, cat.id)
  }

  // 5) Bác sĩ (chỉ tạo khi bảng đang rỗng)
  if ((await prisma.doctor.count()) === 0) {
    for (const d of DOCTORS) {
      await prisma.doctor.create({
        data: {
          name: d.name,
          title: d.title,
          avatar: d.avatar,
          specialtyId: specByName.get(d.specialty) ?? null,
          yearsExperience: d.years,
          shortBio: `${d.role} · ${d.shortBio}`,
          fullBio: para(d.shortBio, `Chức vụ: ${d.role}.`),
          education: d.education,
          workExperience: d.work,
          scheduleDays: d.days,
          scheduleTime: d.time,
          featured: d.featured,
          active: true,
          priority: d.priority,
        },
      })
    }
  }

  // 6) Bài viết (upsert theo slug)
  for (const p of POSTS) {
    const slug = slugifyVi(p.title)
    await prisma.post.upsert({
      where: { slug },
      update: {},
      create: {
        title: p.title,
        slug,
        content: p.content,
        excerpt: p.excerpt,
        thumbnail: img(NEWS_THUMBS[p.thumb], 800, 500),
        status: 'PUBLISHED',
        categoryId: catByName.get(p.cat) ?? null,
        publishedAt: new Date(p.date),
      },
    })
  }

  // 7) Menu — xây lại HEADER / FOOTER / MOBILE (hỗ trợ menu con 2 cấp)
  // type: mặc định INTERNAL (target = slug trang, có thể kèm query như "tin-tuc?category=suc-khoe").
  //       GROUP = nhóm cha không có link riêng. Tất cả target đều trỏ tới trang/route CÓ THẬT.
  type MItem = { label: string; type?: 'INTERNAL' | 'GROUP' | 'EXTERNAL'; target?: string; children?: MItem[] }
  const headerItems: MItem[] = [
    { label: 'Trang chủ', target: 'trang-chu' },
    {
      label: 'Giới thiệu',
      target: 'gioi-thieu',
      children: [
        { label: 'Giới thiệu chung', target: 'gioi-thieu' },
        { label: 'Ban lãnh đạo', target: 'gioi-thieu-ban-lanh-dao' },
        { label: 'Cơ cấu tổ chức', target: 'gioi-thieu-co-cau' },
        { label: 'Đội ngũ chuyên gia', target: 'chuyen-khoa' },
      ],
    },
    { label: 'Chuyên khoa', target: 'chuyen-khoa' },
    { label: 'Dịch vụ', target: 'dich-vu' },
    {
      label: 'Tin tức - Sự kiện',
      target: 'tin-tuc',
      children: [
        { label: 'Tất cả tin tức', target: 'tin-tuc' },
        { label: 'Tin tức', target: 'tin-tuc?category=tin-tuc' },
        { label: 'Thông báo', target: 'tin-tuc?category=thong-bao' },
        { label: 'Sự kiện', target: 'tin-tuc?category=su-kien' },
        { label: 'Sức khỏe', target: 'tin-tuc?category=suc-khoe' },
        { label: 'Tuyển dụng', target: 'tin-tuc?category=tuyen-dung' },
      ],
    },
    {
      label: 'Cha mẹ cần biết',
      target: 'cha-me-can-biet',
      children: [
        { label: 'Cẩm nang sức khỏe', target: 'tin-tuc?category=suc-khoe' },
        { label: 'Câu hỏi thường gặp', target: 'cha-me-can-biet' },
        { label: 'Quy trình khám bệnh', target: 'lien-he' },
      ],
    },
    { label: 'Liên hệ', target: 'lien-he' },
  ]
  const footerItems: MItem[] = [
    { label: 'Giới thiệu', target: 'gioi-thieu' },
    { label: 'Dịch vụ', target: 'dich-vu' },
    { label: 'Tin tức - Sự kiện', target: 'tin-tuc' },
    { label: 'Liên hệ', target: 'lien-he' },
  ]

  async function createMenuItems(menuId: string, items: MItem[], parentId: string | null = null) {
    for (let i = 0; i < items.length; i++) {
      const it = items[i]
      const created = await prisma.menuItem.create({
        data: {
          menuId,
          label: it.label,
          linkType: it.type ?? 'INTERNAL',
          target: it.target ?? null,
          order: i,
          visible: true,
          parentId,
        },
      })
      if (it.children?.length) await createMenuItems(menuId, it.children, created.id)
    }
  }
  for (const position of ['HEADER', 'FOOTER', 'MOBILE'] as const) {
    const menu = await prisma.menu.upsert({ where: { position }, update: {}, create: { position } })
    await prisma.menuItem.deleteMany({ where: { menuId: menu.id } })
    await createMenuItems(menu.id, position === 'FOOTER' ? footerItems : headerItems)
  }

  // 8) Các trang được quản lý — xây lại section mỗi lần seed
  const featured = await prisma.doctor.findMany({
    where: { featured: true, active: true },
    orderBy: { priority: 'desc' },
    select: { id: true },
  })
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
      address: CONTACT.address,
      phone: CONTACT.phone,
      email: CONTACT.email,
      workingHours: CONTACT.hours,
      googleMapsEmbed: '',
      showForm: true,
    },
  }

  // 8a) TRANG CHỦ
  await buildPage(
    'trang-chu',
    {
      name: 'Trang chủ',
      description: 'Bệnh viện Nhi Hải Phòng - Sức khỏe trẻ thơ, sứ mệnh của chúng tôi.',
      seoTitle: 'Bệnh viện Nhi Hải Phòng',
      seoDesc: 'Khám, chữa bệnh và chăm sóc sức khỏe trẻ em tại Hải Phòng.',
    },
    [
      {
        type: 'announcement',
        config: {
          text: '📞 Cấp cứu 24/7 · Tổng đài đặt khám: 1900 6688',
          backgroundColor: '#e6f2ff',
          textColor: '#003366',
          link: '/lien-he',
          visible: true,
        },
      },
      {
        type: 'hero_slider',
        config: {
          height: 'full',
          overlayColor: '#003366',
          overlayOpacity: 50,
          autoplay: true,
          interval: 5,
          slides: [
            {
              id: 'slide-1',
              title: 'BỆNH VIỆN NHI HẢI PHÒNG',
              subtitle: 'Tận tâm · Chất lượng · Vì sức khỏe trẻ em thành phố Cảng',
              image: HERO.home,
              ctaLabel: 'Đặt lịch khám',
              ctaLink: '/lien-he',
            },
            {
              id: 'slide-2',
              title: 'Khám chữa bệnh chất lượng cao',
              subtitle: 'Trang thiết bị hiện đại, quy trình khám nhanh gọn, chuyên nghiệp',
              image: HERO.services,
              ctaLabel: 'Xem dịch vụ',
              ctaLink: '/dich-vu',
            },
            {
              id: 'slide-3',
              title: 'Đội ngũ chuyên gia hàng đầu',
              subtitle: 'Giáo sư, tiến sĩ, bác sĩ giàu kinh nghiệm về nhi khoa',
              image: HERO.about,
              ctaLabel: 'Gặp bác sĩ',
              ctaLink: '/chuyen-khoa',
            },
            {
              id: 'slide-4',
              title: 'Tiêm chủng an toàn cho bé',
              subtitle: 'Đầy đủ vaccine, khám sàng lọc kỹ lưỡng, theo dõi sau tiêm',
              image: HERO.parents,
              ctaLabel: 'Tìm hiểu thêm',
              ctaLink: '/dich-vu',
            },
          ],
        },
      },
      {
        type: 'service_grid',
        config: {
          title: 'Truy cập nhanh',
          columns: 4,
          items: [
            svc('clock', 'Thời gian làm việc', '/lien-he'),
            svc('stethoscope', 'Khám chất lượng cao', '/dich-vu'),
            svc('clipboard-list', 'Quy trình khám bệnh', '/cha-me-can-biet'),
            svc('syringe', 'Tiêm chủng vaccine', '/dich-vu'),
          ],
        },
      },
      {
        type: 'service_grid',
        config: {
          title: 'Dịch vụ nổi bật',
          columns: 3,
          items: [
            svc('stethoscope', 'Khám chất lượng cao', '/dich-vu'),
            svc('syringe', 'Tiêm chủng vaccine', '/dich-vu'),
            svc('clipboard-list', 'Khám sức khỏe tổng quát', '/dich-vu'),
            svc('beaker', 'Xét nghiệm', '/dich-vu'),
            svc('activity', 'Chẩn đoán hình ảnh', '/dich-vu'),
            svc('heart-pulse', 'Cấp cứu 24/7', '/lien-he'),
          ],
        },
      },
      {
        type: 'service_grid',
        config: {
          title: 'Chuyên khoa tiêu biểu',
          columns: 4,
          items: [
            svc('baby', 'Trung tâm Sơ sinh', '/chuyen-khoa'),
            svc('heart-pulse', 'Trung tâm Tim mạch', '/chuyen-khoa'),
            svc('activity', 'Trung tâm Hô hấp', '/chuyen-khoa'),
            svc('sparkles', 'Trung tâm Thần kinh', '/chuyen-khoa'),
            svc('beaker', 'Nội tiết - Chuyển hóa - Di truyền', '/chuyen-khoa'),
            svc('shield', 'Trung tâm Bệnh Nhiệt đới', '/chuyen-khoa'),
            svc('stethoscope', 'Khoa Ngoại tổng hợp', '/chuyen-khoa'),
            svc('clipboard-list', 'Khoa Thận - Lọc máu', '/chuyen-khoa'),
          ],
        },
      },
      {
        type: 'stats',
        config: {
          title: 'Những con số ấn tượng',
          items: [
            stat('40+', 'Năm hình thành & phát triển', 'calendar'),
            stat('100+', 'Bác sĩ, chuyên gia', 'users'),
            stat('1.500+', 'Lượt khám mỗi ngày', 'heart-pulse'),
            stat('5.000+', 'Ca phẫu thuật mỗi năm', 'activity'),
            stat('300+', 'Giường bệnh nội trú', 'clipboard-list'),
            stat('9', 'Chuyên khoa & trung tâm', 'stethoscope'),
          ],
        },
      },
      { type: 'team', config: { title: 'Đội ngũ chuyên gia', columns: 4, doctorIds: featuredIds } },
      {
        type: 'news_tabs',
        config: {
          title: 'Tin tức - Sự kiện',
          countPerTab: 4,
          tabs: [
            { id: 'tab-tin-tuc', label: 'Tin tức', categoryId: catByName.get('Tin tức') ?? null },
            { id: 'tab-suc-khoe', label: 'Y học thường thức', categoryId: catByName.get('Sức khỏe') ?? null },
            { id: 'tab-thong-bao', label: 'Thông báo', categoryId: catByName.get('Thông báo') ?? null },
            { id: 'tab-su-kien', label: 'Sự kiện', categoryId: catByName.get('Sự kiện') ?? null },
          ],
        },
      },
      {
        type: 'video',
        config: {
          title: 'Giới thiệu Bệnh viện Nhi Hải Phòng',
          // PLACEHOLDER: video demo (open-license). Admin thay bằng video giới thiệu thật của bệnh viện.
          videoUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
          thumbnail: '',
          autoplay: false,
        },
      },
      {
        type: 'testimonials',
        config: {
          title: 'Lời cảm ơn từ người bệnh',
          columns: 3,
          items: [
            {
              id: 't-1',
              quote:
                'Con tôi nhập viện trong tình trạng nặng nhưng đã được các bác sĩ và điều dưỡng chăm sóc rất tận tình. Gia đình vô cùng biết ơn tập thể y bác sĩ của bệnh viện.',
              author: 'Chị Nguyễn Thị H.',
              role: 'Phụ huynh bé 3 tuổi',
              avatar: '',
            },
            {
              id: 't-2',
              quote:
                'Quy trình khám nhanh gọn, đội ngũ nhân viên thân thiện và chu đáo. Tôi thực sự yên tâm khi đưa con đến khám tại đây.',
              author: 'Anh Trần Văn M.',
              role: 'Phụ huynh',
              avatar: '',
            },
            {
              id: 't-3',
              quote:
                'Cảm ơn khoa Sơ sinh đã tận tâm cứu chữa và chăm sóc cho cháu bé sinh non của gia đình. Chúc bệnh viện ngày càng phát triển.',
              author: 'Gia đình bé sơ sinh',
              role: 'Người nhà bệnh nhi',
              avatar: '',
            },
          ],
        },
      },
      { type: 'gallery', config: { title: 'Thư viện ảnh', columns: 3, images: GALLERY } },
      {
        type: 'faq',
        config: {
          title: 'Câu hỏi thường gặp',
          items: [
            faqItem('Làm thế nào để đặt lịch khám?', 'Quý phụ huynh có thể gọi tổng đài 1900 6688, đặt qua website hoặc đến trực tiếp quầy tiếp đón của bệnh viện để được hướng dẫn.'),
            faqItem('Bệnh viện làm việc vào khung giờ nào?', 'Giờ hành chính từ 7h00 đến 16h30 (Thứ 2 - Thứ 6). Khoa Cấp cứu tiếp nhận bệnh nhi 24/7 tất cả các ngày trong tuần.'),
            faqItem('Bệnh viện có tiếp nhận bảo hiểm y tế không?', 'Có. Quý phụ huynh vui lòng mang theo thẻ BHYT của trẻ và giấy tờ tùy thân khi đến khám để được hưởng đầy đủ quyền lợi.'),
            faqItem('Cần chuẩn bị gì khi đưa trẻ đi khám?', 'Nên mang theo sổ khám bệnh, đơn thuốc cũ, kết quả xét nghiệm trước đó (nếu có) và thẻ BHYT để bác sĩ có đầy đủ thông tin.'),
          ],
        },
      },
      contactSection,
    ],
  )

  // 8b) CHUYÊN KHOA
  await buildPage(
    'chuyen-khoa',
    { name: 'Chuyên khoa', description: 'Hệ thống chuyên khoa và trung tâm của Bệnh viện Nhi Hải Phòng.', seoTitle: 'Chuyên khoa - Bệnh viện Nhi Hải Phòng' },
    [
      {
        type: 'hero',
        config: {
          title: 'Chuyên khoa & Trung tâm',
          subtitle: 'Hệ thống chuyên khoa toàn diện, đáp ứng mọi nhu cầu chăm sóc sức khỏe trẻ em',
          backgroundImage: HERO.specialties,
          overlayColor: '#003366',
          overlayOpacity: 50,
          height: 'md',
          cta1Label: 'Đặt lịch khám',
          cta1Link: '/lien-he',
          cta2Label: '',
          cta2Link: '',
        },
      },
      {
        type: 'service_grid',
        config: {
          title: 'Các chuyên khoa tiêu biểu',
          columns: 3,
          items: [
            svc('baby', 'Trung tâm Sơ sinh', ''),
            svc('heart-pulse', 'Trung tâm Tim mạch', ''),
            svc('activity', 'Trung tâm Hô hấp', ''),
            svc('sparkles', 'Trung tâm Thần kinh', ''),
            svc('beaker', 'Nội tiết - Chuyển hóa - Di truyền', ''),
            svc('shield', 'Trung tâm Bệnh Nhiệt đới', ''),
            svc('stethoscope', 'Khoa Ngoại tổng hợp', ''),
            svc('clipboard-list', 'Khoa Thận - Lọc máu', ''),
            svc('smile', 'Nhi khoa tổng quát', ''),
          ],
        },
      },
      { type: 'team', config: { title: 'Đội ngũ bác sĩ chuyên khoa', columns: 4, doctorIds: allActiveIds } },
      { type: 'news', config: { title: 'Tin chuyên môn', count: 3, categoryId: null, showViewAll: true } },
    ],
  )

  // 8b-2) GIỚI THIỆU · Ban lãnh đạo
  await buildPage(
    'gioi-thieu-ban-lanh-dao',
    { name: 'Ban lãnh đạo', description: 'Ban lãnh đạo và đội ngũ chuyên gia của Bệnh viện Nhi Hải Phòng.', seoTitle: 'Ban lãnh đạo - Bệnh viện Nhi Hải Phòng' },
    [
      {
        type: 'hero',
        config: {
          title: 'Ban lãnh đạo',
          subtitle: 'Những người dẫn dắt bằng tâm huyết và trách nhiệm vì sức khỏe trẻ em',
          backgroundImage: HERO.about,
          overlayColor: '#003366',
          overlayOpacity: 50,
          height: 'sm',
          cta1Label: '', cta1Link: '', cta2Label: '', cta2Link: '',
        },
      },
      {
        type: 'text_image',
        config: {
          title: 'Đội ngũ lãnh đạo tận tâm',
          content: para(
            'Ban lãnh đạo Bệnh viện Nhi Hải Phòng gồm những giáo sư, tiến sĩ, bác sĩ đầu ngành, giàu kinh nghiệm quản lý và chuyên môn.',
            'Với tinh thần trách nhiệm cao, ban lãnh đạo luôn định hướng phát triển bệnh viện theo hướng hiện đại, chuyên nghiệp và lấy người bệnh làm trung tâm.',
          ),
          image: img('1551190822-a9333d879b1f', 900, 700),
          imagePosition: 'left',
          buttonLabel: '', buttonLink: '',
        },
      },
      { type: 'team', config: { title: 'Ban Giám đốc & Trưởng các trung tâm', columns: 4, doctorIds: featuredIds } },
    ],
  )

  // 8b-3) GIỚI THIỆU · Cơ cấu tổ chức
  await buildPage(
    'gioi-thieu-co-cau',
    { name: 'Cơ cấu tổ chức', description: 'Cơ cấu tổ chức các khoa, phòng, trung tâm của Bệnh viện Nhi Hải Phòng.', seoTitle: 'Cơ cấu tổ chức - Bệnh viện Nhi Hải Phòng' },
    [
      {
        type: 'hero',
        config: {
          title: 'Cơ cấu tổ chức',
          subtitle: 'Hệ thống khoa, phòng và trung tâm chuyên sâu',
          backgroundImage: HERO.specialties,
          overlayColor: '#003366',
          overlayOpacity: 50,
          height: 'sm',
          cta1Label: '', cta1Link: '', cta2Label: '', cta2Link: '',
        },
      },
      {
        type: 'text_image',
        config: {
          title: 'Mô hình tổ chức chuyên sâu',
          content: para(
            'Bệnh viện được tổ chức thành các trung tâm và khoa chuyên sâu, phối hợp chặt chẽ nhằm mang lại dịch vụ chăm sóc toàn diện cho trẻ em.',
            'Mỗi đơn vị đều được trang bị nhân lực và thiết bị phù hợp, bảo đảm chất lượng điều trị và sự an toàn cho người bệnh.',
          ),
          image: img('1519494026892-80bbd2d6fd0d', 900, 700),
          imagePosition: 'right',
          buttonLabel: 'Xem chuyên khoa', buttonLink: '/chuyen-khoa',
        },
      },
      {
        type: 'service_grid',
        config: {
          title: 'Các khoa, phòng, trung tâm',
          columns: 3,
          items: [
            svc('baby', 'Trung tâm Sơ sinh', '/chuyen-khoa'),
            svc('heart-pulse', 'Trung tâm Tim mạch', '/chuyen-khoa'),
            svc('activity', 'Trung tâm Hô hấp', '/chuyen-khoa'),
            svc('sparkles', 'Trung tâm Thần kinh', '/chuyen-khoa'),
            svc('beaker', 'Nội tiết - Chuyển hóa - Di truyền', '/chuyen-khoa'),
            svc('shield', 'Trung tâm Bệnh Nhiệt đới', '/chuyen-khoa'),
            svc('stethoscope', 'Khoa Ngoại tổng hợp', '/chuyen-khoa'),
            svc('clipboard-list', 'Khoa Thận - Lọc máu', '/chuyen-khoa'),
            svc('smile', 'Nhi khoa tổng quát', '/chuyen-khoa'),
          ],
        },
      },
    ],
  )

  // 8c) CHA MẸ CẦN BIẾT
  await buildPage(
    'cha-me-can-biet',
    { name: 'Cha mẹ cần biết', description: 'Cẩm nang chăm sóc sức khỏe và nuôi dạy trẻ dành cho cha mẹ.', seoTitle: 'Cha mẹ cần biết - Bệnh viện Nhi Hải Phòng' },
    [
      {
        type: 'hero',
        config: {
          title: 'Cha mẹ cần biết',
          subtitle: 'Cẩm nang chăm sóc sức khỏe và đồng hành cùng con yêu',
          backgroundImage: HERO.parents,
          overlayColor: '#003366',
          overlayOpacity: 45,
          height: 'md',
          cta1Label: '',
          cta1Link: '',
          cta2Label: '',
          cta2Link: '',
        },
      },
      {
        type: 'text_image',
        config: {
          title: 'Đồng hành cùng cha mẹ chăm sóc con',
          content: para(
            'Mỗi giai đoạn phát triển của trẻ đều cần sự quan tâm và hiểu biết đúng đắn từ cha mẹ. Bệnh viện Nhi Hải Phòng mong muốn trở thành người bạn đồng hành đáng tin cậy trên hành trình nuôi dạy con.',
            'Chuyên mục “Cha mẹ cần biết” tổng hợp những kiến thức thiết thực về dinh dưỡng, tiêm chủng, phòng bệnh và cách xử trí khi trẻ ốm, giúp cha mẹ tự tin chăm sóc con mỗi ngày.',
          ),
          image: img('1476703993599-0035a21b17a9', 900, 700),
          imagePosition: 'right',
          buttonLabel: 'Xem tin sức khỏe',
          buttonLink: '/tin-tuc',
        },
      },
      {
        type: 'faq',
        config: {
          title: 'Những câu hỏi cha mẹ hay gặp',
          items: [
            faqItem('Khi nào cần đưa trẻ đi khám ngay?', 'Nên đưa trẻ đến viện ngay khi trẻ sốt cao khó hạ, co giật, khó thở, li bì, bỏ bú/bỏ ăn, nôn nhiều hoặc có dấu hiệu mất nước.'),
            faqItem('Lịch tiêm chủng cho trẻ như thế nào?', 'Trẻ cần được tiêm chủng đầy đủ, đúng lịch theo khuyến cáo. Phòng tiêm chủng của bệnh viện sẽ tư vấn lịch tiêm phù hợp với từng bé.'),
            faqItem('Làm sao để trẻ ăn ngon, tăng cân tốt?', 'Cha mẹ nên xây dựng chế độ ăn cân đối đủ 4 nhóm chất, cho trẻ vận động hợp lý và khám dinh dưỡng định kỳ khi cần.'),
          ],
        },
      },
      { type: 'news', config: { title: 'Kiến thức sức khỏe cho bé', count: 6, categoryId: null, showViewAll: true } },
    ],
  )

  // 8d) LIÊN HỆ
  await buildPage(
    'lien-he',
    { name: 'Liên hệ', description: 'Thông tin liên hệ và đặt lịch khám tại Bệnh viện Nhi Hải Phòng.', seoTitle: 'Liên hệ - Bệnh viện Nhi Hải Phòng' },
    [
      {
        type: 'hero',
        config: {
          title: 'Liên hệ với chúng tôi',
          subtitle: 'Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ quý phụ huynh',
          backgroundImage: HERO.contact,
          overlayColor: '#003366',
          overlayOpacity: 50,
          height: 'sm',
          cta1Label: '',
          cta1Link: '',
          cta2Label: '',
          cta2Link: '',
        },
      },
      contactSection,
      { type: 'gallery', config: { title: 'Hình ảnh bệnh viện', columns: 3, images: GALLERY.slice(0, 3) } },
    ],
  )

  // 8e) DỊCH VỤ — do admin tự dựng, chỉ chuyển sang PUBLISHED (không đụng section)
  const dichVu = await prisma.page.findUnique({ where: { slug: 'dich-vu' } })
  if (dichVu && dichVu.status !== 'PUBLISHED') {
    await prisma.page.update({ where: { slug: 'dich-vu' }, data: { status: 'PUBLISHED' } })
  }

  console.log('✅ Seed nội dung đầy đủ thành công!')
  console.log(`   - ${DOCTORS.length} bác sĩ (${featuredIds.length} nổi bật), ${POSTS.length} bài viết, ${SPECIALTIES.length} chuyên khoa`)
  console.log('   - Menu HEADER/MOBILE có menu con 2 cấp (Giới thiệu, Tin tức, Cha mẹ cần biết)')
  console.log('   - Trang: trang-chu, chuyen-khoa, cha-me-can-biet, lien-he, gioi-thieu-ban-lanh-dao, gioi-thieu-co-cau (đã dựng lại) · gioi-thieu, dich-vu (giữ nguyên)')
}

main()
  .catch((err) => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
