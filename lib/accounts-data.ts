import type { Role, UserStatus } from '@prisma/client'
import type { PermissionAction, PermissionModule, PermissionsMap } from '@/types'

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Admin',
  EDITOR: 'Biên tập viên',
  VIEWER: 'Người xem',
}

export const ROLE_BADGE_CLASSES: Record<Role, string> = {
  ADMIN: 'bg-red-100 text-red-700',
  EDITOR: 'bg-blue-100 text-blue-700',
  VIEWER: 'bg-gray-100 text-gray-700',
}

export const STATUS_LABELS: Record<UserStatus, string> = {
  ACTIVE: 'Đang hoạt động',
  LOCKED: 'Đã khóa',
}

export const STATUS_BADGE_CLASSES: Record<UserStatus, string> = {
  ACTIVE: 'bg-green-100 text-green-700',
  LOCKED: 'bg-gray-200 text-gray-600',
}

export const PERMISSION_MODULES: { key: PermissionModule; label: string }[] = [
  { key: 'pages', label: 'Landing Page' },
  { key: 'posts', label: 'Bài viết' },
  { key: 'media', label: 'Media' },
  { key: 'menu', label: 'Menu' },
  { key: 'doctors', label: 'Bác sĩ' },
  { key: 'settings', label: 'Cài đặt' },
  { key: 'users', label: 'Người dùng' },
]

export const PERMISSION_ACTIONS: { key: PermissionAction; label: string }[] = [
  { key: 'view', label: 'Xem' },
  { key: 'create', label: 'Thêm' },
  { key: 'edit', label: 'Sửa' },
  { key: 'delete', label: 'Xóa' },
]

const ALL_ACTIONS: PermissionAction[] = ['view', 'create', 'edit', 'delete']
const EDIT_CONTENT_ACTIONS: PermissionAction[] = ['view', 'create', 'edit']
const VIEW_ONLY_ACTIONS: PermissionAction[] = ['view']

export function defaultPermissionsForRole(role: Role): PermissionsMap {
  if (role === 'ADMIN') {
    return {
      pages: ALL_ACTIONS,
      posts: ALL_ACTIONS,
      media: ALL_ACTIONS,
      menu: ALL_ACTIONS,
      doctors: ALL_ACTIONS,
      settings: ALL_ACTIONS,
      users: ALL_ACTIONS,
    }
  }
  if (role === 'EDITOR') {
    return {
      pages: EDIT_CONTENT_ACTIONS,
      posts: EDIT_CONTENT_ACTIONS,
      media: EDIT_CONTENT_ACTIONS,
      menu: EDIT_CONTENT_ACTIONS,
      doctors: EDIT_CONTENT_ACTIONS,
      settings: VIEW_ONLY_ACTIONS,
      users: [],
    }
  }
  return {
    pages: VIEW_ONLY_ACTIONS,
    posts: VIEW_ONLY_ACTIONS,
    media: VIEW_ONLY_ACTIONS,
    menu: VIEW_ONLY_ACTIONS,
    doctors: VIEW_ONLY_ACTIONS,
    settings: [],
    users: [],
  }
}
