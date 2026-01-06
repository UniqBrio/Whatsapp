"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"

interface BusinessRegistrationProps {
  onComplete: (data: any) => void
}

export function BusinessRegistration({ onComplete }: BusinessRegistrationProps) {
  const [formData, setFormData] = useState({
    businessName: "",
    businessType: "Academy",
    city: "",
    contactNumber: "",
    whatsappNumber: "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onComplete(formData)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-primary">Business Registration</h1>
          <p className="text-muted-foreground mt-2">Set up your academy details</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Business Name</label>
            <Input
              type="text"
              placeholder="Enter business name"
              value={formData.businessName}
              onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Business Type</label>
            <select
              value={formData.businessType}
              onChange={(e) => setFormData({ ...formData, businessType: e.target.value })}
              className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground"
            >
              <option>Academy</option>
              <option>Coaching</option>
              <option>Studio</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">City</label>
            <Input
              type="text"
              placeholder="Enter city"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Contact Number</label>
            <Input
              type="tel"
              placeholder="Enter contact number"
              value={formData.contactNumber}
              onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">WhatsApp Number</label>
            <Input
              type="tel"
              placeholder="Enter WhatsApp number"
              value={formData.whatsappNumber}
              onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
              required
            />
          </div>

          <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
            Continue to Dashboard
          </Button>
        </form>
      </Card>
    </div>
  )
}
