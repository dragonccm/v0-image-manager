import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = await createClient()
    const videoId = params.id

    // Get authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get video metadata
    const { data: video, error: getError } = await supabase
      .from("videos_metadata")
      .select("*")
      .eq("id", videoId)
      .eq("user_id", user.id)
      .single()

    if (getError || !video) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 })
    }

    // Get user settings
    const { data: settings } = await supabase
      .from("users")
      .select("cloudflare_account_id, cloudflare_api_token")
      .eq("id", user.id)
      .single()

    // Delete from Cloudflare if API token is available
    if (settings?.cloudflare_api_token && video.cloudflare_id) {
      const cfResponse = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${settings.cloudflare_account_id}/stream/${video.cloudflare_id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${settings.cloudflare_api_token}`,
          },
        },
      )

      if (!cfResponse.ok) {
        console.error("[v0] Cloudflare delete failed:", await cfResponse.json())
      }
    }

    // Delete from database
    const { error: deleteError } = await supabase.from("videos_metadata").delete().eq("id", videoId)

    if (deleteError) {
      return NextResponse.json({ error: `Database error: ${deleteError.message}` }, { status: 500 })
    }

    // Log activity
    await supabase.from("activity_log").insert({
      user_id: user.id,
      action: "video_deleted",
      resource_type: "video",
      resource_id: video.cloudflare_id,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Delete video error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
