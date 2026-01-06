import mongoose, { Schema, Model, models } from "mongoose"
import type { User, Course, Cohort, Student, Instructor, Attendance, Payment, SessionLog } from "./types"
import type { WhatsAppLog } from "./whatsapp-types"

// User/Business Schema
const UserSchema = new Schema<User>(
  {
    phone: { type: String, required: true, unique: true },
    businessName: { type: String, required: true },
    businessType: {
      type: String,
      enum: ["Academy", "Coaching", "Studio"],
      required: true,
    },
    city: { type: String, required: true },
    contactNumber: { type: String, required: true },
    whatsappNumber: { type: String, required: true },
  },
  { timestamps: true }
)

// Course Schema
const CourseSchema = new Schema<Course>(
  {
    name: { type: String, required: true },
    fee: { type: Number, required: true },
    instructorId: { type: String, required: true, ref: "Instructor" },
  },
  { timestamps: true }
)

// Instructor Schema
const InstructorSchema = new Schema<Instructor>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
  },
  { timestamps: true }
)

// Cohort Schema
const CohortSchema = new Schema<Cohort>(
  {
    name: { type: String, required: true },
    courseId: { type: String, required: true, ref: "Course" },
    instructorId: { type: String, required: true, ref: "Instructor" },
    schedule: { type: String, required: true }, // e.g., "Mon, Wed, Fri"
    scheduleTime: { type: String, required: true }, // e.g., "09:00"
  },
  { timestamps: true }
)

// Student Schema
const StudentSchema = new Schema<Student>(
  {
    name: { type: String, required: true },
    parentMobile: { type: String, required: true },
    cohortId: { type: String, required: true, ref: "Cohort" },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
  },
  { timestamps: true }
)

// Attendance Schema
interface AttendanceDocument extends Attendance {
  _id: string
  createdAt: Date
  updatedAt: Date
}

const AttendanceSchema = new Schema<AttendanceDocument>(
  {
    studentId: { type: String, required: true, ref: "Student" },
    date: { type: String, required: true },
    status: { type: String, enum: ["Present", "Leave"], required: true },
  },
  { timestamps: true }
)

// Create a compound index for unique student-date combination
AttendanceSchema.index({ studentId: 1, date: 1 }, { unique: true })

// Payment Schema
const PaymentSchema = new Schema<Payment>(
  {
    studentId: { type: String, required: true, ref: "Student" },
    courseId: { type: String, required: true, ref: "Course" },
    amount: { type: Number, required: true },
    status: { type: String, enum: ["Pending", "Completed"], default: "Pending" },
    date: { type: String, required: true },
  },
  { timestamps: true }
)

// Session Log Schema
const SessionLogSchema = new Schema<SessionLog>(
  {
    cohortId: { type: String, required: true, ref: "Cohort" },
    date: { type: String, required: true },
    startTime: { type: String, required: true },
    endTime: { type: String },
    instructorId: { type: String, required: true, ref: "Instructor" },
    attendanceMarked: { type: Boolean, default: false },
  },
  { timestamps: true }
)

// WhatsApp Log Schema
const WhatsAppLogSchema = new Schema<WhatsAppLog>(
  {
    parentNumber: { type: String, required: true },
    templateName: { type: String, required: true },
    messageId: { type: String, required: true },
    status: {
      type: String,
      enum: ["sent", "delivered", "read", "failed"],
      default: "sent",
    },
    timestamp: { type: String, required: true },
    studentName: { type: String },
    message: { type: String },
  },
  { timestamps: true }
)

// Export models (with proper handling for Next.js hot reloading)
export const UserModel: Model<User> = models.User || mongoose.model<User>("User", UserSchema)
export const CourseModel: Model<Course> = models.Course || mongoose.model<Course>("Course", CourseSchema)
export const InstructorModel: Model<Instructor> =
  models.Instructor || mongoose.model<Instructor>("Instructor", InstructorSchema)
export const CohortModel: Model<Cohort> = models.Cohort || mongoose.model<Cohort>("Cohort", CohortSchema)
export const StudentModel: Model<Student> = models.Student || mongoose.model<Student>("Student", StudentSchema)
export const AttendanceModel: Model<AttendanceDocument> =
  models.Attendance || mongoose.model<AttendanceDocument>("Attendance", AttendanceSchema)
export const PaymentModel: Model<Payment> = models.Payment || mongoose.model<Payment>("Payment", PaymentSchema)
export const SessionLogModel: Model<SessionLog> =
  models.SessionLog || mongoose.model<SessionLog>("SessionLog", SessionLogSchema)
export const WhatsAppLogModel: Model<WhatsAppLog> =
  models.WhatsAppLog || mongoose.model<WhatsAppLog>("WhatsAppLog", WhatsAppLogSchema)
