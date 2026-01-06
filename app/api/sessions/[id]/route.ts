import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import { Session } from "@/lib/db-models"

// PUT - Update a session log
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    const body = await request.json()

    const log = await Session.findByIdAndUpdate(params.id, body, {
      new: true,
      runValidators: true,
    })

    if (!log) {
      return NextResponse.json({ success: false, error: "Session log not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: log })
  } catch (error) {
    console.error("Error updating session log:", error)
    return NextResponse.json({ success: false, error: "Failed to update session log" }, { status: 500 })
  }
}
