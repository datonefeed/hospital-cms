import { Phone, Mail, LogIn } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { getSettings } from '@/actions/setting.actions'
import { parseSocialLinks } from '@/lib/settings-keys'

export async function TopBar() {
  const settings = await getSettings(['contact_phone', 'contact_email', 'social_links'])
  const socials = parseSocialLinks(settings.social_links ?? '[]').filter((s) => s.visible && s.url)

  return (
    <div className="hidden md:block bg-[color-mix(in_srgb,var(--primary)_78%,black)] text-white">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between text-sm">
        {/* Left side - Contact info */}
        <div className="flex items-center gap-6">
          {settings.contact_phone && (
            <div className="flex items-center gap-2">
              <Phone size={16} />
              <span>{settings.contact_phone}</span>
            </div>
          )}
          {settings.contact_email && (
            <div className="flex items-center gap-2">
              <Mail size={16} />
              <span>{settings.contact_email}</span>
            </div>
          )}
        </div>

        {/* Right side - Social & Login */}
        <div className="flex items-center gap-4">
          {socials.length > 0 && (
            <div className="flex items-center gap-3">
              {socials.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:opacity-80 transition"
                  title={social.name}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          )}
          <div className="w-px h-5 bg-white/30" />
          <Link href="/login">
            <Button variant="ghost" size="sm" className="text-white hover:bg-white/10 flex items-center gap-1">
              <LogIn size={16} />
              Đăng nhập
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
