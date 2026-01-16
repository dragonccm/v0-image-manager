import { createServerClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST() {
  try {
    const supabase = await createServerClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Check if user record exists
    const { data: existingUser } = await supabase.from("users").select("id").eq("id", user.id).single()

    if (!existingUser) {
      // Create user record
      const { error: insertError } = await supabase.from("users").insert({
        id: user.id,
        email: user.email || "",
        cloudflare_account_id: "",
        cloudflare_api_token: "",
        created_at: new Date().toISOString(),
      })

      if (insertError) {
        console.error("[v0] Error creating user record:", insertError)
        return NextResponse.json({ error: "Failed to initialize user" }, { status: 500 })
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[v0] Init error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
