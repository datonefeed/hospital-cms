import {
  Activity,
  Baby,
  Beaker,
  Bone,
  Calendar,
  Clock,
  Ear,
  Eye,
  HeartPulse,
  Mail,
  MapPin,
  Phone,
  Search,
  Shield,
  Smile,
  Sparkles,
  Stethoscope,
  Syringe,
  Users,
  ClipboardList,
  type LucideIcon,
} from 'lucide-react'

/** Registry tên icon (lưu trong config JSON) ↔ component Lucide thật, dùng cho service_grid/stats/... */
export const ICON_MAP: Record<string, LucideIcon> = {
  activity: Activity,
  baby: Baby,
  beaker: Beaker,
  bone: Bone,
  calendar: Calendar,
  clock: Clock,
  ear: Ear,
  eye: Eye,
  'heart-pulse': HeartPulse,
  mail: Mail,
  'map-pin': MapPin,
  phone: Phone,
  search: Search,
  shield: Shield,
  smile: Smile,
  sparkles: Sparkles,
  stethoscope: Stethoscope,
  syringe: Syringe,
  users: Users,
  'clipboard-list': ClipboardList,
}

export const ICON_OPTIONS = Object.keys(ICON_MAP)

/** Fallback an toàn khi icon name không tồn tại trong registry (config cũ/lỗi/thiếu). */
export function resolveIcon(name: string | undefined | null): LucideIcon {
  if (name && ICON_MAP[name]) return ICON_MAP[name]
  return Sparkles
}
