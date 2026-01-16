import { createClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = await createClient()
    const imageId = params.id

    // Get authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get image metadata
    const { data: image, error: getError } = await supabase
      .from("images_metadata")
      .select("*")
      .eq("id", imageId)
      .eq("user_id", user.id)
      .single()

    if (getError || !image) {
      return NextResponse.json({ error: "Image not found" }, { status: 404 })
    }

    // Get user settings
    const { data: settings } = await supabase
      .from("users")
      .select("cloudflare_account_id, cloudflare_api_token")
      .eq("id", user.id)
      .single()

    // Delete from Cloudflare if API token is available
    if (settings?.cloudflare_api_token && image.cloudflare_id) {
      const cfResponse = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${settings.cloudflare_account_id}/images/v1/${image.cloudflare_id}`,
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
    const { error: deleteError } = await supabase.from("images_metadata").delete().eq("id", imageId)

    if (deleteError) {
      return NextResponse.json({ error: `Database error: ${deleteError.message}` }, { status: 500 })
    }

    // Log activity
    await supabase.from("activity_log").insert({
      user_id: user.id,
      action: "image_deleted",
      resource_type: "image",
      resource_id: image.cloudflare_id,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Delete image error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
