import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import { Cohort } from "@/lib/db-models"

// GET all cohorts or filter by courseId
export async function GET(request: NextRequest) {
  try {
    await dbConnect()

    const searchParams = request.nextUrl.searchParams
    const courseId = searchParams.get("courseId")

    const query = courseId ? { courseId } : {}
    const cohorts = await Cohort.find(query).sort({ createdAt: -1 })

    return NextResponse.json({ success: true, data: cohorts })
  } catch (error) {
    console.error("Error fetching cohorts:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch cohorts" }, { status: 500 })
  }
}

// POST - Create a new cohort
export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    const body = await request.json()
    const { name, courseId, instructorId, studentIds, startDate, endDate, status = "upcoming" } = body

    if (!name || !courseId || !instructorId || !startDate || !endDate) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: name, courseId, instructorId, startDate, endDate" },
        { status: 400 }
      )
    }

    const cohort = await Cohort.create({
      name,
      courseId,
      instructorId,
      studentIds: studentIds || [],
      startDate,
      endDate,
      status,
    })

    return NextResponse.json({ success: true, data: cohort }, { status: 201 })
  } catch (error) {
    console.error("Error creating cohort:", error)
    return NextResponse.json({ success: false, error: "Failed to create cohort" }, { status: 500 })
  }
}
