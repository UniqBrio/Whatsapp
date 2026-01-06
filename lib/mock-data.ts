import type { Course, Cohort, Student, Instructor, Payment } from "./types"

export const mockCourses: Course[] = [
  { id: "1", name: "JavaScript Basics", fee: 5000, instructorId: "1" },
  { id: "2", name: "React Advanced", fee: 8000, instructorId: "2" },
  { id: "3", name: "Web Design", fee: 4500, instructorId: "3" },
]

export const mockCohorts: Cohort[] = [
  { id: "1", name: "Batch A", courseId: "1", instructorId: "1", schedule: "Mon, Wed, Fri", scheduleTime: "09:00" },
  { id: "2", name: "Batch B", courseId: "2", instructorId: "2", schedule: "Tue, Thu", scheduleTime: "14:00" },
  { id: "3", name: "Batch C", courseId: "3", instructorId: "3", schedule: "Sat, Sun", scheduleTime: "10:30" },
]

export const mockStudents: Student[] = [
  { id: "695bdcbb9d757a4245d55f0b", name: "John Doe", parentMobile: "+919148191234", cohortId: "1", status: "Active" },
]

export const mockInstructors: Instructor[] = [
  { id: "1", name: "John Doe", email: "john@academy.com" },
  { id: "2", name: "Sarah Johnson", email: "sarah@academy.com" },
  { id: "3", name: "Mike Wilson", email: "mike@academy.com" },
]

export const mockPayments: Payment[] = [
  { id: "1", studentId: "1", courseId: "1", amount: 5000, status: "Completed", date: "2025-01-01" },
  { id: "2", studentId: "2", courseId: "1", amount: 5000, status: "Pending", date: "2025-01-05" },
  { id: "3", studentId: "3", courseId: "2", amount: 8000, status: "Completed", date: "2024-12-28" },
]
