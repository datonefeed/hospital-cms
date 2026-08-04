import Link from 'next/link'
import { LogIn, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getSettings } from '@/actions/setting.actions'

export async function Header() {
  const settings = await getSettings(['site_name', 'site_slogan', 'site_logo', 'logo_size'])
  const logoSize = Math.min(200, Math.max(40, parseInt(settings.logo_size || '64', 10) || 64))

  return (
    <header className="bg-white border-b border-border">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        {/* Left side - Logo & Hospital info */}
        <Link href="/" className="flex items-center gap-3 md:gap-4 min-w-0">
          {settings.site_logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={settings.site_logo}
              alt={settings.site_name}
              style={{ width: logoSize, height: logoSize }}
              className="rounded-full object-contain shrink-0 max-w-[52px] max-h-[52px] md:max-w-none md:max-h-none"
            />
          ) : (
            <div
              style={{ width: logoSize, height: logoSize }}
              className="rounded-full bg-primary flex items-center justify-center text-2xl font-bold text-white shrink-0 max-w-[52px] max-h-[52px] md:max-w-none md:max-h-none"
            >
              🏥
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-base sm:text-xl md:text-2xl font-bold text-primary leading-tight">{settings.site_name}</h1>
            {settings.site_slogan && (
              <p className="text-xs md:text-sm text-gray-600 leading-snug line-clamp-1 md:line-clamp-none">{settings.site_slogan}</p>
            )}
          </div>
        </Link>

        {/* Right side - Search & Booking */}
        <div className="flex items-center gap-3">
          <div className="relative hidden md:flex">
            <Input
              placeholder="Tìm kiếm..."
              className="w-40 pl-4 pr-10"
            />
            <Search size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          </div>
          <Link href="/login" className="md:hidden">
            <Button variant="ghost" size="sm" className="p-2" aria-label="Đăng nhập">
              <LogIn size={20} />
            </Button>
          </Link>
          <Button className="hidden md:inline-flex bg-accent hover:bg-orange-500 text-white font-semibold px-6">
            Đặt lịch khám
          </Button>
        </div>
      </div>
    </header>
  )
}
