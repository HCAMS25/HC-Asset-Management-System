/**
 * Real-time event types for type-safe WebSocket communication
 * This file contains shared types used by both client and server
 */
export enum RealtimeEvent {
  // Asset events
  ASSET_CREATED = "asset:created",
  ASSET_UPDATED = "asset:updated",
  ASSET_DELETED = "asset:deleted",

  // Disposal events
  DISPOSAL_SUBMITTED = "disposal:submitted",
  DISPOSAL_APPROVED = "disposal:approved",
  DISPOSAL_REJECTED = "disposal:rejected",
  DISPOSAL_COMPLETED = "disposal:completed",

  // Transfer events
  TRANSFER_SUBMITTED = "transfer:submitted",
  TRANSFER_APPROVED = "transfer:approved",
  TRANSFER_REJECTED = "transfer:rejected",

  // Revaluation events
  REVALUATION_SUBMITTED = "revaluation:submitted",
  REVALUATION_APPROVED = "revaluation:approved",

  // Verification events
  VERIFICATION_PROGRESS = "verification:progress",
  VERIFICATION_ASSET_SCANNED = "verification:asset_scanned",
  VERIFICATION_EXCEPTION_RAISED = "verification:exception",
  VERIFICATION_COMPLETED = "verification:completed",

  // Notification events
  NOTIFICATION_NEW = "notification:new",
  NOTIFICATION_READ = "notification:read",

  // Dashboard events
  DASHBOARD_METRICS_UPDATE = "dashboard:metrics",

  // Audit events
  AUDIT_LOG_ADDED = "audit:log_added",

  // User events
  USER_ONLINE = "user:online",
  USER_OFFLINE = "user:offline",
}

/**
 * Channel types for subscription management
 */
export enum RealtimeChannel {
  GLOBAL = "global",
  ASSETS = "assets",
  DISPOSALS = "disposals",
  TRANSFERS = "transfers",
  REVALUATIONS = "revaluations",
  VERIFICATIONS = "verifications",
  NOTIFICATIONS = "notifications",
  DASHBOARD = "dashboard",
  AUDIT = "audit",
}
