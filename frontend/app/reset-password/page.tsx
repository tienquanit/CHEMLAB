"use client"

import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { resetPassword } from "@/lib/api"
import { Eye, EyeOff, Loader2, ArrowLeft, CheckCircle2 } from "lucide-react"

function ResetPasswordForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get("token")
  
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    if (!token) {
      setError("Đường dẫn khôi phục mật khẩu không hợp lệ.")
    }
  }, [token])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.")
      return
    }

    if (password.length < 5) {
      setError("Mật khẩu phải có ít nhất 5 ký tự.")
      return
    }

    setLoading(true)
    setError("")

    try {
      if (!token) throw new Error("Mất token xác thực.")
      await resetPassword(token, password)
      setSuccess(true)
      // Redirect after 3 seconds
      setTimeout(() => {
        router.push("/login")
      }, 3000)
    } catch (err: any) {
      setError(err.error || "Đã có lỗi xảy ra. Vui lòng thử lại sau.")
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-xl shadow-lg text-center">
        <div className="flex justify-center">
          <div className="bg-green-100 p-3 rounded-full">
            <CheckCircle2 className="h-10 w-10 text-green-600" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Mật khẩu đã được đổi!</h2>
        <p className="text-gray-600">
          Bạn đã thay đổi mật khẩu thành công. Hệ thống sẽ tự động chuyển hướng về trang đăng nhập sau vài giây.
        </p>
        <div className="mt-6">
          <Link 
            href="/login" 
            className="font-medium text-primary hover:text-primary/90 flex items-center justify-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" /> Quay lại đăng nhập ngay
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-xl shadow-lg">
      <h2 className="text-center text-3xl font-extrabold text-gray-900 font-inter">
        Đặt lại mật khẩu
      </h2>
      <p className="mt-2 text-center text-sm text-gray-600">
        Hãy chọn một mật khẩu mới an toàn cho tài khoản của bạn.
      </p>

      {error && (
        <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded border border-red-100">
          {error}
        </div>
      )}

      {token && (
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-1">Mật khẩu mới</label>
              <input
                type={showPassword ? "text" : "password"}
                required
                className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                placeholder="Nhập mật khẩu mới"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="absolute right-3 top-[34px] text-gray-400 hover:text-gray-600 z-20"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-1">Xác nhận mật khẩu</label>
              <input
                type={showPassword ? "text" : "password"}
                required
                className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-primary focus:border-primary focus:z-10 sm:text-sm"
                placeholder="Nhập lại mật khẩu mới"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-70"
            >
              {loading ? (
                <Loader2 className="animate-spin h-5 w-5" />
              ) : (
                "Cập nhật mật khẩu"
              )}
            </button>
          </div>
        </form>
      )}

      {!token && (
        <div className="mt-6 text-center">
          <Link href="/login" className="text-primary hover:underline flex items-center justify-center gap-2">
            <ArrowLeft className="h-4 w-4" /> Quay lại đăng nhập
          </Link>
        </div>
      )}
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <Suspense fallback={<div className="text-center"><Loader2 className="animate-spin h-8 w-8 mx-auto" /><p className="mt-2">Đang tải...</p></div>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  )
}
