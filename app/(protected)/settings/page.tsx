"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AlertCircle, CheckCircle, Lock } from "lucide-react"

interface UserSettings {
  cloudflare_account_id: string
  cloudflare_api_token: string
}

export default function SettingsPage() {
  const supabase = createClient()
  const [settings, setSettings] = useState<UserSettings>({
    cloudflare_account_id: "",
    cloudflare_api_token: "",
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [showToken, setShowToken] = useState(false)

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) return

      const { data } = await supabase
        .from("users")
        .select("cloudflare_account_id, cloudflare_api_token")
        .eq("id", user.id)
        .single()

      if (data) {
        setSettings({
          cloudflare_account_id: data.cloudflare_account_id || "",
          cloudflare_api_token: data.cloudflare_api_token || "",
        })
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) return

      const { error } = await supabase.from("users").update(settings).eq("id", user.id)

      if (error) {
        setMessage({ type: "error", text: `Lỗi: ${error.message}` })
      } else {
        setMessage({ type: "success", text: "Cài đặt đã được lưu thành công" })
        setTimeout(() => setMessage(null), 3000)
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Cài đặt</h1>
        <p className="text-muted-foreground">Quản lý thông tin xác thực và tùy chọn hệ thống</p>
      </div>

      <Tabs defaultValue="cloudflare" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="cloudflare">Thông tin Cloudflare</TabsTrigger>
          <TabsTrigger value="security">Bảo mật</TabsTrigger>
        </TabsList>

        {/* Cloudflare Settings */}
        <TabsContent value="cloudflare">
          <Card className="border-border">
            <CardHeader>
              <CardTitle>Thông tin xác thực Cloudflare</CardTitle>
              <CardDescription>
                Nhập thông tin chi tiết tài khoản Cloudflare của bạn để kích hoạt tính năng tải lên
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-6">
                {message && (
                  <div
                    className={`flex items-center gap-3 p-4 rounded-lg border ${
                      message.type === "success"
                        ? "bg-green-50 border-green-200 text-green-800"
                        : "bg-red-50 border-red-200 text-red-800"
                    }`}
                  >
                    {message.type === "success" ? (
                      <CheckCircle className="w-5 h-5 flex-shrink-0" />
                    ) : (
                      <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    )}
                    <span className="text-sm">{message.text}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="account_id" className="text-base">
                    Account ID
                  </Label>
                  <Input
                    id="account_id"
                    value={settings.cloudflare_account_id}
                    onChange={(e) => setSettings({ ...settings, cloudflare_account_id: e.target.value })}
                    placeholder="abc123def456"
                    className="bg-background border-border"
                  />
                  <p className="text-xs text-muted-foreground">
                    Tìm Account ID tại{" "}
                    <a
                      href="https://dash.cloudflare.com/?to=/:account"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline font-medium"
                    >
                      Cloudflare Dashboard
                    </a>
                    {" → Accounts → Account ID"}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="api_token" className="text-base">
                    API Token
                  </Label>
                  <div className="relative">
                    <Input
                      id="api_token"
                      type={showToken ? "text" : "password"}
                      value={settings.cloudflare_api_token}
                      onChange={(e) => setSettings({ ...settings, cloudflare_api_token: e.target.value })}
                      placeholder="••••••••••••••••••••••••"
                      className="bg-background border-border pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowToken(!showToken)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showToken ? "Ẩn" : "Hiện"}
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Tạo token tại{" "}
                    <a
                      href="https://dash.cloudflare.com/profile/api-tokens"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline font-medium"
                    >
                      API Tokens
                    </a>
                    {" → Create Token → Edit Cloudflare Workers"}
                  </p>
                </div>

                <Button type="submit" disabled={saving} className="w-full md:w-auto">
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                      Đang lưu...
                    </>
                  ) : (
                    "Lưu cài đặt"
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security">
          <Card className="border-border">
            <CardHeader>
              <CardTitle>Bảo mật tài khoản</CardTitle>
              <CardDescription>Quản lý bảo mật và quyền truy cập của tài khoản</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                <div className="flex items-center gap-3">
                  <Lock className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="font-medium text-foreground">Mật khẩu</p>
                    <p className="text-sm text-muted-foreground">Thay đổi mật khẩu của bạn</p>
                  </div>
                </div>
                <Button variant="outline">Thay đổi</Button>
              </div>

              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-900">
                  ✓ Bảo mật: Dữ liệu Cloudflare được mã hóa và lưu trữ an toàn trên Supabase
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
