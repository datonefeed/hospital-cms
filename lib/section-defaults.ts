import type { SectionType } from '@/types'

/**
 * Config mặc định khi thêm section mới trong Page Builder, khớp đúng shape mục 6 tài liệu.
 * Dùng chung bởi section-library.tsx (lúc thêm mới) và property-editor.tsx (lúc chuẩn hoá config cũ/thiếu field).
 */
export function getDefaultSectionConfig(type: SectionType): Record<string, any> {
  switch (type) {
    case 'hero':
      return {
        title: 'Tiêu đề chính',
        subtitle: 'Mô tả ngắn gọn, thu hút',
        backgroundImage: '',
        overlayColor: '#003366',
        overlayOpacity: 50,
        height: 'lg',
        cta1Label: 'Tìm hiểu thêm',
        cta1Link: '',
        cta2Label: '',
        cta2Link: '',
      }
    case 'text_image':
      return {
        title: 'Tiêu đề phần',
        content: '<p>Nội dung văn bản...</p>',
        image: '',
        imagePosition: 'left',
        buttonLabel: '',
        buttonLink: '',
      }
    case 'service_grid':
      return {
        title: 'Các dịch vụ',
        columns: 3,
        items: Array.from({ length: 3 }, (_, i) => ({
          id: `item-${i + 1}`,
          icon: 'sparkles',
          label: 'Mục mới',
          link: '',
          color: '#0066cc',
        })),
      }
    case 'news':
      return { title: 'Tin tức mới', count: 3, categoryId: null, showViewAll: true }
    case 'news_featured':
      return { title: 'Tin nổi bật', count: 5, categoryId: null, showViewAll: true }
    case 'gallery':
      return { title: 'Thư viện ảnh', columns: 3, images: [] }
    case 'video':
      return { title: 'Video', videoUrl: '', thumbnail: '', autoplay: false }
    case 'contact':
      return {
        title: 'Liên hệ với chúng tôi',
        address: '',
        phone: '',
        email: '',
        workingHours: '',
        googleMapsEmbed: '',
        showForm: true,
      }
    case 'team':
      return { title: 'Đội ngũ', columns: 3, doctorIds: [] }
    case 'faq':
      return {
        title: 'Câu hỏi thường gặp',
        items: Array.from({ length: 3 }, (_, i) => ({
          id: `item-${i + 1}`,
          question: 'Câu hỏi?',
          answer: 'Trả lời...',
        })),
      }
    case 'stats':
      return {
        title: 'Thống kê',
        items: Array.from({ length: 4 }, (_, i) => ({
          id: `item-${i + 1}`,
          number: '0',
          label: 'Số liệu',
          icon: 'sparkles',
          color: '#0066cc',
        })),
      }
    case 'partners':
      return { title: 'Đối tác của chúng tôi', logos: [], autoScroll: false }
    case 'announcement':
      return {
        text: 'Thông báo quan trọng',
        backgroundColor: '#fff3cd',
        textColor: '#856404',
        link: '',
        visible: true,
      }
    case 'hero_slider':
      return {
        slides: [
          {
            id: 'slide-1',
            title: 'Tiêu đề slide 1',
            subtitle: 'Mô tả ngắn gọn cho slide',
            image: '',
            ctaLabel: 'Tìm hiểu thêm',
            ctaLink: '',
          },
        ],
        height: 'full',
        fit: 'cover',
        overlayColor: '#003366',
        overlayOpacity: 45,
        autoplay: true,
        interval: 5,
      }
    case 'news_tabs':
      return {
        title: 'Tin tức - Sự kiện',
        countPerTab: 4,
        tabs: [{ id: 'tab-1', label: 'Chuyên mục', categoryId: null }],
      }
    case 'testimonials':
      return {
        title: 'Lời cảm ơn',
        columns: 3,
        items: Array.from({ length: 3 }, (_, i) => ({
          id: `item-${i + 1}`,
          quote: 'Lời cảm ơn của bệnh nhân/người nhà...',
          author: 'Khách hàng',
          role: '',
          avatar: '',
        })),
      }
    case 'rich_text':
      return { title: '', content: '<p>Nội dung...</p>' }
    default:
      return {}
  }
}
