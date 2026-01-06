import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import { Student } from "@/lib/db-models"

// GET all students or filter by cohortId
export async function GET(request: NextRequest) {
  try {
    await dbConnect()

    const searchParams = request.nextUrl.searchParams
    const cohortId = searchParams.get("cohortId")

    const query = cohortId ? { courseIds: cohortId } : {}
    const students = await Student.find(query).sort({ createdAt: -1 })

    return NextResponse.json({ success: true, data: students })
  } catch (error) {
    console.error("Error fetching students:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch students" }, { status: 500 })
  }
}

// POST - Create a new student
export async function POST(request: NextRequest) {
  try {
    await dbConnect()

    const body = await request.json()
    const { name, email, phone, whatsappNumber, status = "active", courseIds } = body

    if (!name || !email || !phone || !whatsappNumber) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: name, email, phone, whatsappNumber" },
        { status: 400 }
      )
    }

    const student = await Student.create({
      name,
      email,
      phone,
      whatsappNumber,
      status,
      courseIds: courseIds || [],
    })

    return NextResponse.json({ success: true, data: student }, { status: 201 })
  } catch (error) {
    console.error("Error creating student:", error)
    return NextResponse.json({ success: false, error: "Failed to create student" }, { status: 500 })
  }
}
