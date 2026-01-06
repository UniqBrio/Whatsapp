import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import { Cohort } from "@/lib/db-models"

// GET a single cohort by ID
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    const cohort = await Cohort.findById(params.id)

    if (!cohort) {
      return NextResponse.json({ success: false, error: "Cohort not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: cohort })
  } catch (error) {
    console.error("Error fetching cohort:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch cohort" }, { status: 500 })
  }
}

// PUT - Update a cohort
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    const body = await request.json()

    const cohort = await Cohort.findByIdAndUpdate(params.id, body, {
      new: true,
      runValidators: true,
    })

    if (!cohort) {
      return NextResponse.json({ success: false, error: "Cohort not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: cohort })
  } catch (error) {
    console.error("Error updating cohort:", error)
    return NextResponse.json({ success: false, error: "Failed to update cohort" }, { status: 500 })
  }
}

// DELETE a cohort
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    const cohort = await Cohort.findByIdAndDelete(params.id)

    if (!cohort) {
      return NextResponse.json({ success: false, error: "Cohort not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: {} })
  } catch (error) {
    console.error("Error deleting cohort:", error)
    return NextResponse.json({ success: false, error: "Failed to delete cohort" }, { status: 500 })
  }
}
