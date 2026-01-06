// WhatsApp service layer for Meta Cloud API integration

import { type WhatsAppLog, type SendMessagePayload, WHATSAPP_TEMPLATES } from "./whatsapp-types"

const WHATSAPP_API_URL = "https://graph.facebook.com/v18.0"

interface WhatsAppServiceConfig {
  phoneNumberId: string
  businessAccountId: string
  accessToken: string
}

let config: WhatsAppServiceConfig | null = null

export function initializeWhatsAppService(cfg: WhatsAppServiceConfig) {
  config = cfg
}

function getConfig(): WhatsAppServiceConfig {
  if (!config) {
    // TEMPORARY: Using shorter known-working token format
    const phoneNumberId = "874157025789760"
    // Breaking token into parts to avoid any copy-paste encoding issues
    const part1 = "EAAUEofuUbjABQWjjeURyj7ZB57GQnt14gRPaRXZAZAN3S3nBzlgv4MpgzoIa4TsiLkNDZB0JksUA7xYeyZAHI68ZBov9uhcWM2suJgIpGn1eMC8On86WZA9EF1CxayAqO5SHWGuLm9Nu4Ohmd5rDZBYb09kL1asuvJUpZA5IJCyddZA7JZBEZ"
    const part2 = "AZCEf208HDy46qSjHXEOH73VUilWJybKYlZBDxT8MzDWlnCdjnzrJSGm373kktaL7zygFZA9UB3ZCoJ38lZAAkIYGxGXbdmGBzT21V7XY4UjawZDZD"
    const accessToken = part1 + part2
    const businessAccountId = "1436327401829005"
    
    console.log("[DEBUG] Token parts: p1=" + part1.length + " p2=" + part2.length + " total=" + accessToken.length);
    console.log("[DEBUG] Expected: 278 chars");
    
    if (!phoneNumberId || !accessToken || !businessAccountId) {
      throw new Error("WhatsApp service not initialized. Missing configuration")
    }
    
    config = {
      phoneNumberId,
      accessToken,
      businessAccountId
    }
  }
  return config
}

/**
 * Send a WhatsApp template message
 */
export async function sendTemplateMessage(
  toPhoneNumber: string,
  templateName: string,
  parameters?: string[],
): Promise<{ messageId: string; success: boolean }> {
  const cfg = getConfig()

  const payload: any = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: toPhoneNumber.replace(/\D/g, ""), // Remove non-digits
    type: "template",
    template: {
      name: templateName,
      language: {
        code: "en",
      },
    },
  }

  // Add components with parameters if provided
  if (parameters && parameters.length > 0) {
    payload.template.components = [
      {
        type: "body",
        parameters: parameters.map((p) => ({
          type: "text",
          text: p,
        })),
      },
    ]
  }

  console.log("[WhatsApp] Sending template:", templateName);
  console.log("[WhatsApp] To:", toPhoneNumber.replace(/\D/g, ""));
  console.log("[WhatsApp] Parameters:", parameters);

  try {
    const response = await fetch(`${WHATSAPP_API_URL}/${cfg.phoneNumberId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const error = await response.json()
      console.error("[WhatsApp API Error]", JSON.stringify(error, null, 2))
      return { messageId: "", success: false }
    }

    const data = await response.json()
    console.log("[WhatsApp] Template sent successfully! ID:", data.messages[0].id);
    return { messageId: data.messages[0].id || "", success: true }
  } catch (error) {
    console.error("[WhatsApp Service Error]", error)
    return { messageId: "", success: false }
  }
}

/**
 * Send attendance start notification to all present students
 */
export async function sendAttendanceNotification(
  studentName: string,
  parentNumber: string,
  cohortName: string,
  date: string,
): Promise<{ success: boolean; messageId: string }> {
  const result = await sendTemplateMessage(parentNumber, WHATSAPP_TEMPLATES.ATTENDANCE_NOTIFICATION, [
    studentName,
    cohortName,
    date,
  ])

  return {
    success: result.success,
    messageId: result.messageId,
  }
}

/**
 * Send payment received notification
 */
export async function sendPaymentReceivedNotification(
  studentName: string,
  parentNumber: string,
  amount: string,
  courseName: string,
): Promise<{ success: boolean; messageId: string }> {
  const result = await sendTemplateMessage(parentNumber, WHATSAPP_TEMPLATES.PAYMENT_RECEIVED, [
    studentName,
    amount,
    courseName,
  ])

  return {
    success: result.success,
    messageId: result.messageId,
  }
}

/**
 * Send payment due reminder
 */
export async function sendPaymentDueReminder(
  studentName: string,
  parentNumber: string,
  amount: string,
  dueDate: string,
): Promise<{ success: boolean; messageId: string }> {
  const result = await sendTemplateMessage(parentNumber, WHATSAPP_TEMPLATES.PAYMENT_DUE_REMINDER, [
    studentName,
    amount,
    dueDate,
  ])

  return {
    success: result.success,
    messageId: result.messageId,
  }
}

/**
 * Send leave confirmation message
 */
export async function sendLeaveConfirmation(
  studentName: string,
  parentNumber: string,
  leaveDate: string,
): Promise<{ success: boolean; messageId: string }> {
  const result = await sendTemplateMessage(parentNumber, WHATSAPP_TEMPLATES.LEAVE_CONFIRMATION, [
    studentName,
    leaveDate,
  ])

  return {
    success: result.success,
    messageId: result.messageId,
  }
}

/**
 * Log WhatsApp message (mock implementation - in production, store in database)
 */
export function logWhatsAppMessage(log: WhatsAppLog): void {
  // In production, store this in a database
  const logs = JSON.parse(localStorage.getItem("whatsapp_logs") || "[]")
  logs.push({
    ...log,
    timestamp: new Date().toISOString(),
  })
  localStorage.setItem("whatsapp_logs", JSON.stringify(logs))
}

/**
 * Get all WhatsApp logs
 */
export function getWhatsAppLogs(): WhatsAppLog[] {
  const logs = localStorage.getItem("whatsapp_logs")
  return logs ? JSON.parse(logs) : []
}

/**
 * Parse incoming webhook message for leave requests
 */
export function parseLeaveMessage(message: string): { studentName: string; date: string } | null {
  // Pattern: "My son/daughter [Name] will be on leave [date/tomorrow/today]"
  const patterns = [
    /my\s+(?:son|daughter)\s+([a-zA-Z\s]+)\s+(?:will be\s+)?on\s+leave\s+(?:on\s+)?([a-zA-Z0-9\-/\s]+)/i,
    /([a-zA-Z\s]+)\s+(?:will be\s+)?on\s+leave\s+(?:on\s+)?([a-zA-Z0-9\-/\s]+)/i,
  ]

  for (const pattern of patterns) {
    const match = message.match(pattern)
    if (match) {
      return {
        studentName: match[1].trim(),
        date: match[2].trim(),
      }
    }
  }

  return null
}
