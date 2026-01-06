"use client"

import { useState } from "react"
import { LoginPage } from "@/components/auth/login-page"
import { OTPPage } from "@/components/auth/otp-page"
import { BusinessRegistration } from "@/components/auth/business-registration"
import { Dashboard } from "@/components/dashboard/dashboard"

export default function Home() {
  const [authStep, setAuthStep] = useState<"login" | "otp" | "registration" | "dashboard">("login")
  const [phone, setPhone] = useState("")
  const [user, setUser] = useState<any>(null)

  const handlePhoneSubmit = (phoneNumber: string) => {
    setPhone(phoneNumber)
    setAuthStep("otp")
  }

  const handleOTPSuccess = () => {
    setAuthStep("registration")
  }

  const handleRegistrationComplete = (businessData: any) => {
    setUser({ phone, ...businessData })
    setAuthStep("dashboard")
  }

  return (
    <>
      {authStep === "login" && <LoginPage onSubmit={handlePhoneSubmit} />}
      {authStep === "otp" && <OTPPage phone={phone} onSuccess={handleOTPSuccess} />}
      {authStep === "registration" && <BusinessRegistration onComplete={handleRegistrationComplete} />}
      {authStep === "dashboard" && <Dashboard user={user} />}
    </>
  )
}
