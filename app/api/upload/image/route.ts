import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Get authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: settings, error: settingsError } = await supabase
      .from("users")
      .select("cloudflare_account_id, cloudflare_api_token")
      .eq("id", user.id)
      .single()

    if (settingsError || !settings?.cloudflare_api_token) {
      return NextResponse.json(
        { error: "Cloudflare credentials not configured. Please set them up in Settings." },
        { status: 400 },
      )
    }

    // Parse multipart form data
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Create FormData for Cloudflare API
    const cloudflareFormData = new FormData()
    cloudflareFormData.append("file", file)

    // Upload to Cloudflare Images
    const cfResponse = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${settings.cloudflare_account_id}/images/v1`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${settings.cloudflare_api_token}`,
        },
        body: cloudflareFormData,
      },
    )

    const cfData = await cfResponse.json()

    if (!cfResponse.ok) {
      return NextResponse.json({ error: cfData.errors?.[0]?.message || "Upload failed" }, { status: 400 })
    }

    // Save metadata to database
    const imageData = cfData.result
    const { error: dbError } = await supabase.from("images_metadata").insert({
      user_id: user.id,
      cloudflare_id: imageData.id,
      filename: file.name,
      url: imageData.variants?.[0] || "",
      size_bytes: file.size,
      width: imageData.meta?.width,
      height: imageData.meta?.height,
    })

    if (dbError) {
      return NextResponse.json({ error: "Failed to save metadata" }, { status: 500 })
    }

    // Log activity
    await supabase.from("activity_log").insert({
      user_id: user.id,
      action: "image_uploaded",
      resource_type: "image",
      resource_id: imageData.id,
    })

    return NextResponse.json({ success: true, data: imageData })
  } catch (error) {
    console.error("[v0] Image upload error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
