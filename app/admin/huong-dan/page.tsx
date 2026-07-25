import {
  LayoutDashboard,
  Globe,
  FileText,
  Inbox,
  Stethoscope,
  Image as ImageIcon,
  Menu as MenuIcon,
  Settings,
  User,
  Lightbulb,
  type LucideIcon,
} from 'lucide-react'

interface GuideSection {
  id: string
  icon: LucideIcon
  title: string
  intro?: string
  steps: string[]
  tip?: string
}

const SECTIONS: GuideSection[] = [
  {
    id: 'tong-quan',
    icon: LayoutDashboard,
    title: 'Tổng quan',
    intro:
      'Đây là trang quản trị website. Cột bên trái là các mục quản lý. Sau khi chỉnh sửa ở bất kỳ mục nào, luôn nhớ nhấn nút "Lưu".',
    steps: [
      'Menu bên trái: Quản lý Landing Page, Bài viết, Đăng ký & Góp ý, Đội ngũ Bác sĩ, Thư viện Media, Menu, Cài đặt, Tài khoản.',
      'Thay đổi chỉ hiển thị ra trang công khai khi nội dung ở trạng thái "Xuất bản".',
      'Có thể mở website công khai ở một tab khác để xem kết quả sau khi lưu (nhấn Ctrl+F5 để tải mới).',
    ],
  },
  {
    id: 'trang',
    icon: Globe,
    title: 'Quản lý trang (Page Builder)',
    intro: 'Dùng để dựng và chỉnh nội dung các trang: Trang chủ, Giới thiệu, Dịch vụ, Chuyên khoa, Liên hệ...',
    steps: [
      'Vào "Quản lý Landing Page" → chọn trang → nhấn "Chỉnh sửa" để mở Page Builder.',
      'Kéo một thành phần từ cột trái (Hero Banner, Slider, Dịch vụ, Tin tức, Đội ngũ, Thư viện ảnh, Video, Lời cảm ơn, FAQ, Liên hệ...) thả vào khu vực giữa.',
      'Nhấn vào một thành phần để chỉnh nội dung ở cột bên phải (chữ, ảnh, màu, liên kết...).',
      'Kéo thả để sắp xếp lại thứ tự; dùng biểu tượng thùng rác để xóa thành phần.',
      'Nhấn "Lưu". Đặt trạng thái trang là "Xuất bản" để hiển thị công khai.',
    ],
    tip: 'Muốn thêm trang mới: vào "Quản lý Landing Page" → "Tạo trang" và chọn một mẫu có sẵn để đỡ mất công.',
  },
  {
    id: 'bai-viet',
    icon: FileText,
    title: 'Bài viết / Tin tức',
    steps: [
      'Vào "Bài viết / Tin tức" → "Thêm bài viết".',
      'Nhập tiêu đề, nội dung (trình soạn thảo chèn được ảnh, tiêu đề, danh sách...), tóm tắt và ảnh đại diện.',
      'Chọn Chuyên mục (Hoạt động bệnh viện, Y học thường thức, Thông báo...) và điền phần SEO nếu cần.',
      'Chọn trạng thái "Xuất bản" rồi Lưu. Bài sẽ tự hiển thị ở trang Tin tức và các khối tin trên trang chủ.',
    ],
    tip: 'Muốn sửa bài đã đăng: mở lại bài trong danh sách, chỉnh rồi Lưu.',
  },
  {
    id: 'dang-ky-gop-y',
    icon: Inbox,
    title: 'Đăng ký & Góp ý',
    intro: 'Nơi nhận thông tin khách gửi từ nút "Đăng ký khám" và "Góp ý" nổi bên phải website.',
    steps: [
      'Vào "Đăng ký & Góp ý" để xem danh sách khách gửi.',
      'Lọc theo loại (Đăng ký khám / Góp ý) hoặc trạng thái "Chưa xử lý".',
      'Nhấn dấu tích để đánh dấu "Đã xử lý"; nhấn thùng rác để xóa.',
    ],
  },
  {
    id: 'bac-si',
    icon: Stethoscope,
    title: 'Đội ngũ Bác sĩ',
    steps: [
      'Vào "Đội ngũ Bác sĩ" → "Thêm bác sĩ".',
      'Nhập họ tên, học vị/chức danh, chuyên khoa, ảnh chân dung, học vấn, kinh nghiệm và lịch khám.',
      'Bật "Nổi bật" để bác sĩ hiển thị trong khối Đội ngũ ở trang chủ.',
      'Nhấn Lưu.',
    ],
    tip: 'Ảnh bác sĩ nên là ảnh chân dung, tỉ lệ gần vuông để hiển thị đẹp.',
  },
  {
    id: 'media',
    icon: ImageIcon,
    title: 'Thư viện Media (ảnh, video)',
    intro: 'Ảnh/video được lưu trực tiếp trên máy chủ bệnh viện (không dùng dịch vụ ngoài).',
    steps: [
      'Vào "Thư viện Media" → kéo file vào hoặc nhấn để chọn từ máy tính.',
      'Khi chỉnh ảnh trong Page Builder/bài viết, nhấn "Chọn ảnh" để lấy ảnh từ thư viện hoặc tải mới.',
      'Xóa một ảnh trong thư viện sẽ xóa luôn file trên máy chủ.',
    ],
    tip: 'Nên đặt tên file ảnh dễ hiểu và nén ảnh trước khi tải để trang tải nhanh hơn.',
  },
  {
    id: 'menu',
    icon: MenuIcon,
    title: 'Menu & Điều hướng',
    steps: [
      'Vào "Menu & Điều hướng".',
      'Kéo-thả các mục để sắp xếp thứ tự.',
      'Thả một mục vào bên trong mục khác để tạo menu con (dropdown).',
      'Mỗi mục có thể trỏ tới: một trang, một bài viết, hoặc liên kết ngoài.',
      'Nhấn Lưu.',
    ],
  },
  {
    id: 'cai-dat',
    icon: Settings,
    title: 'Cài đặt website',
    intro: 'Gồm nhiều thẻ; nhớ nhấn "Lưu" ở từng thẻ sau khi chỉnh.',
    steps: [
      'Thông tin chung: tên bệnh viện, slogan, mô tả, logo, favicon (biểu tượng tab trình duyệt), địa chỉ, điện thoại, email.',
      'Giao diện: đổi Màu chủ đạo, Màu phụ, Font chữ, Bo góc — thay đổi áp dụng cho toàn website.',
      'SEO & Analytics: tiêu đề/mô tả SEO, mã Google Analytics (đo lượt truy cập), mã xác minh Google Search Console.',
      'Mạng xã hội: dán link Facebook, YouTube, Zalo... để hiện ở chân trang và nút liên hệ nhanh.',
      'Chân trang (Footer): dòng bản quyền và bật/tắt các khối.',
    ],
    tip: 'Favicon và logo nên là ảnh vuông (ví dụ 512×512). Đổi favicon xong nếu chưa thấy, nhấn Ctrl+F5 (trình duyệt lưu favicon khá lâu).',
  },
  {
    id: 'tai-khoan',
    icon: User,
    title: 'Tài khoản & bảo mật',
    steps: [
      'Vào "Tài khoản" để đổi mật khẩu và cập nhật thông tin cá nhân.',
      'Quản trị viên có thể thêm người dùng mới và phân quyền theo từng mục.',
      'Nên đổi mật khẩu mặc định ngay sau khi nhận bàn giao.',
    ],
  },
]

