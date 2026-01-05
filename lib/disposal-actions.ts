// Server action for handling disposal approval/rejection with audit logging
// This ensures all decisions are tracked securely on the server

interface DisposalAuditLog {
  id: string
  disposalRequestId: string
  approverName: string
  approverEmail: string
  decision: "approved" | "rejected"
  remarks: string
  timestamp: string
  assetName: string
  assetNBV: number
}

// Simulate database storage of audit logs
const auditLogs: DisposalAuditLog[] = []

export async function handleDisposalApproval(
  disposalId: string,
  assetName: string,
  assetNBV: number,
  approverName: string,
  approverEmail: string,
  notes: string,
) {
  try {
    const auditEntry: DisposalAuditLog = {
      id: `AUD-${Date.now()}`,
      disposalRequestId: disposalId,
      approverName,
      approverEmail,
      decision: "approved",
      remarks: notes,
      timestamp: new Date().toISOString(),
      assetName,
      assetNBV,
    }

    auditLogs.push(auditEntry)
    console.log("[v0] Disposal approved and logged:", auditEntry)

    await sendApprovalEmail({
      disposalId,
      assetName,
      approverName,
      approverEmail,
      notes,
    })

    return {
      success: true,
      auditId: auditEntry.id,
      message: "Disposal approved successfully",
    }
  } catch (error) {
    console.error("[v0] Error processing disposal approval:", error)
    throw new Error("Failed to process disposal approval")
  }
}

export async function handleDisposalRejection(
  disposalId: string,
  assetName: string,
  approverName: string,
  approverEmail: string,
  rejectionRemarks: string,
  notes: string,
) {
  try {
    const auditEntry: DisposalAuditLog = {
      id: `AUD-${Date.now()}`,
      disposalRequestId: disposalId,
      approverName,
      approverEmail,
      decision: "rejected",
      remarks: `Rejection: ${rejectionRemarks}\nNotes: ${notes}`,
      timestamp: new Date().toISOString(),
      assetName,
      assetNBV: 0,
    }

    auditLogs.push(auditEntry)
    console.log("[v0] Disposal rejected and logged:", auditEntry)

    await sendRejectionEmail({
      disposalId,
      assetName,
      approverName,
      approverEmail,
      rejectionRemarks,
    })

    return {
      success: true,
      auditId: auditEntry.id,
      message: "Disposal rejected and officer notified",
    }
  } catch (error) {
    console.error("[v0] Error processing disposal rejection:", error)
    throw new Error("Failed to process disposal rejection")
  }
}

export function getDisposalAuditTrail(disposalId: string) {
  return auditLogs.filter((log) => log.disposalRequestId === disposalId)
}

// Email sending functions (mock implementation)
async function sendApprovalEmail({
  disposalId,
  assetName,
  approverName,
  approverEmail,
  notes,
}: {
  disposalId: string
  assetName: string
  approverName: string
  approverEmail: string
  notes: string
}) {
  console.log("[v0] Email sent to asset officer - Disposal approved:", {
    disposalId,
    assetName,
    approverName,
    timestamp: new Date().toISOString(),
  })

  // In production, integrate with email service like SendGrid, Resend, or AWS SES
  // Example: await resend.emails.send({ to: officerEmail, subject: "...", ... })
}

async function sendRejectionEmail({
  disposalId,
  assetName,
  approverName,
  approverEmail,
  rejectionRemarks,
}: {
  disposalId: string
  assetName: string
  approverName: string
  approverEmail: string
  rejectionRemarks: string
}) {
  console.log("[v0] Email sent to asset officer - Disposal rejected:", {
    disposalId,
    assetName,
    approverName,
    rejectionRemarks,
    timestamp: new Date().toISOString(),
  })

  // In production, integrate with email service
}
