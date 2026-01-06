"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { mockCohorts, mockStudents } from "@/lib/mock-data"
import { useToast } from "@/hooks/use-toast"
import { CheckCircle2, XCircle } from "lucide-react"

export function AttendancePage() {
  const [selectedCohort, setSelectedCohort] = useState("1")
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0])
  const [attendance, setAttendance] = useState<Record<string, "Present" | "Leave">>({})
  const [showForm, setShowForm] = useState(false)
  const { toast } = useToast()

  const cohortStudents = mockStudents.filter((s) => s.cohortId === selectedCohort)

  const initializeAttendance = () => {
    const initial: Record<string, "Present" | "Leave"> = {}
    cohortStudents.forEach((s) => {
      initial[s.id] = "Present"
    })
    setAttendance(initial)
    setShowForm(true)
  }

  const toggleAttendance = (studentId: string) => {
    setAttendance((prev) => ({
      ...prev,
      [studentId]: prev[studentId] === "Present" ? "Leave" : "Present",
    }))
  }

  const handleConfirmAttendance = async () => {
    const presentStudents = cohortStudents.filter((s) => attendance[s.id] === "Present")
    const cohortName = mockCohorts.find((c) => c.id === selectedCohort)?.name || "Unknown"

    let successCount = 0
    let failCount = 0
    
    for (const student of presentStudents) {
      try {
        // Call the backend API route with the student's actual ID
        const response = await fetch("/api/notifications/send", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            type: "attendance_notification",
            studentId: student.id, // Use the student's ID from mock data
            data: {
              sessionDate: selectedDate,
              courseName: cohortName,
              present: true,
            },
          }),
        })

        const result = await response.json()
        if (result.success) {
          successCount++
        } else {
          failCount++
          console.error(`Failed to send to ${student.name}:`, result.message || result.error)
        }
      } catch (error) {
        failCount++
        console.error(`Failed to send notification to ${student.name}:`, error)
      }
    }

    toast({
      title: successCount > 0 ? "Success" : "Notification Error",
      description: successCount > 0 
        ? `Attendance marked. WhatsApp notifications sent to ${successCount} student(s).`
        : `Failed to send notifications. Please check console for details.`,
      variant: successCount > 0 ? "default" : "destructive",
    })
    setShowForm(false)
    setAttendance({})
  }

  if (!showForm) {
    return (
      <div>
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-foreground">Attendance</h1>
          <p className="text-muted-foreground mt-2">Mark and track student attendance sessions</p>
        </div>
        <Card className="p-8 border-0 shadow-md max-w-2xl">
          <div className="space-y-8">
            <div>
              <label className="block text-sm font-semibold mb-3 text-foreground">Select Cohort</label>
              <select
                value={selectedCohort}
                onChange={(e) => setSelectedCohort(e.target.value)}
                className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                {mockCohorts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-3 text-foreground">Select Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <Button
              onClick={initializeAttendance}
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 py-3 text-base font-semibold"
            >
              Load Students
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  const presentCount = Object.values(attendance).filter((s) => s === "Present").length
  const leaveCount = Object.values(attendance).filter((s) => s === "Leave").length

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground">Mark Attendance</h1>
        <p className="text-muted-foreground mt-2">
          {mockCohorts.find((c) => c.id === selectedCohort)?.name} • {selectedDate}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-8">
        <Card className="p-4 border-0 shadow-md">
          <p className="text-muted-foreground text-sm">Total Students</p>
          <p className="text-2xl font-bold text-foreground mt-1">{cohortStudents.length}</p>
        </Card>
        <Card className="p-4 border-0 shadow-md bg-green-50 dark:bg-green-950/20">
          <p className="text-muted-foreground text-sm">Present</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{presentCount}</p>
        </Card>
        <Card className="p-4 border-0 shadow-md bg-red-50 dark:bg-red-950/20">
          <p className="text-muted-foreground text-sm">Leave</p>
          <p className="text-2xl font-bold text-red-600 mt-1">{leaveCount}</p>
        </Card>
      </div>

      <Card className="p-8 border-0 shadow-md">
        <div className="space-y-3">
          {cohortStudents.map((student) => (
            <div
              key={student.id}
              className={`p-5 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                attendance[student.id] === "Leave"
                  ? "border-red-500/50 bg-red-50 dark:bg-red-950/20"
                  : "border-green-500/50 bg-green-50 dark:bg-green-950/20 hover:border-primary"
              }`}
              onClick={() => toggleAttendance(student.id)}
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-semibold text-foreground">{student.name}</p>
                  <p className="text-muted-foreground text-sm">{student.parentMobile}</p>
                </div>
                {attendance[student.id] === "Leave" ? (
                  <div className="flex items-center gap-2">
                    <XCircle className="w-6 h-6 text-red-600" />
                    <span className="font-semibold text-red-600">Leave</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-6 h-6 text-green-600" />
                    <span className="font-semibold text-green-600">Present</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-4 mt-10">
          <Button
            onClick={handleConfirmAttendance}
            className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90 py-3 text-base font-semibold"
          >
            Confirm Attendance
          </Button>
          <Button
            variant="outline"
            className="flex-1 py-3 text-base font-semibold bg-transparent"
            onClick={() => {
              setShowForm(false)
              setAttendance({})
            }}
          >
            Cancel
          </Button>
        </div>
      </Card>
    </div>
  )
}
