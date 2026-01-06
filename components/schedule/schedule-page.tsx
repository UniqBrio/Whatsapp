"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { mockCohorts, mockInstructors, mockStudents, mockCourses } from "@/lib/mock-data"
import { useToast } from "@/hooks/use-toast"
import { Clock, PlayCircle, CheckCircle2, AlertCircle } from "lucide-react"

interface ScheduleSession {
  cohortId: string
  cohortName: string
  courseName: string
  instructorId: string
  instructorName: string
  scheduleTime: string
  schedule: string
  studentCount: number
  isActive: boolean
  attendanceMarked: boolean
}

export function SchedulePage() {
  const [sessions, setSessions] = useState<ScheduleSession[]>([])
  const [sessionStarted, setSessionStarted] = useState<Record<string, boolean>>({})
  const [attendanceMarked, setAttendanceMarked] = useState<Record<string, boolean>>({})
  const { toast } = useToast()

  useEffect(() => {
    const updateSessions = () => {
      const now = new Date()
      const currentHour = String(now.getHours()).padStart(2, "0")
      const currentMinute = String(now.getMinutes()).padStart(2, "0")
      const currentTime = `${currentHour}:${currentMinute}`

      const dayName = now.toLocaleDateString("en-US", { weekday: "short" })

      const updatedSessions = mockCohorts
        .map((cohort) => {
          const course = mockCourses.find((c) => c.id === cohort.courseId)
          const instructor = mockInstructors.find((i) => i.id === cohort.instructorId)
          const students = mockStudents.filter((s) => s.cohortId === cohort.id)

          // Check if today is a scheduled day
          const isScheduledDay = cohort.schedule.includes(dayName)

          return {
            cohortId: cohort.id,
            cohortName: cohort.name,
            courseName: course?.name || "Unknown Course",
            instructorId: cohort.instructorId,
            instructorName: instructor?.name || "Unknown Instructor",
            scheduleTime: cohort.scheduleTime,
            schedule: cohort.schedule,
            studentCount: students.length,
            isActive: isScheduledDay && currentTime === cohort.scheduleTime,
            attendanceMarked: attendanceMarked[cohort.id] || false,
          }
        })
        .sort((a, b) => a.scheduleTime.localeCompare(b.scheduleTime))

      setSessions(updatedSessions)
    }

    updateSessions()
    const interval = setInterval(updateSessions, 60000) // Update every minute

    return () => clearInterval(interval)
  }, [attendanceMarked])

  const handleStartSession = async (cohort: ScheduleSession) => {
    setSessionStarted((prev) => ({ ...prev, [cohort.cohortId]: true }))

    // Send notifications to all active students
    const cohortStudents = mockStudents.filter((s) => s.cohortId === cohort.cohortId && s.status === "Active")

    let successCount = 0
    for (const student of cohortStudents) {
      try {
        // Call the backend API route instead of direct WhatsApp service
        const response = await fetch("/api/notifications/send", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            type: "attendance_notification",
            studentId: student.id,
            data: {
              sessionDate: new Date().toISOString().split("T")[0],
              courseName: cohort.cohortName,
              present: true,
            },
          }),
        })

        const result = await response.json()
        if (result.success) {
          successCount++
        }
      } catch (error) {
        console.error(`Failed to send notification to ${student.name}:`, error)
      }
    }

    // Mark attendance as confirmed
    setAttendanceMarked((prev) => ({ ...prev, [cohort.cohortId]: true }))

    toast({
      title: "Session Started",
      description: `Session started for ${cohort.cohortName}. Notifications sent to ${successCount}/${cohortStudents.length} parents.`,
    })

    // Reset after 5 seconds
    setTimeout(() => {
      setSessionStarted((prev) => ({ ...prev, [cohort.cohortId]: false }))
    }, 5000)
  }

  const upcomingSessions = sessions.slice(0, 5)
  const activeSessions = sessions.filter((s) => s.isActive)

  return (
    <div>
      <div className="mb-12">
        <h1 className="text-4xl font-bold text-foreground">Class Schedule</h1>
        <p className="text-muted-foreground mt-2">View scheduled cohorts and start sessions automatically</p>
      </div>

      {activeSessions.length > 0 && (
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
            <AlertCircle className="w-6 h-6 text-orange-500" />
            Active Now
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activeSessions.map((session) => (
              <Card
                key={session.cohortId}
                className="p-6 border-2 border-orange-500/50 bg-orange-50 dark:bg-orange-950/20 shadow-lg"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-foreground">{session.cohortName}</h3>
                    <p className="text-muted-foreground text-sm">{session.courseName}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-orange-600">{session.scheduleTime}</p>
                    <p className="text-xs text-muted-foreground">Class Time</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-background/50 rounded-lg p-3">
                    <p className="text-muted-foreground text-xs">Instructor</p>
                    <p className="font-semibold text-sm text-foreground">{session.instructorName}</p>
                  </div>
                  <div className="bg-background/50 rounded-lg p-3">
                    <p className="text-muted-foreground text-xs">Students</p>
                    <p className="font-semibold text-sm text-foreground">{session.studentCount}</p>
                  </div>
                </div>

                {session.attendanceMarked ? (
                  <Button disabled className="w-full bg-green-600 text-white flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    Attendance Confirmed
                  </Button>
                ) : (
                  <Button
                    onClick={() => handleStartSession(session)}
                    disabled={sessionStarted[session.cohortId]}
                    className="w-full bg-orange-600 hover:bg-orange-700 text-white flex items-center justify-center gap-2 font-semibold py-3"
                  >
                    <PlayCircle className="w-5 h-5" />
                    {sessionStarted[session.cohortId] ? "Starting..." : "Start Session"}
                  </Button>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
          <Clock className="w-6 h-6 text-primary" />
          Upcoming Sessions
        </h2>
        <div className="space-y-4">
          {upcomingSessions.map((session) => (
            <Card
              key={session.cohortId}
              className="p-6 border-0 shadow-md hover:shadow-lg transition-shadow duration-200"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-start gap-4">
                    <div className="bg-primary/10 rounded-lg p-4">
                      <Clock className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-foreground">{session.cohortName}</h3>
                      <p className="text-muted-foreground text-sm">{session.courseName}</p>
                      <div className="flex gap-4 mt-2">
                        <span className="text-sm text-muted-foreground">📅 {session.schedule}</span>
                        <span className="text-sm text-muted-foreground">👨‍🏫 {session.instructorName}</span>
                        <span className="text-sm text-muted-foreground">👥 {session.studentCount} students</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-primary">{session.scheduleTime}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {session.attendanceMarked ? "✓ Done" : "Pending"}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {sessions.length === 0 && (
        <Card className="p-12 border-0 shadow-md text-center">
          <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <p className="text-muted-foreground text-lg">No scheduled sessions for today</p>
        </Card>
      )}
    </div>
  )
}
