import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import { Instructor } from "@/lib/db-models"

// GET a single instructor by ID
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    const instructor = await Instructor.findById(params.id)

    if (!instructor) {
      return NextResponse.json({ success: false, error: "Instructor not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: instructor })
  } catch (error) {
    console.error("Error fetching instructor:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch instructor" }, { status: 500 })
  }
}

// PUT - Update an instructor
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    const body = await request.json()

    const instructor = await Instructor.findByIdAndUpdate(params.id, body, {
      new: true,
      runValidators: true,
    })

    if (!instructor) {
      return NextResponse.json({ success: false, error: "Instructor not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: instructor })
  } catch (error) {
    console.error("Error updating instructor:", error)
    return NextResponse.json({ success: false, error: "Failed to update instructor" }, { status: 500 })
  }
}

// DELETE an instructor
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    const instructor = await Instructor.findByIdAndDelete(params.id)

    if (!instructor) {
      return NextResponse.json({ success: false, error: "Instructor not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: {} })
  } catch (error) {
    console.error("Error deleting instructor:", error)
    return NextResponse.json({ success: false, error: "Failed to delete instructor" }, { status: 500 })
  }
}
