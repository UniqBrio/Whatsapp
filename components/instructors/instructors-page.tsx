"use client"

import type React from "react"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { mockInstructors, mockCourses } from "@/lib/mock-data"

export function InstructorsPage() {
  const [instructors, setInstructors] = useState(mockInstructors)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({ name: "", email: "", phone: "" })

  const handleAddInstructor = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.name && formData.email && formData.phone) {
      setInstructors([
        ...instructors,
        {
          id: String(instructors.length + 1),
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
        },
      ])
      setFormData({ name: "", email: "", phone: "" })
      setShowModal(false)
    }
  }

  const getAssignedCourses = (instructorId: string) => {
    return mockCourses.filter((c) => c.instructorId === instructorId).length
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-foreground">Instructors</h1>
        <Button onClick={() => setShowModal(true)} className="bg-primary text-primary-foreground hover:bg-primary/90">
          + Add Instructor
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {instructors.map((instructor) => {
          const assignedCourses = getAssignedCourses(instructor.id)
          return (
            <Card key={instructor.id} className="p-6">
              <h3 className="text-lg font-bold mb-2">{instructor.name}</h3>
              <p className="text-muted-foreground text-sm mb-2">{instructor.email}</p>
              <p className="text-muted-foreground text-sm mb-4">{instructor.phone}</p>
              <p className="text-muted-foreground text-sm mb-4">Assigned Courses: {assignedCourses}</p>
              <Button variant="outline" className="w-full text-sm bg-transparent">
                Assign Course
              </Button>
            </Card>
          )
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md p-8">
            <h2 className="text-2xl font-bold mb-6">Add Instructor</h2>
            <form onSubmit={handleAddInstructor} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Instructor Name</label>
                <Input
                  type="text"
                  placeholder="Enter instructor name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Email</label>
                <Input
                  type="email"
                  placeholder="Enter email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Phone</label>
                <Input
                  type="tel"
                  placeholder="Enter phone number"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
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
