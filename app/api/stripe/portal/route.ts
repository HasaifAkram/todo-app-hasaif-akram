import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { createBillingPortalSession } from "@/lib/stripe-server"
import { headers } from "next/headers"

export async function POST() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    const url = await createBillingPortalSession(session.user.id)

    return NextResponse.json({ url })
  } catch (error) {
    console.error("POST /api/stripe/portal error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}