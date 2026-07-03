export type PasswordStrengthLevel = 0 | 1 | 2 | 3

export interface PasswordStrength {
  level: PasswordStrengthLevel
  label: string
  barColor: string
  textColor: string
}

export function getPasswordStrength(password: string): PasswordStrength {
  if (!password) {
    return { level: 0, label: '', barColor: 'bg-muted', textColor: 'text-muted-foreground' }
  }

  let score = 0
  if (password.length >= 8) score++
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++

  if (score <= 1) {
    return { level: 1, label: 'Yếu', barColor: 'bg-red-500', textColor: 'text-red-600' }
  }
  if (score <= 2) {
    return { level: 2, label: 'Trung bình', barColor: 'bg-yellow-500', textColor: 'text-yellow-600' }
  }
  return { level: 3, label: 'Mạnh', barColor: 'bg-green-500', textColor: 'text-green-600' }
}
