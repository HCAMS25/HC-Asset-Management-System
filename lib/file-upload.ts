import { EnvConfigManager } from "./env-config"

/**
 * File Upload Handler
 * Handles file uploads for documents, images, and bulk imports
 */

export interface UploadOptions {
  maxSize?: number
  allowedTypes?: string[]
  folder?: string
}

export interface UploadResult {
  success: boolean
  url?: string
  filename?: string
  size?: number
  error?: string
}

export class FileUploadService {
  private static maxSize = Number.parseInt(EnvConfigManager.get("UPLOAD_MAX_SIZE", "10485760")) // 10MB default
  private static allowedTypes = EnvConfigManager.get(
    "UPLOAD_ALLOWED_TYPES",
    "image/jpeg,image/png,application/pdf,text/csv",
  ).split(",")

  /**
   * Upload file to server
   */
  static async uploadFile(file: File, options: UploadOptions = {}): Promise<UploadResult> {
    const maxSize = options.maxSize || this.maxSize
    const allowedTypes = options.allowedTypes || this.allowedTypes
    const folder = options.folder || "uploads"

    // Validate file size
    if (file.size > maxSize) {
      return {
        success: false,
        error: `File size exceeds maximum allowed size of ${this.formatBytes(maxSize)}`,
      }
    }

    // Validate file type
    if (!allowedTypes.includes(file.type)) {
      return {
        success: false,
        error: `File type ${file.type} is not allowed. Allowed types: ${allowedTypes.join(", ")}`,
      }
    }

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("folder", folder)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      const result = await response.json()

      if (!response.ok) {
        return {
          success: false,
          error: result.error || "Upload failed",
        }
      }

      return {
        success: true,
        url: result.url,
        filename: result.filename,
        size: file.size,
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Upload failed",
      }
    }
  }

  /**
   * Upload multiple files
   */
  static async uploadMultiple(files: File[], options: UploadOptions = {}): Promise<UploadResult[]> {
    return Promise.all(files.map((file) => this.uploadFile(file, options)))
  }

  /**
   * Format bytes to human-readable string
   */
  private static formatBytes(bytes: number): string {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i]
  }

  /**
   * Delete file from server
   */
  static async deleteFile(url: string): Promise<boolean> {
    try {
      const response = await fetch("/api/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      })

      return response.ok
    } catch (error) {
      console.error("Failed to delete file:", error)
      return false
    }
  }
}
