import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import { Attendance } from "@/lib/db-models"

// GET attendance records - filter by studentId or date
export async function GET(request: NextRequest) {
  try {
    await dbConnect()

    const searchParams = request.nextUrl.searchParams
    const studentId = searchParams.get("studentId")
    const date = searchParams.get("date")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    let query: any = {}

    if (studentId) {
      query.studentId = studentId
    }

    if (date) {
      query.date = date
    } else if (startDate && endDate) {
      query.date = { $gte: startDate, $lte: endDate }
    }

    const attendance = await Attendance.find(query).sort({ date: -1, createdAt: -1 })

    return NextResponse.json({ success: true, data: attendance })
  } catch (error) {
    console.error("Error fetching attendance:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch attendance" }, { status: 500 })
  }
}

// POST - Mark attendance (single or bulk)
export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    const body = await request.json()

    // Support both single and bulk attendance marking
    const records = Array.isArray(body) ? body : [body]

    // Validate all records
    for (const record of records) {
      if (!record.studentId || !record.date || !record.status) {
        return NextResponse.json(
          { success: false, error: "Missing required fields: studentId, date, status" },
          { status: 400 }
        )
      }
    }

    // Use upsert to avoid duplicate entries for same student-date
    const operations = records.map((record) => ({
      updateOne: {
        filter: { studentId: record.studentId, date: record.date },
        update: { 
          $set: { 
            status: record.status,
            markedAt: new Date()
          } 
        },
        upsert: true,
      },
    }))

    const result = await Attendance.bulkWrite(operations)

    return NextResponse.json(
      {
        success: true,
        data: {
          upserted: result.upsertedCount,
          modified: result.modifiedCount,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Error marking attendance:", error)
    return NextResponse.json({ success: false, error: "Failed to mark attendance" }, { status: 500 })
  }
}

// DELETE attendance record
export async function DELETE(request: NextRequest) {
  try {
    await dbConnect()
    const searchParams = request.nextUrl.searchParams
    const studentId = searchParams.get("studentId")
    const date = searchParams.get("date")

    if (!studentId || !date) {
      return NextResponse.json(
        { success: false, error: "Missing required parameters: studentId, date" },
        { status: 400 }
      )
    }

    const result = await Attendance.findOneAndDelete({ studentId, date })

    if (!result) {
      return NextResponse.json({ success: false, error: "Attendance record not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: {} })
  } catch (error) {
    console.error("Error deleting attendance:", error)
    return NextResponse.json({ success: false, error: "Failed to delete attendance" }, { status: 500 })
  }
}
