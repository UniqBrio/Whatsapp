import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { Student, Course, Payment, WhatsAppLog } from "@/lib/db-models";
import { sendTemplateMessage } from "@/lib/whatsapp-service";

// Initialize WhatsApp service
const WHATSAPP_CONFIG = {
  phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || "",
  businessAccountId: process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || "",
  accessToken: process.env.WHATSAPP_ACCESS_TOKEN || "",
};

// Send welcome message to new student
export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const { type, studentId, data } = await request.json();
    
    console.log("[API] Notification request:", { type, studentId, data });

    const student = await Student.findById(studentId);
    if (!student) {
      console.error("[API] Student not found:", studentId);
      return NextResponse.json(
        { success: false, error: "Student not found" },
        { status: 404 }
      );
    }
    
    console.log("[API] Found student:", { name: student.name, whatsapp: student.whatsappNumber });

    let result;
    let messageType = "";

    switch (type) {
      case "welcome":
        result = await sendWelcomeMessage(student);
        messageType = "welcome_message";
        break;

      case "payment_confirmation":
        result = await sendPaymentConfirmation(student, data);
        messageType = "payment_confirmation";
        break;

      case "payment_reminder":
        result = await sendPaymentReminder(student, data);
        messageType = "payment_reminder";
        break;

      case "attendance_notification":
        result = await sendAttendanceNotification(student, data);
        messageType = "attendance_notification";
        break;

      case "custom":
        result = await sendCustomMessage(student, data);
        messageType = "custom_message";
        break;

      default:
        return NextResponse.json(
          { success: false, error: "Invalid notification type" },
          { status: 400 }
        );
    }

    // Log the notification in database
    if (result.success) {
      await WhatsAppLog.create({
        studentId: student._id.toString(),
        messageId: result.messageId,
        direction: "outbound",
        messageType: "text",
        content: messageType,
        status: "sent",
        timestamp: new Date(),
      });
    }

    return NextResponse.json({
      success: result.success,
      messageId: result.messageId,
      message: result.success
        ? "Notification sent successfully"
        : "Failed to send notification",
    });
  } catch (error) {
    console.error("Error sending notification:", error);
    return NextResponse.json(
      { success: false, error: "Failed to send notification" },
      { status: 500 }
    );
  }
}

// Helper functions for different notification types

async function sendWelcomeMessage(student: any) {
  const message = `Welcome ${student.name}! 🎉\n\nThank you for enrolling with WhatsApp Academy. We're excited to have you on board!\n\nYour enrollment has been confirmed. You'll receive updates about your classes, schedules, and important announcements via WhatsApp.\n\nIf you have any questions, feel free to reply to this message.`;

  return await sendTextMessage(student.whatsappNumber, message);
}

async function sendPaymentConfirmation(student: any, data: any) {
  const { amount, paymentId } = data;
  const message = `Hi ${student.name},\n\nYour payment of ₹${amount} has been received successfully! ✅\n\nPayment ID: ${paymentId}\nDate: ${new Date().toLocaleDateString()}\n\nThank you for your payment!`;

  return await sendTextMessage(student.whatsappNumber, message);
}

async function sendPaymentReminder(student: any, data: any) {
  const { amount, dueDate, courseName } = data;
  const message = `Hi ${student.name},\n\nThis is a friendly reminder about your pending payment.\n\n💰 Amount Due: ₹${amount}\n📅 Due Date: ${dueDate}\n📚 Course: ${courseName}\n\nPlease make the payment at your earliest convenience.\n\nThank you!`;

  return await sendTextMessage(student.whatsappNumber, message);
}

async function sendAttendanceNotification(student: any, data: any) {
  const { sessionTitle, date, status, sessionDate, courseName, present } = data;
  
  // Handle both old and new parameter formats
  const finalSessionTitle = sessionTitle || courseName || "Session";
  const finalDate = date || sessionDate || new Date().toLocaleDateString('en-GB');
  const finalStatus = status || (present === true ? "Present" : present === false ? "Absent" : "Pending");
  
  // Template parameters for 'attendancenotification' template
  // {{1}} = Parent Name/Student Name
  // {{2}} = Student Name  
  // {{3}} = Present/Absent
  // {{4}} = Date
  const parameters = [
    student.name,           // {{1}} - Parent Name/Student Name
    student.name,           // {{2}} - Student Name
    finalStatus,            // {{3}} - Present/Absent
    finalDate               // {{4}} - Date
  ];
  
  console.log("[WhatsApp] Sending template 'attendancenotification' with params:", parameters);
  
  return await sendTemplateMessage(
    student.whatsappNumber,
    "attendancenotification",
    parameters
  );
}

async function sendCustomMessage(student: any, data: any) {
  const { message } = data;
  return await sendTextMessage(student.whatsappNumber, message);
}

// Send text message via WhatsApp API
async function sendTextMessage(
  toPhoneNumber: string,
  message: string
): Promise<{ success: boolean; messageId: string }> {
  try {
    const formattedNumber = toPhoneNumber.replace(/\D/g, "");
    
    console.log("[WhatsApp] Sending message to:", formattedNumber);
    console.log("[WhatsApp] Phone Number ID:", WHATSAPP_CONFIG.phoneNumberId);
    console.log("[WhatsApp] Message:", message.substring(0, 50) + "...");
    
    const payload = {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: formattedNumber,
      type: "text",
      text: {
        preview_url: false,
        body: message,
      },
    };

    const response = await fetch(
      `https://graph.facebook.com/v18.0/${WHATSAPP_CONFIG.phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${WHATSAPP_CONFIG.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    if (!response.ok) {
      const error = await response.json();
      console.error("[WhatsApp API Error]", JSON.stringify(error, null, 2));
      return { messageId: "", success: false };
    }

    const data = await response.json();
    console.log("[WhatsApp] Message sent successfully! ID:", data.messages[0].id);
    return { messageId: data.messages[0].id || "", success: true };
  } catch (error) {
    console.error("[WhatsApp Service Error]", error);
    return { messageId: "", success: false };
  }
}
