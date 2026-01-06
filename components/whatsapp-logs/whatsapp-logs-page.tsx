"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { getWhatsAppLogs } from "@/lib/whatsapp-service"
import type { WhatsAppLog } from "@/lib/whatsapp-types"

export function WhatsAppLogsPage() {
  const [logs, setLogs] = useState<WhatsAppLog[]>([])
  const [filter, setFilter] = useState<"all" | "sent" | "delivered" | "failed">("all")

  useEffect(() => {
    const allLogs = getWhatsAppLogs()
    setLogs(allLogs)
  }, [])

  const filteredLogs = filter === "all" ? logs : logs.filter((log) => log.status === filter)

  const getStatusColor = (status: string) => {
    switch (status) {
      case "sent":
        return "bg-blue-100 text-blue-800"
      case "delivered":
        return "bg-green-100 text-green-800"
      case "read":
        return "bg-green-100 text-green-800"
      case "failed":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const refreshLogs = () => {
    const allLogs = getWhatsAppLogs()
    setLogs(allLogs)
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-foreground">WhatsApp Logs</h1>
        <Button onClick={refreshLogs} className="bg-primary text-primary-foreground hover:bg-primary/90">
          Refresh Logs
        </Button>
      </div>

      <Card className="p-6 mb-6">
        <div className="flex gap-2 flex-wrap">
          <Button
            onClick={() => setFilter("all")}
            variant={filter === "all" ? "default" : "outline"}
            className={filter === "all" ? "bg-primary text-primary-foreground" : ""}
          >
            All
          </Button>
          <Button
            onClick={() => setFilter("sent")}
            variant={filter === "sent" ? "default" : "outline"}
            className={filter === "sent" ? "bg-primary text-primary-foreground" : ""}
          >
            Sent
          </Button>
          <Button
            onClick={() => setFilter("delivered")}
            variant={filter === "delivered" ? "default" : "outline"}
            className={filter === "delivered" ? "bg-primary text-primary-foreground" : ""}
          >
            Delivered
          </Button>
          <Button
            onClick={() => setFilter("failed")}
            variant={filter === "failed" ? "default" : "outline"}
            className={filter === "failed" ? "bg-primary text-primary-foreground" : ""}
          >
            Failed
          </Button>
        </div>
      </Card>

      {filteredLogs.length === 0 ? (
        <Card className="p-6 text-center">
          <p className="text-muted-foreground">No WhatsApp logs found</p>
        </Card>
      ) : (
        <Card className="p-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 font-bold">Parent Number</th>
                <th className="text-left py-3 px-4 font-bold">Student Name</th>
                <th className="text-left py-3 px-4 font-bold">Template</th>
                <th className="text-left py-3 px-4 font-bold">Message ID</th>
                <th className="text-left py-3 px-4 font-bold">Status</th>
                <th className="text-left py-3 px-4 font-bold">Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log) => (
                <tr key={log.id} className="border-b border-border hover:bg-muted/50">
                  <td className="py-3 px-4 font-mono text-xs">{log.parentNumber}</td>
                  <td className="py-3 px-4">{log.studentName || "N/A"}</td>
                  <td className="py-3 px-4">{log.templateName}</td>
                  <td className="py-3 px-4 font-mono text-xs truncate max-w-[150px]">{log.messageId}</td>
                  <td className="py-3 px-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(log.status)}`}>
                      {log.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs text-muted-foreground">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  )
}
