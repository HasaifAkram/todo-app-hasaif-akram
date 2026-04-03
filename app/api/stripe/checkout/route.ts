import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { createCheckoutSession } from "@/lib/stripe-server"
import { headers } from "next/headers"

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    const body = await req.json()
    const { priceId } = body

    if (!priceId) {
      return NextResponse.json({ message: "Price ID is required" }, { status: 400 })
    }

    const url = await createCheckoutSession(session.user.id, priceId)

    return NextResponse.json({ url })
  } catch (error) {
    console.error("POST /api/stripe/checkout error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}