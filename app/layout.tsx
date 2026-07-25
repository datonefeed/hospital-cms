import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { SessionProvider } from 'next-auth/react'
import { Toaster } from 'sonner'
import { getSettings } from '@/actions/setting.actions'
import { ThemeStyle } from '@/components/theme-style'
import './globals.css'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

// Đọc favicon/tên/mô tả từ Cài đặt (admin upload favicon tại Cài đặt → Thông tin chung).
// Nếu chưa đặt favicon thì dùng /icon.svg mặc định trong public/.
export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings(['site_name', 'site_description', 'site_favicon'])
  const name = s.site_name || 'Bệnh viện Nhi Trung ương'
  const favicon = s.site_favicon?.trim()
  return {
    title: name,
    description: s.site_description || undefined,
    generator: 'v0.app',
    icons: favicon
      ? { icon: favicon, shortcut: favicon, apple: favicon }
      : { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }] },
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
    <html lang="vi" className={`${geistSans.variable} ${geistMono.variable} bg-background`}>
      <body className="font-sans antialiased">
        <ThemeStyle />
        <SessionProvider>{children}</SessionProvider>
        <Toaster position="top-right" richColors closeButton />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
