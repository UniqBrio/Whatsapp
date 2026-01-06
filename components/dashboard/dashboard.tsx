"use client"

import { useState } from "react"
import { Sidebar } from "./sidebar"
import { DashboardHome } from "./dashboard-home"
import { SchedulePage } from "../schedule/schedule-page"
import { CoursesPage } from "../courses/courses-page"
import { CohortsPage } from "../cohorts/cohorts-page"
import { StudentsPage } from "../students/students-page"
import { InstructorsPage } from "../instructors/instructors-page"
import { AttendancePage } from "../attendance/attendance-page"
import { PaymentsPage } from "../payments/payments-page"
import { WhatsAppBotPage } from "../whatsapp-bot/whatsapp-bot-page"
import { WhatsAppLogsPage } from "../whatsapp-logs/whatsapp-logs-page"

interface DashboardProps {
  user: any
}

export function Dashboard({ user }: DashboardProps) {
  const [currentPage, setCurrentPage] = useState("dashboard")

  return (
    <div className="flex h-screen bg-background">
      <Sidebar currentPage={currentPage} onPageChange={setCurrentPage} />
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          {currentPage === "dashboard" && <DashboardHome />}
          {currentPage === "schedule" && <SchedulePage />}
          {currentPage === "courses" && <CoursesPage />}
          {currentPage === "cohorts" && <CohortsPage />}
          {currentPage === "students" && <StudentsPage />}
          {currentPage === "instructors" && <InstructorsPage />}
          {currentPage === "attendance" && <AttendancePage />}
          {currentPage === "payments" && <PaymentsPage />}
          {currentPage === "whatsapp" && <WhatsAppBotPage />}
          {currentPage === "whatsapp-logs" && <WhatsAppLogsPage />}
        </div>
      </main>
    </div>
  )
}
