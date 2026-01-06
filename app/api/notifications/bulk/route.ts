import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { Student, Payment, Cohort, Session } from "@/lib/db-models";

// Bulk send notifications to multiple students
export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const { type, studentIds, data } = await request.json();

    if (!studentIds || !Array.isArray(studentIds) || studentIds.length === 0) {
      return NextResponse.json(
        { success: false, error: "Student IDs are required" },
        { status: 400 }
      );
    }

    const students = await Student.find({ _id: { $in: studentIds } });
    
    if (students.length === 0) {
      return NextResponse.json(
        { success: false, error: "No students found" },
        { status: 404 }
      );
    }

    const results = [];
    for (const student of students) {
      try {
        const response = await fetch("http://localhost:3000/api/notifications/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type,
            studentId: student._id.toString(),
            data,
          }),
        });

        const result = await response.json();
        results.push({
          studentId: student._id,
          studentName: student.name,
          success: result.success,
          messageId: result.messageId,
        });
      } catch (error) {
        results.push({
          studentId: student._id,
          studentName: student.name,
          success: false,
          error: "Failed to send",
        });
      }
    }

    const successCount = results.filter((r) => r.success).length;

    return NextResponse.json({
      success: true,
      total: students.length,
      sent: successCount,
      failed: students.length - successCount,
      results,
    });
  } catch (error) {
    console.error("Error sending bulk notifications:", error);
    return NextResponse.json(
      { success: false, error: "Failed to send bulk notifications" },
      { status: 500 }
    );
  }
}
