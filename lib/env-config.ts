/**
 * Environment Configuration Manager
 * Handles dynamic environment variable loading and validation
 */

export interface EnvVariable {
  key: string
  value: string
  type: "public" | "server" | "secret"
  category: "api" | "database" | "auth" | "integrations" | "features"
  required: boolean
  description: string
  lastModified?: string
  modifiedBy?: string
}

export class EnvConfigManager {
  private static instance: EnvConfigManager
  private config: Map<string, EnvVariable> = new Map()

  private constructor() {
    this.loadFromStorage()
  }

  static getInstance(): EnvConfigManager {
    if (!EnvConfigManager.instance) {
      EnvConfigManager.instance = new EnvConfigManager()
    }
    return EnvConfigManager.instance
  }

  /**
   * Load environment variables from localStorage (admin configured)
   * Falls back to process.env for default values
   */
  private loadFromStorage() {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("fams_env_config")
      if (stored) {
        try {
          const vars = JSON.parse(stored) as EnvVariable[]
          vars.forEach((v) => this.config.set(v.key, v))
        } catch (error) {
          console.error("[v0] Failed to load env config from storage:", error)
        }
      }
    }
  }

  /**
   * Get environment variable value
   * Priority: Admin configured > process.env > default
   */
  get(key: string, defaultValue?: string): string | undefined {
    const adminConfigured = this.config.get(key)
    if (adminConfigured) {
      return adminConfigured.value
    }

    // Check process.env for server-side
    if (typeof process !== "undefined" && process.env) {
      const envValue = process.env[key]
      if (envValue) return envValue
    }

    // Check window for client-side NEXT_PUBLIC_ variables
    if (typeof window !== "undefined" && key.startsWith("NEXT_PUBLIC_")) {
      const windowEnv = (window as any)[key]
      if (windowEnv) return windowEnv
    }

    return defaultValue
  }

  /**
   * Set environment variable (admin only)
   */
  set(variable: EnvVariable): void {
    this.config.set(variable.key, variable)
    this.saveToStorage()
    this.logChange("set", variable.key)
  }

  /**
   * Remove environment variable
   */
  remove(key: string): void {
    this.config.delete(key)
    this.saveToStorage()
    this.logChange("remove", key)
  }

  /**
   * Get all configured variables
   */
  getAll(): EnvVariable[] {
    return Array.from(this.config.values())
  }

  /**
   * Get variables by category
   */
  getByCategory(category: EnvVariable["category"]): EnvVariable[] {
    return this.getAll().filter((v) => v.category === category)
  }

  /**
   * Validate all required variables are set
   */
  validateRequired(): { valid: boolean; missing: string[] } {
    const missing: string[] = []
    this.config.forEach((v) => {
      if (v.required && (!v.value || v.value.trim() === "")) {
        missing.push(v.key)
      }
    })
    return {
      valid: missing.length === 0,
      missing,
    }
  }

  /**
   * Export all variables as .env format
   */
  exportAsEnv(): string {
    let output = "# FAMS Environment Configuration\n"
    output += `# Exported on ${new Date().toISOString()}\n\n`

    const byCategory = this.groupByCategory()

    Object.entries(byCategory).forEach(([category, vars]) => {
      output += `# ${category.toUpperCase()}\n`
      vars.forEach((v) => {
        output += `${v.key}=${v.value}\n`
      })
      output += "\n"
    })

    return output
  }

  /**
   * Import variables from .env format
   */
  importFromEnv(envContent: string): void {
    const lines = envContent.split("\n")
    lines.forEach((line) => {
      // Skip comments and empty lines
      if (line.trim().startsWith("#") || line.trim() === "") return

      const [key, ...valueParts] = line.split("=")
      const value = valueParts.join("=").trim()

      if (key && value) {
        // Infer category and type from key name
        const variable: EnvVariable = {
          key: key.trim(),
          value,
          type: key.startsWith("NEXT_PUBLIC_") ? "public" : "server",
          category: this.inferCategory(key),
          required: false,
          description: `Imported variable: ${key}`,
        }
        this.set(variable)
      }
    })
  }

  /**
   * Test connection/validity of a variable
   */
  async testVariable(key: string): Promise<{ success: boolean; message: string }> {
    const variable = this.config.get(key)
    if (!variable) {
      return { success: false, message: "Variable not found" }
    }

    // Test based on category
    switch (variable.category) {
      case "api":
        if (key.includes("URL")) {
          try {
            const response = await fetch(variable.value, { method: "HEAD" })
            return {
              success: response.ok,
              message: response.ok ? "API endpoint reachable" : `HTTP ${response.status}`,
            }
          } catch (error) {
            return { success: false, message: "Failed to reach endpoint" }
          }
        }
        break
      case "database":
        // Database connection would be tested server-side
        return { success: true, message: "Use server-side test for database connections" }
      default:
        return { success: true, message: "Variable configured" }
    }

    return { success: true, message: "Variable set" }
  }

  private saveToStorage() {
    if (typeof window !== "undefined") {
      const vars = this.getAll()
      localStorage.setItem("fams_env_config", JSON.stringify(vars))
    }
  }

  private logChange(action: string, key: string) {
    // Log to audit trail
    console.log(`[v0] Environment variable ${action}: ${key}`)
    // In production, this would call the audit API
  }

  private inferCategory(key: string): EnvVariable["category"] {
    if (key.includes("API") || key.includes("URL") || key.includes("ENDPOINT")) return "api"
    if (key.includes("DATABASE") || key.includes("DB")) return "database"
    if (key.includes("JWT") || key.includes("SESSION") || key.includes("AUTH")) return "auth"
    if (key.includes("SMTP") || key.includes("STORAGE") || key.includes("BUCKET")) return "integrations"
    if (key.includes("ENABLE") || key.includes("FEATURE") || key.includes("MODE")) return "features"
    return "api"
  }

  private groupByCategory(): Record<string, EnvVariable[]> {
    const grouped: Record<string, EnvVariable[]> = {
      api: [],
      database: [],
      auth: [],
      integrations: [],
      features: [],
    }

    this.config.forEach((v) => {
      grouped[v.category].push(v)
    })

    return grouped
  }
}

// Export singleton instance
export const envConfig = EnvConfigManager.getInstance()

// Helper function for easy access
export function getEnv(key: string, defaultValue?: string): string | undefined {
  return envConfig.get(key, defaultValue)
}
