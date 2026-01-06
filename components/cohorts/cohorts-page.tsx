"use client"

import type React from "react"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { mockCohorts, mockCourses, mockInstructors } from "@/lib/mock-data"
import { Users, Plus, Calendar, BookOpen, User } from "lucide-react"

export function CohortsPage() {
  const [cohorts, setCohorts] = useState(mockCohorts)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({ name: "", courseId: "1", instructorId: "1", schedule: "" })

  const handleAddCohort = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.name && formData.schedule) {
      setCohorts([
        ...cohorts,
        {
          id: String(cohorts.length + 1),
          name: formData.name,
          courseId: formData.courseId,
          instructorId: formData.instructorId,
          schedule: formData.schedule,
        },
      ])
      setFormData({ name: "", courseId: "1", instructorId: "1", schedule: "" })
      setShowModal(false)
    }
  }

  const getCourseName = (id: string) => mockCourses.find((c) => c.id === id)?.name || "N/A"
  const getInstructorName = (id: string) => mockInstructors.find((i) => i.id === id)?.name || "N/A"

  return (
    <div>
      <div className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-4xl font-bold text-foreground">Cohorts</h1>
          <p className="text-muted-foreground mt-2">Create and manage student batches and schedules</p>
        </div>
        <Button
          onClick={() => setShowModal(true)}
          className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
        >
          <Plus className="w-5 h-5" />
          Create Cohort
        </Button>
      </div>

      <div className="space-y-4">
        {cohorts.map((cohort) => (
          <Card key={cohort.id} className="p-6 border-0 shadow-md hover:shadow-lg transition-shadow">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-center">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Cohort Name</p>
                  <p className="text-lg font-bold text-foreground">{cohort.name}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <BookOpen className="w-5 h-5 text-muted-foreground mt-1" />
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Course</p>
                  <p className="font-semibold text-foreground">{getCourseName(cohort.courseId)}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <User className="w-5 h-5 text-muted-foreground mt-1" />
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Instructor</p>
                  <p className="font-semibold text-foreground">{getInstructorName(cohort.instructorId)}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Calendar className="w-5 h-5 text-muted-foreground mt-1" />
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Schedule</p>
                  <p className="font-semibold text-foreground">{cohort.schedule}</p>
                </div>
              </div>
              <Button variant="outline" className="w-full bg-transparent">
                View Details
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md p-8">
            <h2 className="text-2xl font-bold mb-6">Create Cohort</h2>
            <form onSubmit={handleAddCohort} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Cohort Name</label>
                <Input
                  type="text"
                  placeholder="e.g., Batch A"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Course</label>
                <select
                  value={formData.courseId}
                  onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
                >
                  {mockCourses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Instructor</label>
                <select
                  value={formData.instructorId}
                  onChange={(e) => setFormData({ ...formData, instructorId: e.target.value })}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
                >
                  {mockInstructors.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Schedule</label>
                <Input
                  type="text"
                  placeholder="e.g., Mon, Wed, Fri"
                  value={formData.schedule}
                  onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
                  required
                />
              </div>
              <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90">
                  Create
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
