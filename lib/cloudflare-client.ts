interface CloudflareConfig {
  accountId: string
  zoneId: string
  apiToken: string
}

export class CloudflareClient {
  private config: CloudflareConfig
  private baseUrl = "https://api.cloudflare.com/client/v4"

  constructor(config: CloudflareConfig) {
    this.config = config
  }

  private async request(method: string, path: string, body?: unknown) {
    const url = `${this.baseUrl}${path}`
    const response = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${this.config.apiToken}`,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
    })

    if (!response.ok) {
      throw new Error(`Cloudflare API error: ${response.statusText}`)
    }

    return response.json()
  }

  // Images API
  async listImages(params?: { limit?: number; offset?: number }) {
    const searchParams = new URLSearchParams()
    if (params?.limit) searchParams.append("limit", params.limit.toString())
    if (params?.offset) searchParams.append("offset", params.offset.toString())

    return this.request("GET", `/accounts/${this.config.accountId}/images/v1?${searchParams.toString()}`)
  }

  async uploadImage(formData: FormData) {
    const url = `${this.baseUrl}/accounts/${this.config.accountId}/images/v1`
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.config.apiToken}`,
      },
      body: formData,
    })

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`)
    }

    return response.json()
  }

  async deleteImage(imageId: string) {
    return this.request("DELETE", `/accounts/${this.config.accountId}/images/v1/${imageId}`)
  }

  // Stream API
  async listVideos(params?: { limit?: number; offset?: number }) {
    const searchParams = new URLSearchParams()
    if (params?.limit) searchParams.append("limit", params.limit.toString())
    if (params?.offset) searchParams.append("offset", params.offset.toString())

    return this.request("GET", `/accounts/${this.config.accountId}/stream?${searchParams.toString()}`)
  }

  async uploadVideo(formData: FormData) {
    const url = `${this.baseUrl}/accounts/${this.config.accountId}/stream`
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.config.apiToken}`,
      },
      body: formData,
    })

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`)
    }

    return response.json()
  }

  async deleteVideo(videoId: string) {
    return this.request("DELETE", `/accounts/${this.config.accountId}/stream/${videoId}`)
  }
}
