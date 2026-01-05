/**
 * Feature Flags Configuration
 * Control feature availability across the application
 */

export const featureFlags = {
  // Core Features
  enableWebSockets: process.env.NEXT_PUBLIC_ENABLE_WEBSOCKETS === "true",
  enableRealtimeNotifications: process.env.NEXT_PUBLIC_ENABLE_REALTIME_NOTIFICATIONS === "true",
  enableEmailNotifications: process.env.ENABLE_EMAIL_NOTIFICATIONS === "true",
  enableSMSNotifications: process.env.ENABLE_SMS_NOTIFICATIONS === "true",
  enableAuditLogging: process.env.ENABLE_AUDIT_LOGGING === "true",
  enableBackupScheduler: process.env.ENABLE_BACKUP_SCHEDULER === "true",
  enableAutoDepreciation: process.env.ENABLE_AUTO_DEPRECIATION === "true",
  enableBulkOperations: process.env.ENABLE_BULK_OPERATIONS === "true",
  enableAdvancedReporting: process.env.ENABLE_ADVANCED_REPORTING === "true",
  enableAPIRateLimiting: process.env.ENABLE_API_RATE_LIMITING === "true",

  // Beta Features
  betaAIAssistant: process.env.NEXT_PUBLIC_BETA_AI_ASSISTANT === "true",
  betaMobileApp: process.env.NEXT_PUBLIC_BETA_MOBILE_APP === "true",
  betaBlockchainAudit: process.env.NEXT_PUBLIC_BETA_BLOCKCHAIN_AUDIT === "true",

  // Module-specific Features
  enableAssetTransfer: true,
  enableAssetDisposal: true,
  enableAssetRevaluation: true,
  enableAssetVerification: true,
  enableDepreciation: true,

  // Reporting Features
  enableIPSASReports: true,
  enableCustomReports: true,
  enableReportScheduling: true,
  enableReportExport: true,

  // Security Features
  enableTwoFactorAuth: false,
  enablePasswordExpiry: false,
  enableIPWhitelisting: false,
  enableSessionTimeout: true,

  // Performance Features
  enableCaching: process.env.CACHE_ENABLED === "true",
  enableQueryOptimization: true,
  enableLazyLoading: true,
  enableServiceWorker: false,
} as const

export type FeatureFlagKey = keyof typeof featureFlags
