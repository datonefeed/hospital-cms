import Link from 'next/link'
import { Phone, Mail, MapPin } from 'lucide-react'
import { getSettings } from '@/actions/setting.actions'
import { parseSocialLinks } from '@/lib/settings-keys'
import { getPublicMenu } from '@/lib/public-menu'

export async function Footer() {
  const [settings, footerMenu] = await Promise.all([
    getSettings([
      'site_name',
      'site_slogan',
      'site_logo',
      'contact_address',
      'contact_phone',
      'contact_email',
      'social_links',
      'footer_text',
      'footer_show_social',
      'footer_show_quicklinks',
      'footer_show_contact',
    ]),
    getPublicMenu('FOOTER'),
  ])

  const socials = parseSocialLinks(settings.social_links ?? '[]').filter((s) => s.visible && s.url)
  const showSocial = settings.footer_show_social !== 'false' && socials.length > 0
  const showQuickLinks = settings.footer_show_quicklinks !== 'false' && footerMenu.length > 0
  const showContact = settings.footer_show_contact !== 'false'

  return (
    <footer className="bg-[color-mix(in_srgb,var(--primary)_78%,black)] text-white">
      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Column 1 - About */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              {settings.site_logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={settings.site_logo} alt={settings.site_name} className="w-12 h-12 rounded-full object-cover" />
              ) : (
                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-2xl shrink-0">
                  🏥
                </div>
              )}
              <div>
                <h3 className="font-bold">{settings.site_name}</h3>
                {settings.site_slogan && <p className="text-xs text-gray-300">{settings.site_slogan}</p>}
              </div>
            </div>
            {showContact && (
              <div className="space-y-2 text-sm">
                {settings.contact_address && (
                  <div className="flex items-start gap-2">
                    <MapPin size={16} className="flex-shrink-0 mt-0.5" />
                    <span>{settings.contact_address}</span>
                  </div>
                )}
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
            )}
          </div>

          {/* Column 2 - Quick Links */}
          {showQuickLinks && (
            <div>
              <h4 className="font-bold mb-4">LIÊN KẾT NHANH</h4>
              <ul className="space-y-2 text-sm">
                {footerMenu.map((item) =>
                  item.href ? (
                    <li key={item.id}>
                      {item.href.startsWith('http') ? (
                        <a href={item.href} target="_blank" rel="noopener noreferrer" className="hover:text-accent transition">
                          {item.label}
                        </a>
                      ) : (
                        <Link href={item.href} prefetch={false} className="hover:text-accent transition">
                          {item.label}
                        </Link>
                      )}
                    </li>
                  ) : (
                    <li key={item.id} className="text-gray-300">
                      {item.label}
                    </li>
                  )
                )}
              </ul>
            </div>
          )}

          {/* Column 3 - Social */}
          {showSocial && (
            <div>
              <h4 className="font-bold mb-4">KẾT NỐI VỚI CHÚNG TÔI</h4>
              <div className="flex gap-4 mb-6">
                {socials.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-accent transition"
                    title={social.name}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="border-t border-white/20 my-8" />

        {/* Bottom */}
        <div className="flex flex-col md:flex-row items-center justify-between text-xs text-gray-300">
          <p>{settings.footer_text}</p>
        </div>
      </div>
    </footer>
  )
}
