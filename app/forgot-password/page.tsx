'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [emailError, setEmailError] = useState('')

  const validateEmail = (emailValue: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailValue) {
      setEmailError('Email là bắt buộc')
      return false
    }
    if (!emailRegex.test(emailValue)) {
      setEmailError('Email không hợp lệ')
      return false
    }
    setEmailError('')
    return true
  }

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const emailValue = e.target.value
    setEmail(emailValue)
    if (emailValue) validateEmail(emailValue)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!validateEmail(email)) return

    setLoading(true)

    // Simulate API call
    setTimeout(() => {
      setSubmitted(true)
      setLoading(false)
    }, 1500)
  }

  const isFormValid = email && !emailError

  return (
    <div className="min-h-screen flex">
      {/* Left side - Illustration (hidden on mobile) */}
      <div className="hidden md:flex md:w-1/2 bg-[#003366] flex-col items-center justify-center p-12 text-white">
        <div className="max-w-sm text-center">
          {/* Healthcare illustration */}
          <svg
            viewBox="0 0 200 200"
            className="w-32 h-32 mx-auto mb-8 text-blue-200"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            {/* Lock icon */}
            <rect x="50" y="90" width="100" height="80" rx="4" />
            <path d="M70 90V70C70 55.67 80.67 45 95 45C109.33 45 120 55.67 120 70V90" strokeLinecap="round" />
            {/* Keyhole */}
            <circle cx="100" cy="115" r="6" fill="currentColor" />
            <rect x="98" y="123" width="4" height="20" fill="currentColor" />
          </svg>

          <h2 className="text-3xl font-bold mb-4">Đặt lại mật khẩu</h2>
          <p className="text-blue-100 text-sm">
            Nhập email liên kết với tài khoản của bạn để nhận liên kết đặt lại mật khẩu
          </p>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="w-full md:w-1/2 bg-white flex flex-col items-center justify-center p-6 sm:p-8">
        <div className="w-full max-w-sm">
          {!submitted ? (
            <>
              {/* Logo */}
              <div className="flex justify-center mb-8">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                  <span className="text-2xl font-bold text-white">🏥</span>
                </div>
              </div>

              {/* Title */}
              <h1 className="text-2xl font-bold text-gray-900 text-center mb-2">
                Quên mật khẩu?
              </h1>
              <p className="text-gray-600 text-center text-sm mb-8">
                Chúng tôi sẽ gửi liên kết đặt lại mật khẩu đến email của bạn
              </p>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Email field */}
                <div>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 text-gray-400" size={20} />
                    <Input
                      type="email"
                      placeholder="Nhập email của bạn"
                      value={email}
                      onChange={handleEmailChange}
                      className={`pl-10 h-11 ${emailError ? 'border-red-500' : ''}`}
                      disabled={loading}
                    />
                  </div>
                  {emailError && (
                    <p className="text-red-600 text-xs mt-1">{emailError}</p>
                  )}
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
                    'Gửi liên kết đặt lại mật khẩu'
                  )}
                </Button>

                {/* Back to login */}
                <Link
                  href="/login"
                  className="flex items-center justify-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-sm mt-6"
                >
                  <ArrowLeft size={16} />
                  Quay lại đăng nhập
                </Link>
              </form>
            </>
          ) : (
            <>
              {/* Success state */}
              <div className="flex flex-col items-center justify-center py-12">
                <CheckCircle className="w-16 h-16 text-green-500 mb-6" />

                <h2 className="text-2xl font-bold text-gray-900 text-center mb-2">
                  Kiểm tra email của bạn
                </h2>
                <p className="text-gray-600 text-center text-sm mb-8">
                  Chúng tôi đã gửi liên kết đặt lại mật khẩu đến <strong>{email}</strong>. Vui lòng kiểm tra hộp thư để tiếp tục.
                </p>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8 text-sm text-blue-800">
                  <p>
                    Nếu bạn không thấy email, vui lòng kiểm tra thư mục "Spam" hoặc thử lại sau vài phút.
                  </p>
                </div>

                {/* Back to login */}
                <Link
                  href="/login"
                  className="flex items-center justify-center gap-2 text-blue-600 hover:text-blue-700 font-medium text-sm"
                >
                  <ArrowLeft size={16} />
                  Quay lại đăng nhập
                </Link>
              </div>
            </>
          )}

          {/* Footer */}
          <p className="text-center text-gray-500 text-xs mt-8">
            © 2026 Bệnh viện Nhi Trung ương. Bảo mật thông tin.
          </p>
        </div>
      </div>
    </div>
  )
}
