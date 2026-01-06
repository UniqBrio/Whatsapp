"use client"

import type React from "react"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { mockCourses, mockInstructors } from "@/lib/mock-data"
import { BookOpen, Plus, Edit2, Trash2, Users } from "lucide-react"

export function CoursesPage() {
  const [courses, setCourses] = useState(mockCourses)
  const [showModal, setShowModal] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null)
  const [formData, setFormData] = useState({ name: "", fee: "", instructorId: "1" })

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.name && formData.fee) {
      setCourses([
        ...courses,
        {
          id: String(courses.length + 1),
          name: formData.name,
          fee: Number(formData.fee),
          instructorId: formData.instructorId,
        },
      ])
      setFormData({ name: "", fee: "", instructorId: "1" })
      setShowModal(false)
    }
  }

  const handleDelete = (id: string) => {
    setCourses(courses.filter((c) => c.id !== id))
    setShowDeleteConfirm(null)
  }

  const getInstructorName = (id: string) => {
    return mockInstructors.find((i) => i.id === id)?.name || "N/A"
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-4xl font-bold text-foreground">Courses</h1>
          <p className="text-muted-foreground mt-2">Manage and organize all your academy courses</p>
        </div>
        <Button
          onClick={() => setShowModal(true)}
          className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Course
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => (
          <Card
            key={course.id}
            className="p-6 border-0 shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowDeleteConfirm(course.id)}
                className="text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
            <h3 className="text-lg font-bold mb-3 text-foreground">{course.name}</h3>
            <div className="space-y-3 mb-6">
              <div className="flex items-center gap-2 text-muted-foreground">
                <span className="text-2xl font-bold text-primary">₹{course.fee}</span>
                <span className="text-sm">per student</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Users className="w-4 h-4" />
                <p className="text-sm">Instructor: {getInstructorName(course.instructorId)}</p>
              </div>
            </div>
            <Button variant="outline" className="w-full bg-transparent">
              <Edit2 className="w-4 h-4 mr-2" />
              Edit Course
            </Button>
          </Card>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md p-8">
            <h2 className="text-2xl font-bold mb-6">Add Course</h2>
            <form onSubmit={handleAddCourse} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Course Name</label>
                <Input
                  type="text"
                  placeholder="Enter course name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Fee (₹)</label>
                <Input
                  type="number"
                  placeholder="Enter fee"
                  value={formData.fee}
                  onChange={(e) => setFormData({ ...formData, fee: e.target.value })}
                  required
                />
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

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-sm p-8">
            <h2 className="text-2xl font-bold mb-4">Delete Course?</h2>
            <p className="text-muted-foreground mb-6">
              Are you sure you want to delete this course? This action cannot be undone.
            </p>
            <div className="flex gap-2">
              <Button
                className="flex-1 bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => handleDelete(showDeleteConfirm)}
              >
                Delete
              </Button>
              <Button variant="outline" className="flex-1 bg-transparent" onClick={() => setShowDeleteConfirm(null)}>
                Cancel
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
