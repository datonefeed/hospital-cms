'use client'

import {
  LogIn,
  LayoutDashboard,
  FilePlus2,
  Type,
  ImagePlus,
  FolderTree,
  Star,
  Send,
  Menu as MenuIcon,
  Globe,
  Stethoscope,
  Image as ImageIcon,
  Settings,
  User,
  Lightbulb,
  AlertTriangle,
  Info,
  Printer,
  type LucideIcon,
} from 'lucide-react'

type Note = { type: 'tip' | 'warn' | 'info'; text: React.ReactNode }

interface GuideSection {
  id: string
  icon: LucideIcon
  title: string
  intro?: React.ReactNode
  image?: string
  imageAlt?: string
  steps?: React.ReactNode[]
  notes?: Note[]
}

const IMG = (name: string) => `/uploads/huong-dan/${name}.png`

const SECTIONS: GuideSection[] = [
  {
    id: 'dang-nhap',
    icon: LogIn,
    title: 'Đăng nhập trang quản trị',
    intro: (
      <>
        Mở trình duyệt và truy cập địa chỉ quản trị của website (ví dụ{' '}
        <code className="rounded bg-gray-100 px-1">benhviennhihaiduong.vn/login</code>).
      </>
    ),
    image: IMG('step-1-dang-nhap'),
    steps: [
      <>Nhập <strong>Email</strong> tài khoản được cấp.</>,
      <>Nhập <strong>Mật khẩu</strong>. Nhấn biểu tượng con mắt để xem lại mật khẩu vừa gõ.</>,
      <>Nhấn <strong>“Đăng nhập”</strong> để vào trang quản trị.</>,
    ],
    notes: [
      { type: 'tip', text: 'Nên đổi mật khẩu mặc định ngay sau lần đăng nhập đầu tiên (mục “Tài khoản”).' },
    ],
  },
  {
    id: 'man-hinh-quan-tri',
    icon: LayoutDashboard,
    title: 'Màn hình quản trị & menu bên trái',
    intro: 'Sau khi đăng nhập, cột bên trái là nơi đi tới tất cả các mục quản lý. Hãy nhớ 3 mục hay dùng nhất:',
    image: IMG('step-2-menu-trai'),
    steps: [
      <><strong>Bài viết / Tin tức</strong> — nơi viết, đăng và sửa tin tức, thông báo, sự kiện.</>,
      <><strong>Menu &amp; Điều hướng</strong> — nơi sắp xếp thanh menu hiển thị trên đầu website.</>,
      <><strong>Hướng dẫn sử dụng</strong> — chính là trang bạn đang đọc, có thể mở lại bất cứ lúc nào.</>,
    ],
    notes: [
      { type: 'info', text: 'Mọi thay đổi chỉ hiện ra website công khai khi nội dung ở trạng thái “Xuất bản/Đã đăng”. Có thể mở website ở tab khác để xem kết quả (nhấn Ctrl+F5 để tải mới).' },
    ],
  },
  {
    id: 'viet-bai',
    icon: FilePlus2,
    title: 'Viết một bài viết mới',
    intro: 'Vào “Bài viết / Tin tức”, sau đó bấm nút thêm bài ở góc trên bên phải.',
    image: IMG('step-3-them-bai'),
    steps: [
      <>Nhấn <strong>“Thêm bài viết”</strong> để mở trình soạn thảo.</>,
    ],
    notes: [
      { type: 'info', text: 'Trong danh sách này, bấm vào một bài đã có để mở ra sửa lại; mỗi bài có nút sửa/xóa ở cột thao tác.' },
    ],
  },
  {
    id: 'trinh-soan-thao',
    icon: Type,
    title: 'Trình soạn thảo: tiêu đề & nội dung',
    image: IMG('step-4-soan-thao'),
    steps: [
      <>Nhập <strong>tiêu đề bài viết</strong> (dòng chữ lớn trên cùng).</>,
      <>Dùng <strong>thanh công cụ</strong> để định dạng chữ (in đậm, nghiêng, tiêu đề, danh sách…).</>,
      <>Gõ <strong>nội dung</strong> vào khung soạn thảo bên dưới, giống như soạn Word.</>,
      <>Khung <strong>bên phải</strong> là nơi cài đặt: xuất bản, ảnh đại diện, chuyên mục, ưu tiên hiển thị…</>,
    ],
  },
  {
    id: 'kieu-chu',
    icon: Type,
    title: 'Chọn kiểu chữ (phông), cỡ chữ và màu chữ',
    intro: (
      <>
        Bôi đen (chọn) đoạn chữ cần đổi, rồi dùng thanh công cụ. Có thể chọn các phông quen thuộc như trong Word:
        Times New Roman, Tahoma, Arial, Verdana…
      </>
    ),
    image: IMG('step-5-phong-chu'),
    steps: [
      <><strong>Kiểu chữ</strong> — chọn phông chữ (Times New Roman, Tahoma, Arial…). Chọn “Kiểu chữ (mặc định)” để trở về phông chuẩn.</>,
      <><strong>Cỡ chữ</strong> — chọn Nhỏ / Vừa / Lớn / Rất lớn.</>,
      <><strong>Màu chữ</strong> — bấm một ô màu để đổi màu; bấm “Xóa” để bỏ màu.</>,
    ],
    notes: [
      { type: 'tip', text: 'Muốn cả đoạn cùng một phông: bôi đen hết đoạn rồi mới chọn kiểu chữ. Nên dùng thống nhất 1–2 phông cho toàn bài để đẹp và dễ đọc.' },
    ],
  },
  {
    id: 'chen-anh',
    icon: ImagePlus,
    title: 'Chèn ảnh và video vào bài',
    image: IMG('step-6-chen-anh'),
    steps: [
      <><strong>Chèn ảnh</strong> — tải ảnh từ máy tính lên và chèn vào vị trí con trỏ.</>,
      <><strong>Tải video</strong> — tải tệp video từ máy lên (phát trực tiếp trong bài).</>,
      <><strong>Nhúng video YouTube</strong> — dán đường link YouTube để chèn video.</>,
    ],
    notes: [
      { type: 'tip', text: 'Có thể COPY ảnh từ nơi khác (màn hình, Word, web) rồi dán thẳng (Ctrl+V) vào bài — ảnh sẽ tự được tải lên.' },
      { type: 'info', text: 'Bấm vào ảnh trong bài để hiện các nút: kéo góc để phóng to/thu nhỏ, nút ⬆⬇ để chuyển ảnh lên/xuống, nút ✕ để xóa; trên thanh công cụ có thêm nút căn trái/giữa/phải và cỡ 25–100%.' },
    ],
  },
  {
    id: 'chuyen-muc',
    icon: FolderTree,
    title: 'Chọn và thêm Chuyên mục cho bài',
    intro: 'Ở khung bên phải trình soạn thảo, phần “Chuyên mục” dùng để xếp bài vào đúng nhóm (Thông báo, Sự kiện, Tuyển dụng…).',
    image: IMG('step-7-chuyen-muc'),
    steps: [
      <>Gõ tên chuyên mục mới vào ô <strong>“Tên chuyên mục mới…”</strong>.</>,
      <>Nhấn <strong>“＋ Thêm”</strong> — chuyên mục mới xuất hiện ngay và được tự chọn cho bài.</>,
      <>Hoặc <strong>tích chọn</strong> một chuyên mục đã có trong danh sách. Di chuột vào một mục sẽ hiện nút ✕ để xóa mục đó.</>,
    ],
    notes: [
      {
        type: 'warn',
        text: (
          <>
            <strong>Lưu ý quan trọng:</strong> “Chuyên mục” của bài viết được thêm <strong>tại đây</strong>, không phải ở
            mục “Menu &amp; Điều hướng”. Thêm một mục vào Menu chỉ tạo liên kết trên thanh điều hướng của website, <strong>không</strong>{' '}
            tự tạo Chuyên mục để chọn khi đăng bài.
          </>
        ),
      },
    ],
  },
  {
    id: 'uu-tien',
    icon: Star,
    title: 'Ưu tiên hiển thị: Ghim, Nổi bật, Banner',
    intro: 'Cũng ở khung bên phải, phần “Ưu tiên hiển thị” giúp đẩy một bài quan trọng lên vị trí nổi bật.',
    image: IMG('step-8-uu-tien'),
    steps: [
      <><strong>Ghim lên đầu danh sách tin</strong> — bài luôn nằm đầu mục Tin tức, kèm nhãn “Nổi bật”.</>,
      <><strong>Bài viết nổi bật</strong> — dùng bài này làm bài LỚN (chính) trong khối “Tin nổi bật” ở trang chủ.</>,
      <><strong>Đưa lên banner trang chủ</strong> — hiện bài trên banner đầu trang chủ tới hết ngày đã chọn, sau đó tự ẩn.</>,
    ],
    notes: [
      { type: 'warn', text: 'Khi bật “Đưa lên banner”, nhớ chọn Ảnh đại diện cho bài — banner sẽ dùng đúng ảnh đó.' },
    ],
  },
  {
    id: 'xuat-ban',
    icon: Send,
    title: 'Xuất bản ngay hoặc hẹn giờ đăng',
    intro: 'Phần “Xuất bản” ở đầu khung bên phải quyết định bài được đăng lúc nào.',
    image: IMG('step-9-xuat-ban'),
    steps: [
      <>
        Ô <strong>Trạng thái</strong>: chọn <strong>“Đã đăng”</strong> để đăng ngay, <strong>“Nháp”</strong> để lưu tạm chưa hiện,
        hoặc <strong>“Lên lịch”</strong> để hẹn giờ (chọn “Lên lịch” sẽ hiện ô Ngày &amp; Giờ đăng).
      </>,
      <>Nhấn <strong>“Đăng bài”</strong> để lưu. Nút <strong>“Lưu nháp”</strong> và <strong>“Xem trước”</strong> nằm ở góc trên.</>,
    ],
    notes: [
      { type: 'info', text: 'Với “Lên lịch”, bài sẽ tự động hiển thị công khai đúng ngày giờ đã hẹn — không cần thao tác lại.' },
    ],
  },
  {
    id: 'menu',
    icon: MenuIcon,
    title: 'Menu & Điều hướng (thanh menu website)',
    intro: 'Đây là nơi sắp xếp thanh menu hiển thị trên đầu website (Trang chủ, Giới thiệu, Chuyên khoa, Tin tức…).',
    image: IMG('step-10-menu'),
    steps: [
      <>Nhấn <strong>“＋ Thêm mục menu”</strong> để tạo mục mới; mỗi mục có thể trỏ tới một trang, một bài viết hoặc liên kết ngoài.</>,
      <>Kéo-thả để <strong>sắp xếp thứ tự</strong>; thả một mục vào <strong>giữa</strong> mục khác để tạo <strong>menu con</strong> (dropdown).</>,
      <>Bấm biểu tượng bút để <strong>sửa</strong>, thùng rác để <strong>xóa</strong> một mục.</>,
    ],
    notes: [
      {
        type: 'warn',
        text: (
          <>
            Menu này <strong>khác</strong> với “Chuyên mục” của bài viết. Menu là thanh điều hướng của website; Chuyên mục là
            nhóm để phân loại bài (thêm ở bước <a href="#chuyen-muc" className="text-primary underline">Chọn và thêm Chuyên mục</a>).
          </>
        ),
      },
    ],
  },
  {
    id: 'cac-muc-khac',
    icon: Globe,
    title: 'Các mục quản lý khác (tóm tắt nhanh)',
    steps: [
      <><Globe size={15} className="mr-1 inline text-primary" /><strong>Quản lý Landing Page</strong>: dựng/sửa nội dung các trang (Trang chủ, Giới thiệu, Dịch vụ…) bằng cách kéo-thả các khối rồi chỉnh ở cột phải. Nhớ đặt trạng thái “Xuất bản”.</>,
      <><Stethoscope size={15} className="mr-1 inline text-primary" /><strong>Đội ngũ Bác sĩ</strong>: thêm bác sĩ (họ tên, chức danh, chuyên khoa, ảnh chân dung). Bật “Nổi bật” để hiện ở trang chủ.</>,
      <><ImageIcon size={15} className="mr-1 inline text-primary" /><strong>Thư viện Media</strong>: kho ảnh/video lưu trên máy chủ. Xóa ảnh ở đây sẽ xóa luôn file trên máy chủ.</>,
      <><Settings size={15} className="mr-1 inline text-primary" /><strong>Cài đặt website</strong>: tên bệnh viện, logo, favicon, màu chủ đạo, phông chữ, SEO, mạng xã hội, chân trang. Nhớ “Lưu” ở từng thẻ.</>,
      <><User size={15} className="mr-1 inline text-primary" /><strong>Tài khoản</strong>: đổi mật khẩu, cập nhật thông tin, thêm người dùng và phân quyền.</>,
    ],
    notes: [
      { type: 'tip', text: 'Logo/favicon nên là ảnh vuông (ví dụ 512×512). Đổi favicon xong chưa thấy thì nhấn Ctrl+F5 (trình duyệt lưu favicon khá lâu).' },
    ],
  },
]

