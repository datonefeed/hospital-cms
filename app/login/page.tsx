'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Eye, EyeOff, Mail, Lock } from 'lucide-react'

interface FormData {
  email: string
  password: string
  rememberMe: boolean
}

export default function LoginPage() {
  const router = useRouter()
  const [formData, setFormData] = useState<FormData>({
    email: '',
    password: '',
    rememberMe: false,
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [emailError, setEmailError] = useState('')

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!email) {
      setEmailError('Email là bắt buộc')
      return false
    }
    if (!emailRegex.test(email)) {
      setEmailError('Email không hợp lệ')
      return false
    }
    setEmailError('')
    return true
  }

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const email = e.target.value
    setFormData({ ...formData, email })
    if (email) validateEmail(email)
  }

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, password: e.target.value })
    if (error) setError('')
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    
    if (!validateEmail(formData.email)) return
    if (!formData.password) {
      setError('Mật khẩu là bắt buộc')
      return
    }

    setLoading(true)
    setError('')

    const result = await signIn('credentials', {
      email: formData.email,
      password: formData.password,
      redirect: false,
    })

    if (!result || result.error) {
      setError('Email hoặc mật khẩu không đúng, hoặc tài khoản đã bị khóa')
      setLoading(false)
      return
    }

    if (formData.rememberMe) {
      localStorage.setItem('rememberMe', 'true')
      localStorage.setItem('email', formData.email)
    }
    router.push('/admin')
    router.refresh()
  }

  const isFormValid = formData.email && formData.password && !emailError

  return (
    <div className="min-h-screen flex">
      {/* Left side - Illustration (hidden on mobile) */}
      <div className="hidden md:flex md:w-1/2 bg-[#003366] flex-col items-center justify-center p-12 text-white">
        <div className="max-w-sm text-center">
          {/* Healthcare illustration using simple SVG */}
          <svg
            viewBox="0 0 200 200"
            className="w-32 h-32 mx-auto mb-8 text-blue-200"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            {/* Hospital building outline */}
            <rect x="40" y="60" width="120" height="100" rx="4" />
            {/* Door */}
            <rect x="85" y="130" width="30" height="30" rx="2" />
            {/* Windows */}
            <rect x="60" y="75" width="15" height="15" />
            <rect x="80" y="75" width="15" height="15" />
            <rect x="100" y="75" width="15" height="15" />
            <rect x="120" y="75" width="15" height="15" />
            <rect x="60" y="100" width="15" height="15" />
            <rect x="80" y="100" width="15" height="15" />
            <rect x="100" y="100" width="15" height="15" />
            <rect x="120" y="100" width="15" height="15" />
            {/* Roof */}
            <line x1="40" y1="60" x2="100" y2="30" />
            <line x1="160" y1="60" x2="100" y2="30" />
            {/* Red cross */}
            <line x1="95" y1="35" x2="105" y2="35" strokeWidth="2" stroke="#ff6b6b" />
            <line x1="100" y1="30" x2="100" y2="40" strokeWidth="2" stroke="#ff6b6b" />
          </svg>

          <h2 className="text-3xl font-bold mb-4">Hệ thống quản trị website bệnh viện</h2>
          <p className="text-blue-100 text-sm">
            Quản lý nội dung, cấu hình, và các hoạt động của website bệnh viện một cách hiệu quả
          </p>
        </div>
      </div>

      {/* Right side - Login form */}
      <div className="w-full md:w-1/2 bg-white flex flex-col items-center justify-center p-6 sm:p-8">
        <div className="w-full max-w-sm">
          {/* Logo placeholder */}
          <div className="flex justify-center mb-8">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
              <span className="text-2xl font-bold text-white">🏥</span>
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {/* Title */}
          <h1 className="text-2xl font-bold text-gray-900 text-center mb-2">
            Đăng nhập quản trị
          </h1>
          <p className="text-gray-600 text-center text-sm mb-8">
            Nhập tài khoản để tiếp tục
          </p>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email field */}
            <div>
              <div className="relative">
                <Mail className="absolute left-3 top-3 text-gray-400" size={20} />
                <Input
                  type="email"
                  placeholder="Email hoặc tên đăng nhập"
                  value={formData.email}
                  onChange={handleEmailChange}
                  className={`pl-10 h-11 ${emailError ? 'border-red-500' : ''}`}
                  disabled={loading}
                />
              </div>
              {emailError && (
                <p className="text-red-600 text-xs mt-1">{emailError}</p>
              )}
            </div>

            {/* Password field */}
            <div>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-gray-400" size={20} />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Mật khẩu"
                  value={formData.password}
                  onChange={handlePasswordChange}
                  className="pl-10 pr-10 h-11"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                  disabled={loading}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.rememberMe}
                  onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })}
                  disabled={loading}
                  className="w-4 h-4 rounded"
                />
                <span className="text-gray-700">Ghi nhớ đăng nhập</span>
              </label>
              <Link
                href="/forgot-password"
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Quên mật khẩu?
              </Link>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={!isFormValid || loading}
              className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium mt-6"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Đang xử lý...
                </span>
              ) : (
                'Đăng nhập'
              )}
            </Button>
          </form>

          {/* Footer */}
          <p className="text-center text-gray-500 text-xs mt-8">
            © 2026 Bệnh viện Nhi Trung ương. Bảo mật thông tin.
          </p>
        </div>
      </div>
    </div>
  )
}