export default function AdminGuidePage() {
  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Hướng dẫn sử dụng</h1>
        <p className="text-sm text-gray-500 mt-1">
          Hướng dẫn nhanh cách quản lý nội dung website Bệnh viện Nhi Trung ương.
        </p>
      </div>

      {/* Mục lục */}
      <nav className="mb-8 rounded-lg border border-gray-200 bg-white p-4">
        <p className="mb-3 text-sm font-semibold text-gray-700">Nội dung</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {SECTIONS.map((s, i) => {
            const Icon = s.icon
            return (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-primary/5 hover:text-primary"
              >
                <Icon size={16} className="text-primary" />
                <span>
                  {i + 1}. {s.title}
                </span>
              </a>
            )
          })}
        </div>
      </nav>

      {/* Các phần hướng dẫn */}
      <div className="space-y-6">
        {SECTIONS.map((s, i) => {
          const Icon = s.icon
          return (
            <section
              key={s.id}
              id={s.id}
              className="scroll-mt-6 rounded-lg border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Icon size={20} />
                </div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {i + 1}. {s.title}
                </h2>
              </div>

              {s.intro && <p className="mb-3 text-sm text-gray-600">{s.intro}</p>}

              <ol className="list-decimal space-y-2 pl-5 text-sm text-gray-700 marker:text-primary marker:font-semibold">
                {s.steps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>

              {s.tip && (
                <div className="mt-4 flex items-start gap-2 rounded-md bg-amber-50 p-3 text-sm text-amber-800">
                  <Lightbulb size={16} className="mt-0.5 flex-shrink-0" />
                  <span>
                    <strong>Mẹo:</strong> {s.tip}
                  </span>
                </div>
              )}
            </section>
          )
        })}
      </div>

      <p className="mt-8 text-center text-xs text-gray-400">
        Cần hỗ trợ thêm, vui lòng liên hệ đơn vị phát triển website.
      </p>
    </div>
  )
}
