"use client"

import type React from "react"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { mockStudents, mockCohorts } from "@/lib/mock-data"

export function StudentsPage() {
  const [students, setStudents] = useState(mockStudents)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({ name: "", parentMobile: "", cohortId: "1", status: "Active" })

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.name && formData.parentMobile) {
      setStudents([
        ...students,
        {
          id: String(students.length + 1),
          name: formData.name,
          parentMobile: formData.parentMobile,
          cohortId: formData.cohortId,
          status: formData.status as "Active" | "Inactive",
        },
      ])
      setFormData({ name: "", parentMobile: "", cohortId: "1", status: "Active" })
      setShowModal(false)
    }
  }

  const getCohortName = (cohortId: string) => {
    return mockCohorts.find((c) => c.id === cohortId)?.name || "N/A"
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-foreground">Students</h1>
        <Button onClick={() => setShowModal(true)} className="bg-primary text-primary-foreground hover:bg-primary/90">
          + Add Student
        </Button>
      </div>

      <Card className="p-6 overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-4 font-bold">Student Name</th>
              <th className="text-left py-3 px-4 font-bold">Parent Mobile</th>
              <th className="text-left py-3 px-4 font-bold">Cohort</th>
              <th className="text-left py-3 px-4 font-bold">Status</th>
              <th className="text-left py-3 px-4 font-bold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id} className="border-b border-border hover:bg-muted/50">
                <td className="py-3 px-4">{student.name}</td>
                <td className="py-3 px-4">{student.parentMobile}</td>
                <td className="py-3 px-4">{getCohortName(student.cohortId)}</td>
                <td className="py-3 px-4">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      student.status === "Active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                    }`}
                  >
                    {student.status}
                  </span>
                </td>
                <td className="py-3 px-4 flex gap-2">
                  <Button variant="outline" className="text-xs bg-transparent">
                    View
                  </Button>
                  <Button variant="outline" className="text-xs bg-transparent">
                    Attendance
                  </Button>
                  <Button variant="outline" className="text-xs bg-transparent">
                    Message
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md p-8">
            <h2 className="text-2xl font-bold mb-6">Add Student</h2>
            <form onSubmit={handleAddStudent} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Student Name</label>
                <Input
                  type="text"
                  placeholder="Enter student name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Parent Mobile</label>
                <Input
                  type="tel"
                  placeholder="Enter mobile number"
                  value={formData.parentMobile}
                  onChange={(e) => setFormData({ ...formData, parentMobile: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Cohort</label>
                <select
                  value={formData.cohortId}
                  onChange={(e) => setFormData({ ...formData, cohortId: e.target.value })}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
                >
                  {mockCohorts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
              <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90">
                  Save
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 bg-transparent"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  )
}
