"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"

interface OTPPageProps {
  phone: string
  onSuccess: () => void
}

export function OTPPage({ phone, onSuccess }: OTPPageProps) {
  const [otp, setOtp] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (otp === "1234") {
      setError("")
      onSuccess()
    } else {
      setError("Invalid OTP. Please try again. (Hint: 1234)")
      setOtp("")
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-primary">Verify OTP</h1>
          <p className="text-muted-foreground mt-2">Sent to {phone}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Enter OTP</label>
            <Input
              type="text"
              placeholder="0000"
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 4))
                setError("")
              }}
              maxLength={4}
              className="text-center text-2xl tracking-widest"
            />
            {error && <p className="text-destructive text-sm mt-2">{error}</p>}
          </div>

          <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
            Verify OTP
          </Button>
        </form>

        <p className="text-center text-muted-foreground text-xs mt-6">Valid OTP: 1234</p>
      </Card>
    </div>
  )
}
