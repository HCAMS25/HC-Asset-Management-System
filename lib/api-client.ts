/**
 * API Client Utility
 * Handles all HTTP requests with error handling, retries, and loading states
 */

import { API_CONFIG } from "@/docs/api-contracts"

interface ApiConfiguration {
  baseURL: string
  timeout: number
  retryAttempts: number
  authMethod: "bearer" | "apikey" | "oauth" | "basic"
  apiKey?: string
  refreshToken?: string
  sslVerify: boolean
  compression: boolean
  logging: boolean
  autoRetry: boolean
}

export class ApiClient {
  private static config: ApiConfiguration = {
    baseURL: API_CONFIG.BASE_URL,
    timeout: API_CONFIG.TIMEOUT,
    retryAttempts: API_CONFIG.RETRY_ATTEMPTS,
    authMethod: "bearer",
    sslVerify: true,
    compression: true,
    logging: true,
    autoRetry: true,
  }

  static updateConfig(newConfig: Partial<ApiConfiguration>) {
    this.config = { ...this.config, ...newConfig }

    if (this.config.logging) {
      console.log("[v0] API configuration updated:", newConfig)
    }
  }

  static getConfig(): ApiConfiguration {
    return { ...this.config }
  }

  static async loadConfigFromServer(): Promise<void> {
    try {
      const response = await fetch("/api/admin/api-config")
      if (response.ok) {
        const config = await response.json()
        this.updateConfig(config)
      }
    } catch (error) {
      console.error("[v0] Failed to load API configuration:", error)
    }
  }

  /**
   * Generic GET request
   */
  static async get<T>(endpoint: string, params?: Record<string, any>): Promise<T> {
    const url = new URL(`${this.config.baseURL}${endpoint}`)

    if (params) {
      Object.keys(params).forEach((key) => {
        if (params[key] !== undefined && params[key] !== null) {
          url.searchParams.append(key, params[key].toString())
        }
      })
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout * 1000)

    try {
      const response = await fetch(url.toString(), {
        method: "GET",
        headers: this.getHeaders(),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)
      return this.handleResponse<T>(response)
    } catch (error) {
      clearTimeout(timeoutId)
      if (this.config.autoRetry && this.config.retryAttempts > 0) {
        return this.withRetry(() => this.get<T>(endpoint, params))
      }
      throw error
    }
  }

  /**
   * Generic POST request
   */
  static async post<T>(endpoint: string, data: any): Promise<T> {
    const response = await fetch(`${this.config.baseURL}${endpoint}`, {
      method: "POST",
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    })

    return this.handleResponse<T>(response)
  }

  /**
   * Generic PATCH request
   */
  static async patch<T>(endpoint: string, data: any): Promise<T> {
    const response = await fetch(`${this.config.baseURL}${endpoint}`, {
      method: "PATCH",
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    })

    return this.handleResponse<T>(response)
  }

  /**
   * Generic DELETE request
   */
  static async delete<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${this.config.baseURL}${endpoint}`, {
      method: "DELETE",
      headers: this.getHeaders(),
    })

    return this.handleResponse<T>(response)
  }

  /**
   * File upload request
   */
  static async uploadFile<T>(endpoint: string, formData: FormData): Promise<T> {
    const headers = this.getHeaders()
    delete headers["Content-Type"] // Let browser set it with boundary

    const response = await fetch(`${this.config.baseURL}${endpoint}`, {
      method: "POST",
      headers,
      body: formData,
    })

    return this.handleResponse<T>(response)
  }

  /**
   * Handle API response
   */
  private static async handleResponse<T>(response: Response): Promise<T> {
    const contentType = response.headers.get("content-type")

    if (this.config.logging) {
      console.log("[v0] API Response:", {
        url: response.url,
        status: response.status,
        contentType,
      })
    }

    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`

      if (contentType?.includes("application/json")) {
        try {
          const errorData = await response.json()
          errorMessage = errorData.error || errorData.message || errorMessage
          console.error("[v0] API Error Response:", errorData)
          if (response.status === 401) {
            return errorData as T
          }
        } catch (e) {
          console.error("[v0] Failed to parse error response:", e)
        }
      }

      throw new Error(errorMessage)
    }

    if (contentType?.includes("application/json")) {
      const result = await response.json()

      if (this.config.logging) {
        console.log("[v0] API Response Body:", result)
      }

      // Don't throw here - the response format includes success: boolean
      return result
    }

    // For non-JSON responses (e.g., file downloads)
    return response as any
  }

  /**
   * Retry logic for failed requests
   */
  static async withRetry<T>(fn: () => Promise<T>, retries = this.config.retryAttempts): Promise<T> {
    try {
      return await fn()
    } catch (error) {
      if (retries > 0) {
        await new Promise((resolve) => setTimeout(resolve, API_CONFIG.RETRY_DELAY))
        return this.withRetry(fn, retries - 1)
      }
      throw error
    }
  }

  static async testConnection(endpoint?: string): Promise<{ success: boolean; latency: number; error?: string }> {
    const testEndpoint = endpoint || "/health"
    const startTime = Date.now()

    try {
      await this.get(testEndpoint)
      return {
        success: true,
        latency: Date.now() - startTime,
      }
    } catch (error) {
      return {
        success: false,
        latency: Date.now() - startTime,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  private static getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    }

    if (this.config.compression) {
      headers["Accept-Encoding"] = "gzip, deflate"
    }

    // Add authentication based on configured method
    if (this.config.apiKey) {
      switch (this.config.authMethod) {
        case "bearer":
          headers["Authorization"] = `Bearer ${this.config.apiKey}`
          break
        case "apikey":
          headers["X-API-Key"] = this.config.apiKey
          break
        case "basic":
          headers["Authorization"] = `Basic ${btoa(this.config.apiKey)}`
          break
      }
    }

    return headers
  }
}
