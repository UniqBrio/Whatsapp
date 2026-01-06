import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import { WhatsAppLog } from "@/lib/db-models"

// GET WhatsApp logs - filter by status, parentNumber, or date range
export async function GET(request: NextRequest) {
  try {
    await dbConnect()

    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get("status")
    const parentNumber = searchParams.get("parentNumber")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    let query: any = {}

    if (status) {
      query.status = status
    }

    if (parentNumber) {
      query.parentNumber = parentNumber
    }

    if (startDate && endDate) {
      query.timestamp = { $gte: startDate, $lte: endDate }
    }

    const logs = await WhatsAppLog.find(query).sort({ timestamp: -1, createdAt: -1 }).limit(100)

    return NextResponse.json({ success: true, data: logs })
  } catch (error) {
    console.error("Error fetching WhatsApp logs:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch WhatsApp logs" }, { status: 500 })
  }
}

// POST - Create a new WhatsApp log entry
export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    const body = await request.json()
    const { studentId, messageId, direction, messageType, content, status = "sent", timestamp } = body

    if (!messageId || !direction || !messageType || !content) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: messageId, direction, messageType, content" },
        { status: 400 }
      )
    }

    const log = await WhatsAppLog.create({
      studentId,
      messageId,
      direction,
      messageType,
      content,
      status,
      timestamp,
    })

    return NextResponse.json({ success: true, data: log }, { status: 201 })
  } catch (error) {
    console.error("Error creating WhatsApp log:", error)
    return NextResponse.json({ success: false, error: "Failed to create WhatsApp log" }, { status: 500 })
  }
}
