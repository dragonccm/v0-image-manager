"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, Mail } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

export default function SignupSuccessPage() {
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      // If user is authenticated and email is confirmed, redirect to dashboard
      if (user?.email_confirmed_at) {
        router.push("/protected/dashboard")
      }
    }

    // Check after a short delay to allow email confirmation
    const timer = setTimeout(checkAuth, 2000)
    return () => clearTimeout(timer)
  }, [router, supabase])

  return (
    <Card className="w-full max-w-md border-border shadow-lg">
      <CardHeader className="space-y-2">
        <div className="flex items-center justify-center mb-2">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
            <CheckCircle className="w-5 h-5 text-white" />
          </div>
        </div>
        <CardTitle className="text-2xl text-center">Tài khoản đã được tạo!</CardTitle>
        <CardDescription className="text-center">Vui lòng kiểm tra email để xác nhận tài khoản</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-3">
          <Mail className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-blue-900">Kiểm tra email của bạn</p>
            <p className="text-xs text-blue-700 mt-1">
              Chúng tôi đã gửi một liên kết xác nhận. Nhấp vào liên kết để hoàn thành quá trình đăng ký.
            </p>
          </div>
        </div>

        <Link href="/protected/dashboard" className="block">
          <Button className="w-full font-medium">Đi đến Dashboard</Button>
        </Link>

        <Link href="/login" className="block">
          <Button variant="outline" className="w-full font-medium bg-transparent">
            Quay lại Đăng nhập
          </Button>
        </Link>

        <p className="text-center text-xs text-muted-foreground">
          Đã xác nhận email?{" "}
          <Link href="/protected/dashboard" className="text-primary hover:underline font-medium">
            Vào ngay
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}
