"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Video, Upload, Trash2, Search, AlertCircle, CheckCircle, Play, Download } from "lucide-react"

interface VideoMetadata {
  id: string
  cloudflare_id: string
  filename: string
  url: string
  thumbnail_url?: string
  uploaded_at: string
  duration_seconds?: number
  size_bytes?: number
  width?: number
  height?: number
}

export default function VideosPage() {
  const supabase = createClient()
  const [videos, setVideos] = useState<VideoMetadata[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadError, setUploadError] = useState("")
  const [deleteError, setDeleteError] = useState("")
  const [uploadSuccess, setUploadSuccess] = useState(false)

  useEffect(() => {
    fetchVideos()
  }, [])

  const fetchVideos = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) return

      const { data } = await supabase
        .from("videos_metadata")
        .select("*")
        .eq("user_id", user.id)
        .order("uploaded_at", { ascending: false })

      setVideos(data || [])
    } finally {
      setLoading(false)
    }
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setUploadError("")
    setUploadSuccess(false)
    setUploadProgress(0)

    try {
      const formData = new FormData()
      formData.append("file", file)

      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => Math.min(prev + Math.random() * 20, 85))
      }, 400)

      const response = await fetch("/api/upload/video", {
        method: "POST",
        body: formData,
      })

      clearInterval(progressInterval)
      setUploadProgress(100)

      const data = await response.json()

      if (!response.ok) {
        setUploadError(data.error || "Upload failed")
        return
      }

      setUploadSuccess(true)
      await fetchVideos()
      e.target.value = ""
      setTimeout(() => {
        setUploadSuccess(false)
        setUploadProgress(0)
      }, 2000)
    } catch (error) {
      setUploadError("Đã xảy ra lỗi trong quá trình tải lên")
      console.error("[v0] Upload error:", error)
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (id: string) => {
    setDeleteError("")
    try {
      const response = await fetch(`/api/delete/video/${id}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (!response.ok) {
        setDeleteError(data.error || "Delete failed")
        return
      }

      await fetchVideos()
    } catch (error) {
      setDeleteError("Đã xảy ra lỗi trong quá trình xóa")
      console.error("[v0] Delete error:", error)
    }
  }

  const filteredVideos = videos.filter((vid) => vid.filename.toLowerCase().includes(searchTerm.toLowerCase()))

  const totalSize = videos.reduce((acc, vid) => acc + (vid.size_bytes || 0), 0)
  const totalSizeGB = (totalSize / (1024 * 1024 * 1024)).toFixed(2)

  const formatDuration = (seconds?: number) => {
    if (!seconds) return "N/A"
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = Math.floor(seconds % 60)

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
    }
    return `${minutes}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Quản lý video</h1>
          <p className="text-muted-foreground">
            {videos.length} video • {totalSizeGB} GB
          </p>
        </div>
        <label>
          <input type="file" accept="video/*" onChange={handleUpload} disabled={uploading} className="hidden" />
          <Button
            disabled={uploading}
            onClick={(e) => {
              const input = (e.target as HTMLElement).previousElementSibling as HTMLInputElement
              input.click()
            }}
            className="gap-2 w-full md:w-auto"
          >
            <Upload className="w-4 h-4" />
            {uploading ? `Đang tải (${uploadProgress.toFixed(0)}%)` : "Tải lên video"}
          </Button>
        </label>
      </div>

      {uploadSuccess && (
        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-green-800 text-sm">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span>Tải lên thành công!</span>
        </div>
      )}

      {uploadError && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{uploadError}</span>
        </div>
      )}

      {deleteError && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{deleteError}</span>
        </div>
      )}

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Tìm kiếm video theo tên..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-background border-border"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : filteredVideos.length === 0 ? (
        <Card className="border-border">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="rounded-full bg-muted p-4 mb-4">
              <Video className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground font-medium mb-2">
              {videos.length === 0 ? "Chưa có video" : "Không tìm thấy video"}
            </p>
            <p className="text-sm text-muted-foreground">
              {videos.length === 0
                ? "Bắt đầu bằng cách tải lên video đầu tiên của bạn"
                : "Thử tìm kiếm với từ khóa khác"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredVideos.map((video) => (
            <Card
              key={video.id}
              className="border-border overflow-hidden hover:shadow-md hover:border-primary/50 transition-all group"
            >
              <div className="aspect-video bg-muted flex items-center justify-center relative overflow-hidden">
                {video.thumbnail_url ? (
                  <img
                    src={video.thumbnail_url || "/placeholder.svg"}
                    alt={video.filename}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <Video className="w-12 h-12 text-muted-foreground" />
                )}
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="rounded-full p-3"
                    onClick={() => video.url && window.open(video.url, "_blank")}
                  >
                    <Play className="w-6 h-6 fill-current" />
                  </Button>
                </div>
              </div>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm truncate" title={video.filename}>
                  {video.filename}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                  <div>
                    <p className="font-medium text-foreground text-xs mb-1">Ngày tải</p>
                    <p>{new Date(video.uploaded_at).toLocaleDateString("vi-VN")}</p>
                  </div>
                  <div>
                    <p className="font-medium text-foreground text-xs mb-1">Thời lượng</p>
                    <p>{formatDuration(video.duration_seconds)}</p>
                  </div>
                  {video.size_bytes && (
                    <div>
                      <p className="font-medium text-foreground text-xs mb-1">Kích thước</p>
                      <p>{(video.size_bytes / 1024 / 1024).toFixed(1)} MB</p>
                    </div>
                  )}
                  {video.width && video.height && (
                    <div>
                      <p className="font-medium text-foreground text-xs mb-1">Độ phân giải</p>
                      <p>
                        {video.width}×{video.height}
                      </p>
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  {video.url && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(video.url, "_blank")}
                      className="flex-1 gap-1"
                    >
                      <Download className="w-3 h-3" />
                      Mở
                    </Button>
                  )}
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(video.id)}
                    className="flex-1 gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    Xóa
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
