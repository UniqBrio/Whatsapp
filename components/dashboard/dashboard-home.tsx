"use client"

import { Card } from "@/components/ui/card"
import { mockStudents, mockCourses, mockPayments } from "@/lib/mock-data"
import { Users, BookOpen, Clock, TrendingUp } from "lucide-react"

export function DashboardHome() {
  const totalStudents = mockStudents.length
  const activeCourses = mockCourses.length
  const completedPayments = mockPayments.filter((p) => p.status === "Completed").length
  const totalRevenue = mockPayments.filter((p) => p.status === "Completed").reduce((sum, p) => sum + p.amount, 0)

  const stats = [
    { label: "Total Students", value: totalStudents, icon: Users, color: "from-blue-500 to-blue-600" },
    { label: "Active Courses", value: activeCourses, icon: BookOpen, color: "from-purple-500 to-purple-600" },
    { label: "Today's Sessions", value: 3, icon: Clock, color: "from-orange-500 to-orange-600" },
    { label: "Monthly Revenue", value: `₹${totalRevenue}`, icon: TrendingUp, color: "from-green-500 to-green-600" },
  ]

  return (
    <div>
      <div className="mb-12">
        <h1 className="text-4xl font-bold text-foreground mb-2">Welcome Back!</h1>
        <p className="text-muted-foreground">Here's what's happening in your academy today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.label} className="p-6 border-0 shadow-md hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 bg-gradient-to-br ${stat.color} rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <p className="text-muted-foreground text-sm font-medium mb-1">{stat.label}</p>
              <p className="text-3xl font-bold text-foreground">{stat.value}</p>
            </Card>
          )
        })}
      </div>

      <Card className="p-8 border-0 shadow-md">
        <h2 className="text-2xl font-bold mb-8">Recent Activity</h2>
        <div className="space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-3 h-3 mt-2 rounded-full bg-primary flex-shrink-0"></div>
            <div>
              <p className="font-semibold text-foreground">Attendance Marked</p>
              <p className="text-sm text-muted-foreground">Batch A - 28 students marked present</p>
              <p className="text-xs text-muted-foreground mt-1">2 hours ago</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-3 h-3 mt-2 rounded-full bg-accent flex-shrink-0"></div>
            <div>
              <p className="font-semibold text-foreground">Payment Received</p>
              <p className="text-sm text-muted-foreground">₹15,000 from Arjun Kumar for Web Development</p>
              <p className="text-xs text-muted-foreground mt-1">4 hours ago</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="w-3 h-3 mt-2 rounded-full bg-secondary flex-shrink-0"></div>
            <div>
              <p className="font-semibold text-foreground">New Course Added</p>
              <p className="text-sm text-muted-foreground">Advanced Web Design - Batch pricing updated</p>
              <p className="text-xs text-muted-foreground mt-1">6 hours ago</p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}
