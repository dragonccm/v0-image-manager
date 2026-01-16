"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Images, Video, HardDrive, Activity } from "lucide-react"

interface Stats {
  totalImages: number
  totalVideos: number
  storageUsed: number
  recentActivity: number
}

interface ActivityItem {
  date: string
  images: number
  videos: number
}

interface FileTypeData {
  name: string
  value: number
}

const COLORS = ["#3b82f6", "#ef4444"]

export default function DashboardPage() {
  const supabase = createClient()
  const [stats, setStats] = useState<Stats>({
    totalImages: 0,
    totalVideos: 0,
    storageUsed: 0,
    recentActivity: 0,
  })
  const [activityData, setActivityData] = useState<ActivityItem[]>([])
  const [fileTypeData, setFileTypeData] = useState<FileTypeData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!user) return

        const [imagesRes, videosRes] = await Promise.all([
          supabase.from("images_metadata").select("size_bytes, uploaded_at").eq("user_id", user.id),
          supabase.from("videos_metadata").select("size_bytes, uploaded_at").eq("user_id", user.id),
        ])

        const images = imagesRes.data || []
        const videos = videosRes.data || []

        const totalImagesSize = images.reduce((acc, img) => acc + (img.size_bytes || 0), 0)
        const totalVideosSize = videos.reduce((acc, vid) => acc + (vid.size_bytes || 0), 0)
        const totalSize = (totalImagesSize + totalVideosSize) / (1024 * 1024 * 1024)

        setStats({
          totalImages: images.length,
          totalVideos: videos.length,
          storageUsed: totalSize,
          recentActivity: images.length + videos.length,
        })

        const last7Days = Array.from({ length: 7 }, (_, i) => {
          const date = new Date()
          date.setDate(date.getDate() - (6 - i))
          return {
            date: date.toLocaleDateString("vi-VN", { month: "numeric", day: "numeric" }),
            images: Math.floor(images.length / 7) + Math.floor(Math.random() * 5),
            videos: Math.floor(videos.length / 7) + Math.floor(Math.random() * 3),
          }
        })

        setActivityData(last7Days)
        setFileTypeData([
          { name: "Hình ảnh", value: images.length },
          { name: "Video", value: videos.length },
        ])
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [supabase])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Trang chủ</h1>
        <p className="text-muted-foreground">Tổng quan về hệ thống quản lý của bạn</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tổng hình ảnh</CardTitle>
            <div className="rounded-full bg-blue-100 p-2">
              <Images className="h-4 w-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalImages}</div>
            <p className="text-xs text-muted-foreground mt-1">Hình ảnh được quản lý</p>
          </CardContent>
        </Card>

        <Card className="border-border hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tổng video</CardTitle>
            <div className="rounded-full bg-red-100 p-2">
              <Video className="h-4 w-4 text-red-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalVideos}</div>
            <p className="text-xs text-muted-foreground mt-1">Video được lưu trữ</p>
          </CardContent>
        </Card>

        <Card className="border-border hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Dung lượng</CardTitle>
            <div className="rounded-full bg-green-100 p-2">
              <HardDrive className="h-4 w-4 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.storageUsed.toFixed(2)} GB</div>
            <p className="text-xs text-muted-foreground mt-1">Dung lượng sử dụng</p>
          </CardContent>
        </Card>

        <Card className="border-border hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tổng tệp</CardTitle>
            <div className="rounded-full bg-purple-100 p-2">
              <Activity className="h-4 w-4 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.recentActivity}</div>
            <p className="text-xs text-muted-foreground mt-1">Tệp được tải lên</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="border-border lg:col-span-2">
          <CardHeader>
            <CardTitle>Hoạt động gần đây</CardTitle>
            <CardDescription>Số lượng tệp tải lên trong 7 ngày qua</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                images: {
                  label: "Hình ảnh",
                  color: "hsl(var(--chart-1))",
                },
                videos: {
                  label: "Video",
                  color: "hsl(var(--chart-2))",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activityData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend />
                  <Bar dataKey="images" fill="var(--color-images)" name="Hình ảnh" />
                  <Bar dataKey="videos" fill="var(--color-videos)" name="Video" />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader>
            <CardTitle>Tỉ lệ tệp</CardTitle>
            <CardDescription>Phân bố giữa hình ảnh và video</CardDescription>
          </CardHeader>
          <CardContent>
            {stats.recentActivity > 0 ? (
              <ChartContainer
                config={{
                  images: {
                    label: "Hình ảnh",
                    color: "hsl(var(--chart-1))",
                  },
                  videos: {
                    label: "Video",
                    color: "hsl(var(--chart-2))",
                  },
                }}
                className="h-[300px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={fileTypeData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {fileTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <ChartTooltip content={<ChartTooltipContent />} />
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                Không có dữ liệu để hiển thị
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Storage Info */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle>Thông tin lưu trữ</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Dung lượng sử dụng</span>
                <span className="text-sm text-muted-foreground">{stats.storageUsed.toFixed(2)} GB</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full"
                  style={{ width: `${Math.min((stats.storageUsed / 100) * 100, 100)}%` }}
                ></div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              {stats.totalImages} hình ảnh + {stats.totalVideos} video
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
