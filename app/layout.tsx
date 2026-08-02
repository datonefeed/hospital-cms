import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono, Roboto, Open_Sans, Be_Vietnam_Pro, Montserrat } from 'next/font/google'
import { SessionProvider } from 'next-auth/react'
import { Toaster } from 'sonner'
import { getSettings } from '@/actions/setting.actions'
import { ThemeStyle } from '@/components/theme-style'
import { GoogleAnalytics } from '@/components/google-analytics'
import { siteMetadataBase } from '@/lib/seo'
import './globals.css'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

// Các font cho tùy chọn "Chọn font chữ" (Cài đặt → Giao diện). next/font tự host font
// (build tải về, người dùng cuối không cần truy cập Google Fonts). ThemeStyle sẽ chọn font
// theo cài đặt bằng cách gán --font-sans = biến tương ứng.
const roboto = Roboto({ weight: ['400', '500', '700'], subsets: ['vietnamese', 'latin'], variable: '--font-roboto', display: 'swap' })
const openSans = Open_Sans({ subsets: ['vietnamese', 'latin'], variable: '--font-open-sans', display: 'swap' })
const beVietnam = Be_Vietnam_Pro({ weight: ['400', '500', '600', '700'], subsets: ['vietnamese', 'latin'], variable: '--font-be-vietnam', display: 'swap' })
const montserrat = Montserrat({ subsets: ['latin', 'latin-ext'], variable: '--font-montserrat', display: 'swap' })
const fontVars = [roboto.variable, openSans.variable, beVietnam.variable, montserrat.variable].join(' ')

// Đọc favicon/tên/mô tả từ Cài đặt (admin upload favicon tại Cài đặt → Thông tin chung).
// Nếu chưa đặt favicon thì dùng /icon.svg mặc định trong public/.
export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings(['site_name', 'site_description', 'site_favicon', 'site_logo', 'seo_gsc_token'])
  const name = s.site_name || 'Bệnh viện Nhi Hải Dương'
  const description = s.site_description || undefined
  const favicon = s.site_favicon?.trim()
  const gsc = s.seo_gsc_token?.trim()
  const base = await siteMetadataBase()
  const share = s.site_logo?.trim()
  return {
    ...(base ? { metadataBase: base } : {}),
    title: name,
    description,
    generator: 'v0.app',
    icons: favicon
      ? { icon: favicon, shortcut: favicon, apple: favicon }
      : { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }] },
    ...(gsc ? { verification: { google: gsc } } : {}),
    openGraph: {
      title: name,
      description,
      siteName: name,
      type: 'website',
      ...(share ? { images: [{ url: share }] } : {}),
    },
    twitter: {
      card: 'summary',
      title: name,
      description,
      ...(share ? { images: [share] } : {}),
    },
  }
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)', color: 'black' },
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="vi" className={`${geistSans.variable} ${geistMono.variable} ${fontVars} bg-background`}>
      <body className="font-sans antialiased">
        <ThemeStyle />
        <GoogleAnalytics />
        <SessionProvider>{children}</SessionProvider>
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  )
}
