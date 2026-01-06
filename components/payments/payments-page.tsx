"use client"

import type React from "react"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { mockPayments, mockStudents, mockCourses } from "@/lib/mock-data"
import { useToast } from "@/hooks/use-toast"
import { sendPaymentReceivedNotification, logWhatsAppMessage } from "@/lib/whatsapp-service"
import { Plus, CreditCard, CheckCircle2, Clock } from "lucide-react"

export function PaymentsPage() {
  const [payments, setPayments] = useState(mockPayments)
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({ studentId: "1", courseId: "1", amount: "" })
  const { toast } = useToast()

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.amount) {
      const student = mockStudents.find((s) => s.id === formData.studentId)
      const course = mockCourses.find((c) => c.id === formData.courseId)

      if (student && course) {
        const result = await sendPaymentReceivedNotification(
          student.name,
          student.parentMobile,
          formData.amount,
          course.name,
        )

        logWhatsAppMessage({
          id: `payment_${formData.studentId}_${Date.now()}`,
          parentNumber: student.parentMobile,
          templateName: "payment_received",
          messageId: result.messageId,
          status: result.success ? "sent" : "failed",
          timestamp: new Date().toISOString(),
          studentName: student.name,
        })
      }

      setPayments([
        ...payments,
        {
          id: String(payments.length + 1),
          studentId: formData.studentId,
          courseId: formData.courseId,
          amount: Number(formData.amount),
          status: "Completed",
          date: new Date().toISOString().split("T")[0],
        },
      ])
      toast({
        title: "Success",
        description: "Payment recorded and WhatsApp notification sent.",
      })
      setFormData({ studentId: "1", courseId: "1", amount: "" })
      setShowModal(false)
    }
  }

  const getStudentName = (id: string) => mockStudents.find((s) => s.id === id)?.name || "N/A"
  const getCourseName = (id: string) => mockCourses.find((c) => c.id === id)?.name || "N/A"

  const totalRevenue = payments.filter((p) => p.status === "Completed").reduce((sum, p) => sum + p.amount, 0)
  const pendingPayments = payments.filter((p) => p.status === "Pending").length

  return (
    <div>
      <div className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-4xl font-bold text-foreground">Payments</h1>
          <p className="text-muted-foreground mt-2">Track and manage student payments</p>
        </div>
        <Button
          onClick={() => setShowModal(true)}
          className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2"
        >
          <Plus className="w-5 h-5" />
          Record Payment
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <Card className="p-6 border-0 shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-muted-foreground text-sm font-medium">Total Revenue</p>
              <p className="text-3xl font-bold text-primary mt-2">₹{totalRevenue}</p>
            </div>
            <CreditCard className="w-8 h-8 text-primary/50" />
          </div>
        </Card>
        <Card className="p-6 border-0 shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-muted-foreground text-sm font-medium">Completed Payments</p>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {payments.filter((p) => p.status === "Completed").length}
              </p>
            </div>
            <CheckCircle2 className="w-8 h-8 text-green-600/50" />
          </div>
        </Card>
        <Card className="p-6 border-0 shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-muted-foreground text-sm font-medium">Pending Payments</p>
              <p className="text-3xl font-bold text-orange-600 mt-2">{pendingPayments}</p>
            </div>
            <Clock className="w-8 h-8 text-orange-600/50" />
          </div>
        </Card>
      </div>

      <Card className="p-6 border-0 shadow-md overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b-2 border-border">
              <th className="text-left py-4 px-4 font-bold text-foreground">Student Name</th>
              <th className="text-left py-4 px-4 font-bold text-foreground">Course</th>
              <th className="text-left py-4 px-4 font-bold text-foreground">Amount</th>
              <th className="text-left py-4 px-4 font-bold text-foreground">Status</th>
              <th className="text-left py-4 px-4 font-bold text-foreground">Date</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <tr key={payment.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                <td className="py-4 px-4 font-medium">{getStudentName(payment.studentId)}</td>
                <td className="py-4 px-4 text-muted-foreground">{getCourseName(payment.courseId)}</td>
                <td className="py-4 px-4 font-bold text-foreground">₹{payment.amount}</td>
                <td className="py-4 px-4">
                  <span
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                      payment.status === "Completed"
                        ? "bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-400"
                        : "bg-orange-100 text-orange-800 dark:bg-orange-950/40 dark:text-orange-400"
                    }`}
                  >
                    {payment.status === "Completed" ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <Clock className="w-3 h-3" />
                    )}
                    {payment.status}
                  </span>
                </td>
                <td className="py-4 px-4 text-muted-foreground">{payment.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md p-8">
            <h2 className="text-2xl font-bold mb-6">Record Payment</h2>
            <form onSubmit={handleRecordPayment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Student</label>
                <select
                  value={formData.studentId}
                  onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
                >
                  {mockStudents.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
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
                <label className="block text-sm font-medium mb-2">Amount (₹)</label>
                <Input
                  type="number"
                  placeholder="Enter amount"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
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
