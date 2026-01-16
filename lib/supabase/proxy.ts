import { type NextRequest, NextResponse } from "next/server"

export async function updateSession(request: NextRequest) {
  // via cookies, so we just pass the request through to maintain session
  const response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  return response
}
