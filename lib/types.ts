export interface User {
  id: string
  phone: string
  businessName: string
  businessType: "Academy" | "Coaching" | "Studio"
  city: string
  contactNumber: string
  whatsappNumber: string
}

export interface Course {
  id: string
  name: string
  fee: number
  instructorId: string
}

export interface Cohort {
  id: string
  name: string
  courseId: string
  instructorId: string
  schedule: string
  scheduleTime: string // Format: "HH:MM" (24-hour)
}

export interface Student {
  id: string
  name: string
  parentMobile: string
  cohortId: string
  status: "Active" | "Inactive"
}

export interface Instructor {
  id: string
  name: string
  email: string
}

export interface Attendance {
  studentId: string
  date: string
  status: "Present" | "Leave"
}

export interface Payment {
  id: string
  studentId: string
  courseId: string
  amount: number
  status: "Pending" | "Completed"
  date: string
}

export interface SessionLog {
  id: string
  cohortId: string
  date: string
  startTime: string
  endTime?: string
  instructorId: string
  attendanceMarked: boolean
}
