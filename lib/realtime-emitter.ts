import { RealtimeEvent, RealtimeChannel } from "./realtime-types"

/**
 * Utility for emitting real-time events from API routes and server actions
 */
export class RealtimeEmitter {
  private static async emit(channel: string | null, event: RealtimeEvent, data: any, userId?: string) {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/realtime/emit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, event, data, userId }),
      })
    } catch (error) {
      console.error("[v0] Failed to emit real-time event:", error)
    }
  }

  // Asset events
  static async assetCreated(asset: any) {
    await this.emit(RealtimeChannel.ASSETS, RealtimeEvent.ASSET_CREATED, asset)
    await this.emit(RealtimeChannel.DASHBOARD, RealtimeEvent.DASHBOARD_METRICS_UPDATE, { type: "asset_created" })
  }

  static async assetUpdated(asset: any) {
    await this.emit(RealtimeChannel.ASSETS, RealtimeEvent.ASSET_UPDATED, asset)
  }

  // Disposal events
  static async disposalSubmitted(disposal: any, approverIds: string[]) {
    await this.emit(RealtimeChannel.DISPOSALS, RealtimeEvent.DISPOSAL_SUBMITTED, disposal)

    // Notify approvers
    for (const approverId of approverIds) {
      await this.emit(
        null,
        RealtimeEvent.NOTIFICATION_NEW,
        {
          type: "disposal_approval_required",
          disposal,
        },
        approverId,
      )
    }
  }

  static async disposalApproved(disposal: any) {
    await this.emit(RealtimeChannel.DISPOSALS, RealtimeEvent.DISPOSAL_APPROVED, disposal)
    await this.emit(
      null,
      RealtimeEvent.NOTIFICATION_NEW,
      {
        type: "disposal_approved",
        disposal,
      },
      disposal.initiatorId,
    )
  }

  // Transfer events
  static async transferSubmitted(transfer: any, approverId: string) {
    await this.emit(RealtimeChannel.TRANSFERS, RealtimeEvent.TRANSFER_SUBMITTED, transfer)
    await this.emit(
      null,
      RealtimeEvent.NOTIFICATION_NEW,
      {
        type: "transfer_approval_required",
        transfer,
      },
      approverId,
    )
  }

  // Verification events
  static async verificationProgress(exerciseId: string, progress: any) {
    await this.emit(RealtimeChannel.VERIFICATIONS, RealtimeEvent.VERIFICATION_PROGRESS, {
      exerciseId,
      progress,
    })
  }

  static async verificationAssetScanned(exerciseId: string, asset: any, officer: any) {
    await this.emit(RealtimeChannel.VERIFICATIONS, RealtimeEvent.VERIFICATION_ASSET_SCANNED, {
      exerciseId,
      asset,
      officer,
      timestamp: new Date(),
    })
  }

  // Dashboard metrics
  static async dashboardMetricsUpdate(metrics: any) {
    await this.emit(RealtimeChannel.DASHBOARD, RealtimeEvent.DASHBOARD_METRICS_UPDATE, metrics)
  }
}
