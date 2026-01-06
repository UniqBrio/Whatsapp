import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { Student } from "@/lib/db-models";

// GET - Preview welcome message
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();
    const student = await Student.findById(params.id);

    if (!student) {
      return NextResponse.json(
        { success: false, error: "Student not found" },
        { status: 404 }
      );
    }

    const message = `Welcome ${student.name}! 🎉\n\nThank you for enrolling with WhatsApp Academy. We're excited to have you on board!\n\nYour enrollment has been confirmed. You'll receive updates about your classes, schedules, and important announcements via WhatsApp.\n\nIf you have any questions, feel free to reply to this message.`;

    return NextResponse.json({
      success: true,
      preview: {
        studentName: student.name,
        whatsappNumber: student.whatsappNumber,
        message,
      },
    });
  } catch (error) {
    console.error("Error getting welcome message preview:", error);
    return NextResponse.json(
      { success: false, error: "Failed to get preview" },
      { status: 500 }
    );
  }
}

// POST - Send welcome message
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await dbConnect();
    const student = await Student.findById(params.id);

    if (!student) {
      return NextResponse.json(
        { success: false, error: "Student not found" },
        { status: 404 }
      );
    }

    const response = await fetch("http://localhost:3000/api/notifications/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "welcome",
        studentId: student._id.toString(),
        data: {},
      }),
    });

    const result = await response.json();

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error sending welcome message:", error);
    return NextResponse.json(
      { success: false, error: "Failed to send notification" },
      { status: 500 }
    );
  }
}
