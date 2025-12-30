/**
 * FAMS Configuration Manager
 * Centralized configuration with environment-specific overrides
 */

import { development } from "./environments/development"
import { staging } from "./environments/staging"
import { production } from "./environments/production"
import { featureFlags } from "./feature-flags"
import { abTests } from "./ab-tests"

export interface AppConfig {
  env: string
  isDevelopment: boolean
  isStaging: boolean
  isProduction: boolean
  app: {
    name: string
    version: string
    buildId: string
    url: string
    apiUrl: string
    wsUrl: string
  }
  database: {
    host: string
    port: number
    user: string
    password: string
    name: string
    connectionLimit: number
    timeout: number
    ssl: boolean
  }
  auth: {
    jwtSecret: string
    jwtExpiresIn: string
    refreshTokenSecret: string
    refreshTokenExpiresIn: string
    sessionCookieName: string
    csrfTokenSecret: string
  }
  upload: {
    maxSize: number
    allowedTypes: string[]
    destination: "local" | "s3" | "azure" | "gcs"
  }
  email: {
    host: string
    port: number
    secure: boolean
    user: string
    password: string
    from: string
    fromName: string
  }
  aws?: {
    accessKeyId: string
    secretAccessKey: string
    s3Bucket: string
    region: string
  }
  cache: {
    enabled: boolean
    ttl: number
    redis?: {
      host: string
      port: number
      password?: string
      db: number
    }
  }
  rateLimit: {
    windowMs: number
    maxRequests: number
    skipSuccessfulRequests: boolean
  }
  monitoring: {
    sentryDsn?: string
    sentryEnvironment: string
    sentryTracesSampleRate: number
    logToFile: boolean
    logFilePath: string
  }
  features: typeof featureFlags
  abTests: typeof abTests
}

/**
 * Get configuration based on NODE_ENV
 */
function getEnvironmentConfig() {
  const env = process.env.NODE_ENV || "development"

  switch (env) {
    case "production":
      return production
    case "staging":
      return staging
    case "development":
    default:
      return development
  }
}

/**
 * Build complete configuration
 */
export const config: AppConfig = {
  ...getEnvironmentConfig(),
  features: featureFlags,
  abTests: abTests,
}

/**
 * Helper to check if feature is enabled
 */
export function isFeatureEnabled(featureName: keyof typeof featureFlags): boolean {
  return config.features[featureName] === true
}

/**
 * Helper to get A/B test variant
 */
export function getABTestVariant(testName: keyof typeof abTests): "control" | "variant" {
  const test = config.abTests[testName]
  if (!test.enabled) return "control"

  // Simple random assignment based on percentage
  const random = Math.random() * 100
  return random < test.percentage ? "variant" : "control"
}

/**
 * Validate required configuration
 */
export function validateConfig(): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  // Check required database fields
  if (!config.database.host) errors.push("DB_HOST is required")
  if (!config.database.user) errors.push("DB_USER is required")
  if (!config.database.password) errors.push("DB_PASSWORD is required")
  if (!config.database.name) errors.push("DB_NAME is required")

  // Check required auth fields
  if (!config.auth.jwtSecret || config.auth.jwtSecret.length < 32) {
    errors.push("JWT_SECRET must be at least 32 characters")
  }
  if (!config.auth.refreshTokenSecret) {
    errors.push("REFRESH_TOKEN_SECRET is required")
  }

  // Production-specific checks
  if (config.isProduction) {
    if (!config.database.ssl) {
      errors.push("Database SSL must be enabled in production")
    }
    if (config.env === "development") {
      errors.push("NODE_ENV must be 'production' in production")
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  }
}

export default config
