import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { Payment, Student, Course, WhatsAppLog } from "@/lib/db-models";

// GET payment notification preview
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();
    const payment = await Payment.findById(params.id);

    if (!payment) {
      return NextResponse.json(
        { success: false, error: "Payment not found" },
        { status: 404 }
      );
    }

    const student = await Student.findById(payment.studentId);
    const course = await Course.findById(payment.courseId);

    if (!student) {
      return NextResponse.json(
        { success: false, error: "Student not found" },
        { status: 404 }
      );
    }

    let message = "";
    if (payment.status === "completed") {
      message = `Hi ${student.name},\n\nYour payment of ₹${payment.amount} has been received successfully! ✅\n\nPayment ID: ${payment._id}\nCourse: ${course?.name || "N/A"}\nDate: ${new Date(payment.paidAt || Date.now()).toLocaleDateString()}\n\nThank you for your payment!`;
    } else {
      message = `Hi ${student.name},\n\nThis is a friendly reminder about your pending payment.\n\n💰 Amount Due: ₹${payment.amount}\n📅 Due Date: ${payment.dueDate ? new Date(payment.dueDate).toLocaleDateString() : "N/A"}\n📚 Course: ${course?.name || "N/A"}\n\nPlease make the payment at your earliest convenience.\n\nThank you!`;
    }

    return NextResponse.json({
      success: true,
      preview: {
        studentName: student.name,
        whatsappNumber: student.whatsappNumber,
        message,
      },
    });
  } catch (error) {
    console.error("Error getting payment notification preview:", error);
    return NextResponse.json(
      { success: false, error: "Failed to get preview" },
      { status: 500 }
    );
  }
}

// POST - Send payment notification
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();
    const payment = await Payment.findById(params.id);

    if (!payment) {
      return NextResponse.json(
        { success: false, error: "Payment not found" },
        { status: 404 }
      );
    }

    const student = await Student.findById(payment.studentId);
    const course = await Course.findById(payment.courseId);

    if (!student) {
      return NextResponse.json(
        { success: false, error: "Student not found" },
        { status: 404 }
      );
    }

    const notificationType =
      payment.status === "completed" ? "payment_confirmation" : "payment_reminder";

    const response = await fetch("http://localhost:3000/api/notifications/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: notificationType,
        studentId: student._id.toString(),
        data: {
          amount: payment.amount,
          paymentId: payment._id.toString(),
          dueDate: payment.dueDate
            ? new Date(payment.dueDate).toLocaleDateString()
            : "",
          courseName: course?.name || "N/A",
        },
      }),
    });

    const result = await response.json();

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error sending payment notification:", error);
    return NextResponse.json(
      { success: false, error: "Failed to send notification" },
      { status: 500 }
    );
  }
}
