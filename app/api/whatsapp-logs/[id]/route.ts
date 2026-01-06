import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import { WhatsAppLog } from "@/lib/db-models"

// PUT - Update WhatsApp log status (for webhook status updates)
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    const body = await request.json()

    const log = await WhatsAppLog.findByIdAndUpdate(
      params.id,
      { status: body.status },
      {
        new: true,
        runValidators: true,
      }
    )

    if (!log) {
      return NextResponse.json({ success: false, error: "WhatsApp log not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: log })
  } catch (error) {
    console.error("Error updating WhatsApp log:", error)
    return NextResponse.json({ success: false, error: "Failed to update WhatsApp log" }, { status: 500 })
  }
}
