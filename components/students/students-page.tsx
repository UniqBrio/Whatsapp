"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { mockCohorts } from "@/lib/mock-data"
import { toast } from "sonner"

interface Student {
  _id: string
  name: string
  email: string
  phone: string
  whatsappNumber: string
  status: string
  courseIds: string[]
}

export function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({ 
    name: "", 
    email: "",
    phone: "",
    whatsappNumber: "", 
    cohortId: "", 
    status: "active" 
  })

  // Fetch students on component mount
  useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/students")
      const data = await response.json()
      if (data.success) {
        setStudents(data.data)
      } else {
        toast.error("Failed to fetch students")
      }
    } catch (error) {
      console.error("Error fetching students:", error)
      toast.error("Failed to fetch students")
    } finally {
      setLoading(false)
    }
  }

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.name && formData.email && formData.phone && formData.whatsappNumber) {
      try {
        setLoading(true)
        const response = await fetch("/api/students", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            whatsappNumber: formData.whatsappNumber,
            status: formData.status,
            courseIds: formData.cohortId ? [formData.cohortId] : [],
          }),
        })

        const data = await response.json()
        
        if (data.success) {
          toast.success("Student added successfully")
          setFormData({ 
            name: "", 
            email: "",
            phone: "",
            whatsappNumber: "", 
            cohortId: "", 
            status: "active" 
          })
          setShowModal(false)
          fetchStudents() // Refresh the list
        } else {
          toast.error(data.error || "Failed to add student")
        }
      } catch (error) {
        console.error("Error adding student:", error)
        toast.error("Failed to add student")
      } finally {
        setLoading(false)
      }
    }
  }

  const handleDeleteStudent = async (studentId: string, studentName: string) => {
    if (!confirm(`Are you sure you want to delete ${studentName}? This action cannot be undone.`)) {
      return
    }

    try {
      setLoading(true)
      const response = await fetch(`/api/students/${studentId}`, {
        method: "DELETE",
      })

      const data = await response.json()
      
      if (data.success) {
        toast.success("Student deleted successfully")
        fetchStudents() // Refresh the list
      } else {
        toast.error(data.error || "Failed to delete student")
      }
    } catch (error) {
      console.error("Error deleting student:", error)
      toast.error("Failed to delete student")
    } finally {
      setLoading(false)
    }
  }

  const getCohortName = (cohortId: string) => {
    return mockCohorts.find((c) => c.id === cohortId)?.name || "N/A"
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-foreground">Students</h1>
        <Button 
          onClick={() => setShowModal(true)} 
          className="bg-primary text-primary-foreground hover:bg-primary/90"
          disabled={loading}
        >
          + Add Student
        </Button>
      </div>

      <Card className="p-6 overflow-x-auto">
        {loading && students.length === 0 ? (
          <div className="text-center py-8">Loading students...</div>
        ) : students.length === 0 ? (
          <div className="text-center py-8">No students found. Add your first student!</div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-bold">Student Name</th>
                <th className="text-left py-3 px-4 font-bold">Email</th>
                <th className="text-left py-3 px-4 font-bold">Phone</th>
                <th className="text-left py-3 px-4 font-bold">WhatsApp</th>
                <th className="text-left py-3 px-4 font-bold">Status</th>
                <th className="text-left py-3 px-4 font-bold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student._id} className="border-b border-border hover:bg-muted/50">
                  <td className="py-3 px-4">{student.name}</td>
                  <td className="py-3 px-4">{student.email}</td>
                  <td className="py-3 px-4">{student.phone}</td>
                  <td className="py-3 px-4">{student.whatsappNumber}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold ${
                        student.status === "active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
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
                      Message
                    </Button>
                    <Button 
                      variant="outline" 
                      className="text-xs bg-transparent text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => handleDeleteStudent(student._id, student.name)}
                      disabled={loading}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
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
                <label className="block text-sm font-medium mb-2">Email</label>
                <Input
                  type="email"
                  placeholder="Enter email address"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Phone Number</label>
                <Input
                  type="tel"
                  placeholder="Enter phone number"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">WhatsApp Number</label>
                <Input
                  type="tel"
                  placeholder="Enter WhatsApp number with country code"
                  value={formData.whatsappNumber}
                  onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Cohort (Optional)</label>
                <select
                  value={formData.cohortId}
                  onChange={(e) => setFormData({ ...formData, cohortId: e.target.value })}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
                >
                  <option value="">Select Cohort</option>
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
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
              <div className="flex gap-2 pt-4">
                <Button 
                  type="submit" 
                  className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                  disabled={loading}
                >
                  {loading ? "Saving..." : "Save"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 bg-transparent"
                  onClick={() => setShowModal(false)}
                  disabled={loading}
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
