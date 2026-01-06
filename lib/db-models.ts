import mongoose, { Schema, Model, models, Document } from "mongoose";

// Student Schema
export interface IStudent extends Document {
  name: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  enrollmentDate?: Date;
  status: "active" | "inactive" | "pending";
  courseIds?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const StudentSchema = new Schema<IStudent>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    whatsappNumber: { type: String, required: true },
    enrollmentDate: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ["active", "inactive", "pending"],
      default: "active",
    },
    courseIds: [{ type: String, ref: "Course" }],
  },
  { timestamps: true }
);

// Course Schema
export interface ICourse extends Document {
  name: string;
  description?: string;
  duration: number; // in weeks
  price: number;
  maxStudents?: number;
  status: "active" | "inactive" | "archived";
  instructorIds?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const CourseSchema = new Schema<ICourse>(
  {
    name: { type: String, required: true },
    description: { type: String },
    duration: { type: Number, required: true },
    price: { type: Number, required: true },
    maxStudents: { type: Number },
    status: {
      type: String,
      enum: ["active", "inactive", "archived"],
      default: "active",
    },
    instructorIds: [{ type: String, ref: "Instructor" }],
  },
  { timestamps: true }
);

// Instructor Schema
export interface IInstructor extends Document {
  name: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  expertise?: string[];
  bio?: string;
  status: "active" | "inactive";
  createdAt: Date;
  updatedAt: Date;
}

const InstructorSchema = new Schema<IInstructor>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    whatsappNumber: { type: String, required: true },
    expertise: [{ type: String }],
    bio: { type: String },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  { timestamps: true }
);

// Cohort Schema
export interface ICohort extends Document {
  name: string;
  courseId: string;
  instructorId: string;
  studentIds?: string[];
  startDate: Date;
  endDate: Date;
  status: "upcoming" | "active" | "completed" | "cancelled";
  createdAt: Date;
  updatedAt: Date;
}

const CohortSchema = new Schema<ICohort>(
  {
    name: { type: String, required: true },
    courseId: { type: String, required: true, ref: "Course" },
    instructorId: { type: String, required: true, ref: "Instructor" },
    studentIds: [{ type: String, ref: "Student" }],
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ["upcoming", "active", "completed", "cancelled"],
      default: "upcoming",
    },
  },
  { timestamps: true }
);

// Session Schema
export interface ISession extends Document {
  cohortId: string;
  title: string;
  date: Date;
  duration: number; // in minutes
  status: "scheduled" | "in-progress" | "completed" | "cancelled";
  createdAt: Date;
  updatedAt: Date;
}

const SessionSchema = new Schema<ISession>(
  {
    cohortId: { type: String, required: true, ref: "Cohort" },
    title: { type: String, required: true },
    date: { type: Date, required: true },
    duration: { type: Number, required: true },
    status: {
      type: String,
      enum: ["scheduled", "in-progress", "completed", "cancelled"],
      default: "scheduled",
    },
  },
  { timestamps: true }
);

// Attendance Schema
export interface IAttendance extends Document {
  studentId: string;
  sessionId?: string;
  date: string;
  status: "present" | "absent" | "late" | "excused";
  markedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AttendanceSchema = new Schema<IAttendance>(
  {
    studentId: { type: String, required: true, ref: "Student" },
    sessionId: { type: String, ref: "Session" },
    date: { type: String, required: true },
    status: {
      type: String,
      enum: ["present", "absent", "late", "excused"],
      required: true,
    },
    markedAt: { type: Date },
  },
  { timestamps: true }
);

AttendanceSchema.index({ studentId: 1, date: 1 }, { unique: true });

// Payment Schema
export interface IPayment extends Document {
  studentId: string;
  courseId: string;
  amount: number;
  status: "pending" | "completed" | "failed" | "refunded";
  method?: "credit_card" | "debit_card" | "bank_transfer" | "cash" | "other";
  transactionId?: string;
  dueDate?: Date;
  paidAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    studentId: { type: String, required: true, ref: "Student" },
    courseId: { type: String, required: true, ref: "Course" },
    amount: { type: Number, required: true },
    status: {
      type: String,
      enum: ["pending", "completed", "failed", "refunded"],
      default: "pending",
    },
    method: {
      type: String,
      enum: ["credit_card", "debit_card", "bank_transfer", "cash", "other"],
    },
    transactionId: { type: String },
    dueDate: { type: Date },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

// WhatsApp Log Schema
export interface IWhatsAppLog extends Document {
  studentId?: string;
  messageId: string;
  direction: "inbound" | "outbound";
  messageType: "text" | "image" | "video" | "document" | "audio";
  content: string;
  status: "sent" | "delivered" | "read" | "failed";
  timestamp?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const WhatsAppLogSchema = new Schema<IWhatsAppLog>(
  {
    studentId: { type: String, ref: "Student" },
    messageId: { type: String, required: true, unique: true },
    direction: {
      type: String,
      enum: ["inbound", "outbound"],
      required: true,
    },
    messageType: {
      type: String,
      enum: ["text", "image", "video", "document", "audio"],
      required: true,
    },
    content: { type: String, required: true },
    status: {
      type: String,
      enum: ["sent", "delivered", "read", "failed"],
      default: "sent",
    },
    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Export models (with proper handling for Next.js hot reloading)
export const Student: Model<IStudent> =
  models.Student || mongoose.model<IStudent>("Student", StudentSchema);
export const Course: Model<ICourse> =
  models.Course || mongoose.model<ICourse>("Course", CourseSchema);
export const Instructor: Model<IInstructor> =
  models.Instructor || mongoose.model<IInstructor>("Instructor", InstructorSchema);
export const Cohort: Model<ICohort> =
  models.Cohort || mongoose.model<ICohort>("Cohort", CohortSchema);
export const Session: Model<ISession> =
  models.Session || mongoose.model<ISession>("Session", SessionSchema);
export const Attendance: Model<IAttendance> =
  models.Attendance || mongoose.model<IAttendance>("Attendance", AttendanceSchema);
export const Payment: Model<IPayment> =
  models.Payment || mongoose.model<IPayment>("Payment", PaymentSchema);
export const WhatsAppLog: Model<IWhatsAppLog> =
  models.WhatsAppLog || mongoose.model<IWhatsAppLog>("WhatsAppLog", WhatsAppLogSchema);
