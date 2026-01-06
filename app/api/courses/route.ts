import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import { Course } from "@/lib/db-models"

// GET all courses
export async function GET() {
  try {
    await dbConnect()
    const courses = await Course.find({}).sort({ createdAt: -1 })
    return NextResponse.json({ success: true, data: courses })
  } catch (error) {
    console.error("Error fetching courses:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch courses" }, { status: 500 })
  }
}

// POST - Create a new course
export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    const body = await request.json()
    const { name, description, duration, price, maxStudents, status = "active", instructorIds } = body

    if (!name || !duration || !price) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: name, duration, price" },
        { status: 400 }
      )
    }

    const course = await Course.create({ 
      name, 
      description, 
      duration, 
      price, 
      maxStudents, 
      status,
      instructorIds: instructorIds || []
    })
    return NextResponse.json({ success: true, data: course }, { status: 201 })
  } catch (error) {
    console.error("Error creating course:", error)
    return NextResponse.json({ success: false, error: "Failed to create course" }, { status: 500 })
  }
}
