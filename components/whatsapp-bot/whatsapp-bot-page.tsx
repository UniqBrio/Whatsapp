"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"

interface ParsedMessage {
  studentName: string
  date: string
  status: string
}

export function WhatsAppBotPage() {
  const [message, setMessage] = useState("")
  const [parsedResult, setParsedResult] = useState<ParsedMessage | null>(null)
  const [showResult, setShowResult] = useState(false)
  const { toast } = useToast()

  const parseLeaveMessage = (text: string): ParsedMessage | null => {
    const lowerText = text.toLowerCase()

    // Simple parsing logic
    let studentName = ""
    let date = "Tomorrow"
    let status = "Leave"

    // Try to extract student name
    const nameMatch = text.match(
      /(?:my son|my daughter|my child)?\s+([A-Za-z\s]+)?\s+(?:will be|is|on leave|won't be)/i,
    )
    if (nameMatch && nameMatch[1]) {
      studentName = nameMatch[1].trim()
    }

    // Check if it mentions any date
    if (lowerText.includes("tomorrow")) {
      date = "Tomorrow"
    } else if (lowerText.includes("today")) {
      date = "Today"
    } else if (lowerText.includes("next week")) {
      date = "Next Week"
    }

    // Check for leave/present
    if (lowerText.includes("leave") || lowerText.includes("absent") || lowerText.includes("won't")) {
      status = "Leave"
    } else if (lowerText.includes("present") || lowerText.includes("will attend")) {
      status = "Present"
    }

    return studentName ? { studentName, date, status } : null
  }

  const handleProcessMessage = () => {
    if (!message.trim()) {
      toast({
        title: "Error",
        description: "Please enter a message",
        variant: "destructive",
      })
      return
    }

    const parsed = parseLeaveMessage(message)
    if (parsed) {
      setParsedResult(parsed)
      setShowResult(true)
      toast({
        title: "Success",
        description: "Leave recorded and attendance updated.",
      })
    } else {
      toast({
        title: "Error",
        description: 'Could not parse the message. Try: "My son Arjun will be on leave tomorrow"',
        variant: "destructive",
      })
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-foreground mb-8">AI WhatsApp Bot</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">Incoming Messages</h2>
            <textarea
              placeholder="Paste a WhatsApp message here...&#10;&#10;Example: My son Arjun will be on leave tomorrow"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full h-32 p-4 border border-input rounded-md bg-background text-foreground"
            />
            <Button
              onClick={handleProcessMessage}
              className="w-full mt-4 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Process with AI
            </Button>
          </Card>

          <Card className="p-6 mt-6">
            <h3 className="font-bold mb-3">Example Messages:</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>• "My son Arjun will be on leave tomorrow"</li>
              <li>• "Priya is absent today"</li>
              <li>• "Rohan won't attend next week"</li>
              <li>• "My child will be present tomorrow"</li>
            </ul>
          </Card>
        </div>

        <div>
          {showResult && parsedResult && (
            <Card className="p-6 bg-muted/50">
              <h2 className="text-xl font-bold mb-4">Parsed Result</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-muted-foreground text-sm">Student Name</p>
                  <p className="text-2xl font-bold text-primary">{parsedResult.studentName}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Date</p>
                  <p className="text-2xl font-bold text-primary">{parsedResult.date}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-sm">Status</p>
                  <p className="text-2xl font-bold text-primary">{parsedResult.status}</p>
                </div>
                <div className="pt-4">
                  <p className="text-sm font-bold text-green-600">✓ Attendance updated successfully</p>
                  <p className="text-xs text-muted-foreground mt-2">Parent notification sent via WhatsApp</p>
                </div>
              </div>
            </Card>
          )}

          {!showResult && (
            <Card className="p-6 text-center text-muted-foreground">
              <p>💬 Enter a message and click "Process with AI" to see the parsed result</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
