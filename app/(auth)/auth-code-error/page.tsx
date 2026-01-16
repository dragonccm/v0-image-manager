import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle } from "lucide-react"

export default function AuthCodeErrorPage() {
  return (
    <Card className="w-full max-w-md border-border shadow-lg">
      <CardHeader className="space-y-2">
        <div className="flex items-center justify-center mb-2">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
            <AlertCircle className="w-5 h-5 text-white" />
          </div>
        </div>
        <CardTitle className="text-2xl text-center">Lỗi xác thực</CardTitle>
        <CardDescription className="text-center">Không thể xác nhận tài khoản của bạn</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Liên kết xác nhận có thể đã hết hạn hoặc không hợp lệ. Vui lòng thử đăng ký lại.
        </p>
        <Link href="/signup" className="block">
          <Button className="w-full font-medium">Đăng ký lại</Button>
        </Link>
        <Link href="/login" className="block">
          <Button variant="outline" className="w-full font-medium bg-transparent">
            Quay lại Đăng nhập
          </Button>
        </Link>
      </CardContent>
    </Card>
  )
}
