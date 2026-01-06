import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import { Instructor } from "@/lib/db-models"

// GET all instructors
export async function GET() {
  try {
    await dbConnect()
    const instructors = await Instructor.find({}).sort({ createdAt: -1 })
    return NextResponse.json({ success: true, data: instructors })
  } catch (error) {
    console.error("Error fetching instructors:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch instructors" }, { status: 500 })
  }
}

// POST - Create a new instructor
export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    const body = await request.json()
    const { name, email, phone, whatsappNumber, expertise, bio, status = "active" } = body

    if (!name || !email || !phone || !whatsappNumber) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: name, email, phone, whatsappNumber" },
        { status: 400 }
      )
    }

    const instructor = await Instructor.create({ 
      name, 
      email, 
      phone, 
      whatsappNumber, 
      expertise: expertise || [], 
      bio, 
      status 
    })
    return NextResponse.json({ success: true, data: instructor }, { status: 201 })
  } catch (error: any) {
    console.error("Error creating instructor:", error)
    if (error.code === 11000) {
      return NextResponse.json({ success: false, error: "Email already exists" }, { status: 400 })
    }
    return NextResponse.json({ success: false, error: "Failed to create instructor" }, { status: 500 })
  }
}
