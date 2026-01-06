// WhatsApp types and constants for Meta Cloud API integration

export interface WhatsAppLog {
  id: string
  parentNumber: string
  templateName: string
  messageId: string
  status: "sent" | "delivered" | "read" | "failed"
  timestamp: string
  studentName?: string
  message?: string
}

export interface WhatsAppTemplate {
  name: string
  languageCode: string
}

export interface SendMessagePayload {
  messaging_product: "whatsapp"
  recipient_type: "individual"
  to: string
  type: "template" | "text"
  template?: {
    name: string
    language: {
      code: string
    }
    parameters?: {
      body: {
        parameters: Array<{ type: string; text?: string }>
      }
    }
  }
  text?: {
    preview_url: boolean
    body: string
  }
}

export interface WebhookMessage {
  from: string
  type: string
  text?: {
    body: string
  }
}

// Approved template names
export const WHATSAPP_TEMPLATES = {
  ATTENDANCE_NOTIFICATION: "attendance_notification",
  PAYMENT_RECEIVED: "payment_received",
  PAYMENT_DUE_REMINDER: "payment_due_reminder",
  LEAVE_CONFIRMATION: "leave_confirmation",
} as const

export const TEMPLATE_LANGUAGE = "en" // English
