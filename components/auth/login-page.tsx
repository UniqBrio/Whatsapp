"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"

interface LoginPageProps {
  onSubmit: (phone: string) => void
}

export function LoginPage({ onSubmit }: LoginPageProps) {
  const [phone, setPhone] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (phone.length !== 10 || !/^\d{10}$/.test(phone)) {
      setError("Please enter a valid 10-digit mobile number")
      return
    }
    setError("")
    onSubmit(phone)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary">Academy</h1>
          <p className="text-muted-foreground mt-2">Management System</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Mobile Number</label>
            <Input
              type="tel"
              placeholder="Enter 10-digit mobile number"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                setError("")
              }}
              maxLength={10}
              className="w-full"
            />
            {error && <p className="text-destructive text-sm mt-2">{error}</p>}
          </div>

          <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
            Send OTP
          </Button>
        </form>

        <p className="text-center text-muted-foreground text-sm mt-6">Demo: Use any 10-digit number</p>
      </Card>
    </div>
  )
}
