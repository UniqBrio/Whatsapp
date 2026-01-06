// Webhook endpoint for receiving incoming WhatsApp messages
import { parseLeaveMessage, logWhatsAppMessage, sendLeaveConfirmation } from "@/lib/whatsapp-service"
import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Webhook verification
    if (body.object === "whatsapp_business_account") {
      const entries = body.entry || []

      for (const entry of entries) {
        const changes = entry.changes || []

        for (const change of changes) {
          const value = change.value
          const messages = value.messages || []

          for (const message of messages) {
            const from = message.from
            const text = message.text?.body || ""
            const messageId = message.id

            // Parse leave request from message
            const leaveData = parseLeaveMessage(text)

            if (leaveData) {
              // Log the message
              logWhatsAppMessage({
                id: messageId,
                parentNumber: from,
                templateName: "leave_request_received",
                messageId: messageId,
                status: "received",
                timestamp: new Date().toISOString(),
                studentName: leaveData.studentName,
                message: text,
              })

              // Send confirmation
              await sendLeaveConfirmation(leaveData.studentName, from, leaveData.date)

              // Log confirmation
              logWhatsAppMessage({
                id: `conf_${messageId}`,
                parentNumber: from,
                templateName: "leave_confirmation",
                messageId: `conf_${messageId}`,
                status: "sent",
                timestamp: new Date().toISOString(),
                studentName: leaveData.studentName,
              })
            }
          }
        }
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[Webhook Error]", error)
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 })
  }
}

// GET handler for webhook verification
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const mode = searchParams.get("hub.mode")
  const token = searchParams.get("hub.verify_token")
  const challenge = searchParams.get("hub.challenge")

  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN || "your_verify_token"

  if (mode === "subscribe" && token === verifyToken) {
    return new NextResponse(challenge, { status: 200 })
  }

  return NextResponse.json({ error: "Unauthorized" }, { status: 403 })
}
