"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"

export default function ManageBillingButton() {
  const [loading, setLoading] = useState(false)

  const handleManage = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        alert("Failed to open billing portal. Please try again.")
      }
    } catch (err) {
      console.error("Billing portal error:", err)
      alert("Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      onClick={handleManage}
      disabled={loading}
      variant="outline"
      className="rounded-full px-5 text-sm border-gray-300"
    >
      {loading ? "Opening..." : "Manage Billing"}
    </Button>
  )
}