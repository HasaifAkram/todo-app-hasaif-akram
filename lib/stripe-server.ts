import Stripe from "stripe"
import { prisma } from "./prisma"

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-03-31.basil" as any,
})


export const PLANS = {
  free: {
    name: "Free",
    priceId: null,
    taskLimit: 5,
    features: ["Up to 5 tasks", "Basic dashboard", "Email support"],
  },
  pro: {
    name: "Pro",
    priceId: process.env.STRIPE_PRO_PRICE_ID!,
    taskLimit: Infinity,
    features: ["Unlimited tasks", "Priority support", "Advanced dashboard"],
  },
  premium: {
    name: "Premium",
    priceId: process.env.STRIPE_PREMIUM_PRICE_ID!,
    taskLimit: Infinity,
    features: ["Everything in Pro", "Custom integrations", "Dedicated support"],
  },
} as const

export type PlanName = keyof typeof PLANS


export async function createCheckoutSession(userId: string, priceId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) throw new Error("User not found")

  let stripeCustomerId = user.stripeCustomerId

  if (!stripeCustomerId) {
    const customer = await stripe.customers.create({
      email: user.email,
      name: user.name,
    })
    stripeCustomerId = customer.id
    await prisma.user.update({
      where: { id: userId },
      data: { stripeCustomerId: customer.id },
    })
  }

  const session = await stripe.checkout.sessions.create({
    customer: stripeCustomerId,
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=true`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing?canceled=true`,
  })

  return session.url
}


export async function createBillingPortalSession(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user?.stripeCustomerId) throw new Error("No Stripe customer found")

  const session = await stripe.billingPortal.sessions.create({
    customer: user.stripeCustomerId,
    return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
  })

  return session.url
}


export function getUserPlan(subscriptionPlan: string | null): PlanName {
  if (subscriptionPlan === "pro") return "pro"
  if (subscriptionPlan === "premium") return "premium"
  return "free"
}


export async function checkTaskLimit(userId: string): Promise<{ allowed: boolean; limit: number; current: number }> {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  const plan = getUserPlan(user?.subscriptionPlan ?? "free")
  const limit = PLANS[plan].taskLimit
  const current = await prisma.task.count({ where: { userId } })

  return {
    allowed: current < limit,
    limit: limit === Infinity ? -1 : limit,
    current,
  }
}