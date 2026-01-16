import { createServerClient } from "@/lib/supabase/server"

export async function ensureUserRecord(userId: string, email?: string) {
  const supabase = await createServerClient()

  // Check if user record exists
  const { data: existingUser } = await supabase.from("users").select("id").eq("id", userId).single()

  if (!existingUser) {
    // Create user record
    const { error } = await supabase.from("users").insert({
      id: userId,
      email: email || "",
      cloudflare_account_id: "",
      cloudflare_api_token: "",
      created_at: new Date().toISOString(),
    })

    if (error) {
      console.error("[v0] Error creating user record:", error)
    }
  }
}
