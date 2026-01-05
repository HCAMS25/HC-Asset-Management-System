// Email notification service for disposal workflow
// Handles sending emails to officers and approvers

export interface DisposalNotification {
  type: "approval" | "rejection" | "submission"
  recipientEmail: string
  recipientName: string
  disposalId: string
  assetName: string
  assetId: string
  details: Record<string, string>
}

export async function sendDisposalNotification(notification: DisposalNotification) {
  const templates: Record<string, string> = {
    approval: generateApprovalTemplate(notification),
    rejection: generateRejectionTemplate(notification),
    submission: generateSubmissionTemplate(notification),
  }

  const emailBody = templates[notification.type]

  try {
    // Mock email logging - in production use actual email service
    console.log("[v0] Disposal notification queued:", {
      to: notification.recipientEmail,
      type: notification.type,
      disposalId: notification.disposalId,
      timestamp: new Date().toISOString(),
    })

    // Example integration points for real email services:
    // - Resend: await resend.emails.send({ from, to, subject, html })
    // - SendGrid: await sgMail.send({ to, from, subject, html })
    // - AWS SES: await ses.sendEmail({ Destination, Message })

    return {
      success: true,
      messageId: `MSG-${Date.now()}`,
    }
  } catch (error) {
    console.error("[v0] Failed to send notification:", error)
    throw new Error("Email notification failed")
  }
}

function generateApprovalTemplate(notification: DisposalNotification): string {
  return `
    <html>
      <body style="font-family: Arial, sans-serif; color: #333;">
        <h2>Disposal Request Approved</h2>
        <p>Dear ${notification.recipientName},</p>
        <p>Your disposal request for the following asset has been <strong>APPROVED</strong>:</p>
        
        <div style="background: #f5f5f5; padding: 15px; margin: 20px 0; border-radius: 5px;">
          <p><strong>Asset:</strong> ${notification.assetName}</p>
          <p><strong>Asset ID:</strong> ${notification.assetId}</p>
          <p><strong>Request ID:</strong> ${notification.disposalId}</p>
        </div>
        
        <p>The asset will be derecognized from the system. You will receive a confirmation receipt within 24 hours.</p>
        
        <p>Best regards,<br/>Fixed Asset Management System</p>
      </body>
    </html>
  `
}

function generateRejectionTemplate(notification: DisposalNotification): string {
  return `
    <html>
      <body style="font-family: Arial, sans-serif; color: #333;">
        <h2>Disposal Request Requires Revision</h2>
        <p>Dear ${notification.recipientName},</p>
        <p>Your disposal request for the following asset has been <strong>REJECTED</strong> and requires revision:</p>
        
        <div style="background: #fff5f5; padding: 15px; margin: 20px 0; border-radius: 5px; border-left: 4px solid #ff6b6b;">
          <p><strong>Asset:</strong> ${notification.assetName}</p>
          <p><strong>Asset ID:</strong> ${notification.assetId}</p>
          <p><strong>Request ID:</strong> ${notification.disposalId}</p>
          <p><strong>Rejection Remarks:</strong></p>
          <p>${notification.details.remarks || "No remarks provided"}</p>
        </div>
        
        <p>Please review the rejection remarks and resubmit with the required corrections.</p>
        
        <p>Best regards,<br/>Fixed Asset Management System</p>
      </body>
    </html>
  `
}

function generateSubmissionTemplate(notification: DisposalNotification): string {
  return `
    <html>
      <body style="font-family: Arial, sans-serif; color: #333;">
        <h2>Disposal Request Submitted for Approval</h2>
        <p>Dear ${notification.recipientName},</p>
        <p>A new disposal request has been submitted for your review:</p>
        
        <div style="background: #f0f7ff; padding: 15px; margin: 20px 0; border-radius: 5px;">
          <p><strong>Asset:</strong> ${notification.assetName}</p>
          <p><strong>Asset ID:</strong> ${notification.assetId}</p>
          <p><strong>Request ID:</strong> ${notification.disposalId}</p>
          <p><strong>Type:</strong> ${notification.details.type || "Unknown"}</p>
        </div>
        
        <p>Please log in to the FAMS system to review and take action on this request.</p>
        
        <p>Best regards,<br/>Fixed Asset Management System</p>
      </body>
    </html>
  `
}
