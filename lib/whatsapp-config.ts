// Configuration helper to validate WhatsApp environment variables

export interface WhatsAppConfig {
  phoneNumberId: string
  businessAccountId: string
  accessToken: string
  verifyToken: string
}

/**
 * Get WhatsApp configuration from environment variables
 * Throws error if required variables are missing
 */
export function getWhatsAppConfig(): WhatsAppConfig {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID
  const businessAccountId = process.env.WHATSAPP_BUSINESS_ACCOUNT_ID
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN

  const missingVars: string[] = []

  if (!phoneNumberId) missingVars.push("WHATSAPP_PHONE_NUMBER_ID")
  if (!businessAccountId) missingVars.push("WHATSAPP_BUSINESS_ACCOUNT_ID")
  if (!accessToken) missingVars.push("WHATSAPP_ACCESS_TOKEN")
  if (!verifyToken) missingVars.push("WHATSAPP_VERIFY_TOKEN")

  if (missingVars.length > 0) {
    throw new Error(
      `Missing required WhatsApp environment variables: ${missingVars.join(", ")}. ` +
        `See ENVIRONMENT_SETUP.md for instructions.`,
    )
  }

  return {
    phoneNumberId,
    businessAccountId,
    accessToken,
    verifyToken,
  }
}

/**
 * Check if WhatsApp is properly configured
 */
export function isWhatsAppConfigured(): boolean {
  try {
    getWhatsAppConfig()
    return true
  } catch {
    return false
  }
}

/**
 * Get helpful error message if WhatsApp is not configured
 */
export function getWhatsAppConfigError(): string | null {
  try {
    getWhatsAppConfig()
    return null
  } catch (error) {
    return error instanceof Error ? error.message : "Unknown error"
  }
}
