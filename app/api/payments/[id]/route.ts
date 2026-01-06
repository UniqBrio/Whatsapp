import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import { Payment } from "@/lib/db-models"

// GET a single payment by ID
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    const payment = await Payment.findById(params.id)

    if (!payment) {
      return NextResponse.json({ success: false, error: "Payment not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: payment })
  } catch (error) {
    console.error("Error fetching payment:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch payment" }, { status: 500 })
  }
}

// PUT - Update a payment
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    const body = await request.json()

    const payment = await Payment.findByIdAndUpdate(params.id, body, {
      new: true,
      runValidators: true,
    })

    if (!payment) {
      return NextResponse.json({ success: false, error: "Payment not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: payment })
  } catch (error) {
    console.error("Error updating payment:", error)
    return NextResponse.json({ success: false, error: "Failed to update payment" }, { status: 500 })
  }
}

// DELETE a payment
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await dbConnect()
    const payment = await Payment.findByIdAndDelete(params.id)

    if (!payment) {
      return NextResponse.json({ success: false, error: "Payment not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: {} })
  } catch (error) {
    console.error("Error deleting payment:", error)
    return NextResponse.json({ success: false, error: "Failed to delete payment" }, { status: 500 })
  }
}
