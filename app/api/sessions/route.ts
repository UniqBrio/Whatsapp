import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import { Session } from "@/lib/db-models"

// GET session logs - filter by cohortId or date range
export async function GET(request: NextRequest) {
  try {
    await dbConnect()

    const searchParams = request.nextUrl.searchParams
    const cohortId = searchParams.get("cohortId")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    let query: any = {}

    if (cohortId) {
      query.cohortId = cohortId
    }

    if (startDate && endDate) {
      query.date = { $gte: startDate, $lte: endDate }
    }

    const logs = await Session.find(query).sort({ date: -1, startTime: -1 })

    return NextResponse.json({ success: true, data: logs })
  } catch (error) {
    console.error("Error fetching session logs:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch session logs" }, { status: 500 })
  }
}

// POST - Create a new session log
export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    const body = await request.json()
    const { cohortId, title, date, duration, status = "scheduled" } = body

    if (!cohortId || !title || !date || !duration) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: cohortId, title, date, duration" },
        { status: 400 }
      )
    }

    const log = await Session.create({
      cohortId,
      title,
      date,
      duration,
      status,
    })

    return NextResponse.json({ success: true, data: log }, { status: 201 })
  } catch (error) {
    console.error("Error creating session log:", error)
    return NextResponse.json({ success: false, error: "Failed to create session log" }, { status: 500 })
  }
}
