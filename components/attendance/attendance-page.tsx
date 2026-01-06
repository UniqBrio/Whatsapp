"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { mockCohorts } from "@/lib/mock-data"
import { useToast } from "@/hooks/use-toast"
import { CheckCircle2, XCircle } from "lucide-react"
import { toast as sonnerToast } from "sonner"

interface Student {
  _id: string
  name: string
  email: string
  phone: string
  whatsappNumber: string
  status: string
  courseIds: string[]
}

export function AttendancePage() {
  const [students, setStudents] = useState<Student[]>([])
  const [selectedCohort, setSelectedCohort] = useState("")
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0])
  const [attendance, setAttendance] = useState<Record<string, "present" | "absent" | "late">>({})
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()

  // Fetch all students
  useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = async () => {
    try {
      const response = await fetch("/api/students")
      const data = await response.json()
      if (data.success) {
        setStudents(data.data)
      }
    } catch (error) {
      console.error("Error fetching students:", error)
      sonnerToast.error("Failed to fetch students")
    }
  }

  const cohortStudents = selectedCohort 
    ? students.filter((s) => s.courseIds?.includes(selectedCohort))
    : students

  const initializeAttendance = () => {
    if (cohortStudents.length === 0) {
      sonnerToast.error("No students found for this cohort")
      return
    }
    const initial: Record<string, "present" | "absent" | "late"> = {}
    cohortStudents.forEach((s) => {
      initial[s._id] = "present"
    })
    setAttendance(initial)
    setShowForm(true)
  }

  const toggleAttendance = (studentId: string) => {
    setAttendance((prev) => {
      const current = prev[studentId]
      let next: "present" | "absent" | "late"
      if (current === "present") next = "absent"
      else if (current === "absent") next = "late"
      else next = "present"
      return { ...prev, [studentId]: next }
    })
  }

  const handleConfirmAttendance = async () => {
    try {
      setLoading(true)
      
      // Save attendance to database
      const attendanceRecords = cohortStudents.map((student) => ({
        studentId: student._id,
        date: selectedDate,
        status: attendance[student._id],
      }))

      const response = await fetch("/api/attendance", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(attendanceRecords),
      })

      const result = await response.json()
      
      if (result.success) {
        sonnerToast.success("Attendance marked successfully")
        
        // Send WhatsApp notifications to present students
        const presentStudents = cohortStudents.filter((s) => attendance[s._id] === "present")
        const cohortName = mockCohorts.find((c) => c.id === selectedCohort)?.name || "Class"

        let notificationCount = 0
        for (const student of presentStudents) {
          try {
            await fetch("/api/notifications/send", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                type: "attendance_notification",
                studentId: student._id,
                data: {
                  sessionDate: selectedDate,
                  courseName: cohortName,
                  present: true,
                },
              }),
            })
            notificationCount++
          } catch (error) {
            console.error(`Failed to send notification to ${student.name}:`, error)
          }
        }

        if (notificationCount > 0) {
          sonnerToast.success(`WhatsApp notifications sent to ${notificationCount} student(s)`)
        }
        
        setShowForm(false)
        setAttendance({})
      } else {
        sonnerToast.error(result.error || "Failed to mark attendance")
      }
    } catch (error) {
      console.error("Error marking attendance:", error)
      sonnerToast.error("Failed to mark attendance")
    } finally {
      setLoading(false)
    }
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
                <option value="">All Students</option>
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
              disabled={loading}
            >
              Load Students ({cohortStudents.length})
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  const presentCount = Object.values(attendance).filter((s) => s === "present").length
  const absentCount = Object.values(attendance).filter((s) => s === "absent").length
  const lateCount = Object.values(attendance).filter((s) => s === "late").length

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground">Mark Attendance</h1>
        <p className="text-muted-foreground mt-2">
          {mockCohorts.find((c) => c.id === selectedCohort)?.name} • {selectedDate}
        </p>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <Card className="p-4 border-0 shadow-md">
          <p className="text-muted-foreground text-sm">Total Students</p>
          <p className="text-2xl font-bold text-foreground mt-1">{cohortStudents.length}</p>
        </Card>
        <Card className="p-4 border-0 shadow-md bg-green-50 dark:bg-green-950/20">
          <p className="text-muted-foreground text-sm">Present</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{presentCount}</p>
        </Card>
        <Card className="p-4 border-0 shadow-md bg-red-50 dark:bg-red-950/20">
          <p className="text-muted-foreground text-sm">Absent</p>
          <p className="text-2xl font-bold text-red-600 mt-1">{absentCount}</p>
        </Card>
        <Card className="p-4 border-0 shadow-md bg-yellow-50 dark:bg-yellow-950/20">
          <p className="text-muted-foreground text-sm">Late</p>
          <p className="text-2xl font-bold text-yellow-600 mt-1">{lateCount}</p>
        </Card>
      </div>

      <Card className="p-8 border-0 shadow-md">
        <div className="space-y-3">
          {cohortStudents.map((student) => (
            <div
              key={student._id}
              className={`p-5 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                attendance[student._id] === "absent"
                  ? "border-red-500/50 bg-red-50 dark:bg-red-950/20"
                  : attendance[student._id] === "late"
                  ? "border-yellow-500/50 bg-yellow-50 dark:bg-yellow-950/20"
                  : "border-green-500/50 bg-green-50 dark:bg-green-950/20 hover:border-primary"
              }`}
              onClick={() => toggleAttendance(student._id)}
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-semibold text-foreground">{student.name}</p>
                  <p className="text-muted-foreground text-sm">{student.whatsappNumber}</p>
                </div>
                {attendance[student._id] === "absent" ? (
                  <div className="flex items-center gap-2">
                    <XCircle className="w-6 h-6 text-red-600" />
                    <span className="font-semibold text-red-600">Absent</span>
                  </div>
                ) : attendance[student._id] === "late" ? (
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-yellow-600">Late</span>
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
            disabled={loading}
          >
            {loading ? "Saving..." : "Confirm Attendance"}
          </Button>
          <Button
            variant="outline"
            className="flex-1 py-3 text-base font-semibold bg-transparent"
            onClick={() => {
              setShowForm(false)
              setAttendance({})
            }}
            disabled={loading}
          >
            Cancel
          </Button>
        </div>
      </Card>
    </div>
  )
}
