import { NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongodb"
import { Payment } from "@/lib/db-models"

// GET all payments or filter by studentId, status, or date range
export async function GET(request: NextRequest) {
  try {
    await dbConnect()

    const searchParams = request.nextUrl.searchParams
    const studentId = searchParams.get("studentId")
    const status = searchParams.get("status")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    let query: any = {}

    if (studentId) {
      query.studentId = studentId
    }

    if (status) {
      query.status = status
    }

    if (startDate && endDate) {
      query.date = { $gte: startDate, $lte: endDate }
    }

    const payments = await Payment.find(query).sort({ date: -1, createdAt: -1 })

    return NextResponse.json({ success: true, data: payments })
  } catch (error) {
    console.error("Error fetching payments:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch payments" }, { status: 500 })
  }
}

// POST - Create a new payment
export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    const body = await request.json()
    const { studentId, courseId, amount, status = "pending", method, transactionId, dueDate, paidAt } = body

    if (!studentId || !courseId || !amount) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: studentId, courseId, amount" },
        { status: 400 }
      )
    }

    const payment = await Payment.create({
      studentId,
      courseId,
      amount,
      status,
      method,
      transactionId,
      dueDate,
      paidAt,
    })

    return NextResponse.json({ success: true, data: payment }, { status: 201 })
  } catch (error) {
    console.error("Error creating payment:", error)
    return NextResponse.json({ success: false, error: "Failed to create payment" }, { status: 500 })
  }
}
