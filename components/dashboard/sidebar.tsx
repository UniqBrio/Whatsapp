"use client"

import {
  Home,
  BookOpen,
  Users,
  GraduationCap,
  UserCheck,
  Calendar,
  Clock,
  CreditCard,
  MessageCircle,
  FileText,
} from "lucide-react"

interface SidebarProps {
  currentPage: string
  onPageChange: (page: string) => void
}

export function Sidebar({ currentPage, onPageChange }: SidebarProps) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: Home },
    { id: "schedule", label: "Schedule", icon: Clock },
    { id: "courses", label: "Courses", icon: BookOpen },
    { id: "cohorts", label: "Cohorts", icon: Users },
    { id: "students", label: "Students", icon: GraduationCap },
    { id: "instructors", label: "Instructors", icon: UserCheck },
    { id: "attendance", label: "Attendance", icon: Calendar },
    { id: "payments", label: "Payments", icon: CreditCard },
    { id: "whatsapp", label: "WhatsApp Bot", icon: MessageCircle },
    { id: "whatsapp-logs", label: "Message Logs", icon: FileText },
  ]

  return (
    <div className="w-72 bg-sidebar border-r border-sidebar-border h-screen flex flex-col sticky top-0">
      <div className="p-8 border-b border-sidebar-border">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-sidebar-foreground tracking-tight">Academy</h1>
            <p className="text-xs text-sidebar-accent-foreground">Management System</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = currentPage === item.id
          return (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-md"
                  : "text-sidebar-accent-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
              }`}
            >
              <Icon className={`w-5 h-5 transition-transform ${isActive ? "scale-110" : "group-hover:scale-105"}`} />
              <span className="font-medium text-sm">{item.label}</span>
            </button>
          )
        })}
      </nav>

      <div className="px-4 py-4 border-t border-sidebar-border">
        <p className="text-xs text-sidebar-accent-foreground text-center">Version 1.0.0</p>
      </div>
    </div>
  )
}
