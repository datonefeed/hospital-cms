import { getSettings } from '@/actions/setting.actions'
import { parseSocialLinks } from '@/lib/settings-keys'
import { QuickActionsBar } from './quick-actions-bar'

/** Server wrapper: đọc hotline + link Zalo từ cài đặt rồi render thanh nút gọi nhanh. */
export async function QuickActions() {
  const settings = await getSettings(['contact_phone', 'social_links'])
  const zalo = parseSocialLinks(settings.social_links ?? '[]').find((s) => s.id === 'zalo' && s.visible && s.url)
  return <QuickActionsBar phone={settings.contact_phone || undefined} zaloUrl={zalo?.url} />
}
