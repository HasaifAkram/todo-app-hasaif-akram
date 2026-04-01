import { NextRequest, NextResponse } from "next/server"
import { stripe } from "@/lib/stripe-server"
import { prisma } from "@/lib/prisma"

export async function POST(req: NextRequest) {
  const payload = await req.text()
  const sig = req.headers.get("stripe-signature")!

  let event

  try {
    event = stripe.webhooks.constructEvent(
      payload,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err) {
    console.error("Webhook signature verification failed:", err)
    return new NextResponse(`Webhook Error: ${err}`, { status: 400 })
  }

  try {
    switch (event.type) {
      // Subscription successfully created via checkout
      case "checkout.session.completed": {
        const session = event.data.object as any
        const customerId = session.customer as string

        if (session.mode === "subscription") {
          const subscription = await stripe.subscriptions.retrieve(session.subscription)
          const priceId = subscription.items.data[0]?.price?.id

          let plan = "free"
          if (priceId === process.env.STRIPE_PRO_PRICE_ID) plan = "pro"
          if (priceId === process.env.STRIPE_PREMIUM_PRICE_ID) plan = "premium"

          await prisma.user.update({
            where: { stripeCustomerId: customerId },
            data: { subscriptionPlan: plan },
          })
        }
        break
      }

      // Payment failed
      case "invoice.payment_failed": {
        const invoice = event.data.object as any
        const customerId = invoice.customer as string

        await prisma.user.update({
          where: { stripeCustomerId: customerId },
          data: { subscriptionPlan: "free" },
        })
        break
      }

      // Subscription cancelled
      case "customer.subscription.deleted": {
        const subscription = event.data.object as any
        const customerId = subscription.customer as string

        await prisma.user.update({
          where: { stripeCustomerId: customerId },
          data: { subscriptionPlan: "free" },
        })
        break
      }

      // Subscription updated
      case "customer.subscription.updated": {
        const subscription = event.data.object as any
        const customerId = subscription.customer as string
        const priceId = subscription.items.data[0]?.price?.id

        let plan = "free"
        if (priceId === process.env.STRIPE_PRO_PRICE_ID) plan = "pro"
        if (priceId === process.env.STRIPE_PREMIUM_PRICE_ID) plan = "premium"

        await prisma.user.update({
          where: { stripeCustomerId: customerId },
          data: { subscriptionPlan: plan },
        })
        break
      }

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }
  } catch (error) {
    console.error("Webhook handler error:", error)
    return new NextResponse("Webhook handler failed", { status: 500 })
  }

  return new NextResponse("Webhook received", { status: 200 })
}