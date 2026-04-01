"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"

interface SubscribeButtonProps {
  priceId: string
  label?: string
  className?: string
}

export default function SubscribeButton({
  priceId,
  label = "Upgrade",
  className,
}: SubscribeButtonProps) {
  const [loading, setLoading] = useState(false)

  const handleSubscribe = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId }),
      })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        alert("Failed to start checkout. Please try again.")
      }
    } catch (err) {
      console.error("Checkout error:", err)
      alert("Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      onClick={handleSubscribe}
      disabled={loading}
      className={className}
    >
      {loading ? "Redirecting..." : label}
    </Button>
  )
}