const NOTE_STYLE: Record<Note['type'], { icon: LucideIcon; box: string; iconColor: string }> = {
  tip: { icon: Lightbulb, box: 'bg-amber-50 text-amber-800', iconColor: 'text-amber-500' },
  warn: { icon: AlertTriangle, box: 'bg-red-50 text-red-800', iconColor: 'text-red-500' },
  info: { icon: Info, box: 'bg-blue-50 text-blue-800', iconColor: 'text-blue-500' },
}

export default function AdminGuidePage() {
  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Hướng dẫn sử dụng</h1>
          <p className="mt-1 text-sm text-gray-500">
            Hướng dẫn từng bước có hình minh họa cách quản lý nội dung website Bệnh viện Nhi Hải Dương.
            Các vòng tròn đỏ ①②③ trên ảnh tương ứng với các bước bên dưới mỗi ảnh.
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="hidden shrink-0 items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 sm:flex print:hidden"
        >
          <Printer size={16} /> In / Lưu PDF
        </button>
      </div>

      {/* Mục lục */}
      <nav className="mb-8 rounded-lg border border-gray-200 bg-white p-4 print:hidden">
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
                <Icon size={16} className="shrink-0 text-primary" />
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
              className="scroll-mt-6 break-inside-avoid rounded-lg border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Icon size={20} />
                </div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {i + 1}. {s.title}
                </h2>
              </div>

              {s.intro && <p className="mb-3 text-sm text-gray-600">{s.intro}</p>}

              {s.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={s.image}
                  alt={s.imageAlt || s.title}
                  className="mb-4 w-full rounded-lg border border-gray-200 shadow-sm"
                />
              )}

              {s.steps && (
                <ol className="list-decimal space-y-2 pl-5 text-sm text-gray-700 marker:font-semibold marker:text-primary">
                  {s.steps.map((step, idx) => (
                    <li key={idx} className="pl-1">
                      {step}
                    </li>
                  ))}
                </ol>
              )}

              {s.notes?.map((note, idx) => {
                const NS = NOTE_STYLE[note.type]
                const NIcon = NS.icon
                return (
                  <div key={idx} className={`mt-4 flex items-start gap-2 rounded-md p-3 text-sm ${NS.box}`}>
                    <NIcon size={16} className={`mt-0.5 shrink-0 ${NS.iconColor}`} />
                    <span>{note.text}</span>
                  </div>
                )
              })}
            </section>
          )
        })}
      </div>

      <p className="mt-8 text-center text-xs text-gray-400 print:hidden">
        Cần hỗ trợ thêm, vui lòng liên hệ đơn vị phát triển website.
      </p>
    </div>
  )
}
