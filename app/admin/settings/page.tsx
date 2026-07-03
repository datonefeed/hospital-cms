import { getSettings } from '@/actions/setting.actions'
import { SettingsManagement } from '@/components/settings/settings-management'
import { DEFAULT_SETTINGS, SETTINGS_KEYS } from '@/lib/settings-keys'

export const dynamic = 'force-dynamic'

export default async function SettingsPage() {
  const saved = await getSettings(SETTINGS_KEYS)
  const settings = { ...DEFAULT_SETTINGS, ...saved }
  return <SettingsManagement settings={settings} />
}
