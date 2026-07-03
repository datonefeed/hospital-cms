export const SPECIALTY_BADGE_PALETTE = [
  'bg-blue-100 text-blue-700',
  'bg-rose-100 text-rose-700',
  'bg-orange-100 text-orange-700',
  'bg-pink-100 text-pink-700',
  'bg-cyan-100 text-cyan-700',
  'bg-purple-100 text-purple-700',
  'bg-teal-100 text-teal-700',
  'bg-red-100 text-red-700',
]

export function specialtyBadgeClass(specialtyId: string | null | undefined) {
  if (!specialtyId) return 'bg-gray-100 text-gray-600'
  let hash = 0
  for (let i = 0; i < specialtyId.length; i++) hash = (hash * 31 + specialtyId.charCodeAt(i)) >>> 0
  return SPECIALTY_BADGE_PALETTE[hash % SPECIALTY_BADGE_PALETTE.length]
}

export const WEEKDAYS = [
  { key: 'T2', label: 'Thứ 2' },
  { key: 'T3', label: 'Thứ 3' },
  { key: 'T4', label: 'Thứ 4' },
  { key: 'T5', label: 'Thứ 5' },
  { key: 'T6', label: 'Thứ 6' },
  { key: 'T7', label: 'Thứ 7' },
  { key: 'CN', label: 'Chủ nhật' },
]

export const DOCTOR_STATUS_LABELS = {
  active: 'Đang làm việc',
  inactive: 'Ngừng hợp tác',
} as const

export function doctorStatusLabel(active: boolean) {
  return active ? DOCTOR_STATUS_LABELS.active : DOCTOR_STATUS_LABELS.inactive
}
