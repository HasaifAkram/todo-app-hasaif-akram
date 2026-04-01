import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { getUserPlan, PLANS } from "@/lib/stripe-server"
import { prisma } from "@/lib/prisma"
import SubscribeButton from "@/components/dashboard/SubscribeButton"
import ManageBillingButton from "@/components/dashboard/ManageBillingButton"

export default async function PricingPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/login")

  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  const currentPlan = getUserPlan(user?.subscriptionPlan ?? "free")

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-800">Choose Your Plan</h1>
          <p className="text-gray-500 mt-2">
            Upgrade to unlock unlimited tasks and premium features.
          </p>
          {currentPlan !== "free" && (
            <div className="mt-4">
              <ManageBillingButton />
            </div>
          )}
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Free Plan */}
          <div className={`bg-white rounded-2xl shadow-md border p-6 flex flex-col ${currentPlan === "free" ? "border-blue-400" : "border-gray-100"}`}>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl font-bold text-gray-800">{PLANS.free.name}</h2>
              {currentPlan === "free" && (
                <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full font-medium">
                  Current Plan
                </span>
              )}
            </div>
            <p className="text-3xl font-bold text-gray-800 mb-1">$0<span className="text-base font-normal text-gray-400">/mo</span></p>
            <ul className="mt-4 space-y-2 flex-1">
              {PLANS.free.features.map((f: string) => (
                <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="text-green-500">✓</span> {f}
                </li>
              ))}
            </ul>
            <button
              disabled
              className="mt-6 w-full py-2 rounded-full bg-gray-100 text-gray-400 text-sm font-medium cursor-not-allowed"
            >
              {currentPlan === "free" ? "Current Plan" : "Free"}
            </button>
          </div>

          {/* Pro Plan */}
          <div className={`bg-white rounded-2xl shadow-md border p-6 flex flex-col relative ${currentPlan === "pro" ? "border-blue-400" : "border-gray-100"}`}>
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <span className="bg-blue-500 text-white text-xs px-3 py-1 rounded-full font-semibold">
                Most Popular
              </span>
            </div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl font-bold text-gray-800">{PLANS.pro.name}</h2>
              {currentPlan === "pro" && (
                <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full font-medium">
                  Current Plan
                </span>
              )}
            </div>
            <p className="text-3xl font-bold text-gray-800 mb-1">$9<span className="text-base font-normal text-gray-400">/mo</span></p>
            <ul className="mt-4 space-y-2 flex-1">
              {PLANS.pro.features.map((f: string) => (
                <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="text-green-500">✓</span> {f}
                </li>
              ))}
            </ul>
            <div className="mt-6">
              {currentPlan === "pro" ? (
                <button
                  disabled
                  className="w-full py-2 rounded-full bg-blue-100 text-blue-400 text-sm font-medium cursor-not-allowed"
                >
                  Current Plan
                </button>
              ) : (
                <SubscribeButton
                  priceId={process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID!}
                  label="Upgrade to Pro"
                  className="w-full py-2 rounded-full bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium"
                />
              )}
            </div>
          </div>

          {/* Premium Plan */}
          <div className={`bg-white rounded-2xl shadow-md border p-6 flex flex-col ${currentPlan === "premium" ? "border-purple-400" : "border-gray-100"}`}>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl font-bold text-gray-800">{PLANS.premium.name}</h2>
              {currentPlan === "premium" && (
                <span className="text-xs bg-purple-100 text-purple-600 px-2 py-1 rounded-full font-medium">
                  Current Plan
                </span>
              )}
            </div>
            <p className="text-3xl font-bold text-gray-800 mb-1">$19<span className="text-base font-normal text-gray-400">/mo</span></p>
            <ul className="mt-4 space-y-2 flex-1">
              {PLANS.premium.features.map((f: string) => (
                <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="text-green-500">✓</span> {f}
                </li>
              ))}
            </ul>
            <div className="mt-6">
              {currentPlan === "premium" ? (
                <button
                  disabled
                  className="w-full py-2 rounded-full bg-purple-100 text-purple-400 text-sm font-medium cursor-not-allowed"
                >
                  Current Plan
                </button>
              ) : (
                <SubscribeButton
                  priceId={process.env.NEXT_PUBLIC_STRIPE_PREMIUM_PRICE_ID!}
                  label="Upgrade to Premium"
                  className="w-full py-2 rounded-full bg-purple-500 hover:bg-purple-600 text-white text-sm font-medium"
                />
              )}
            </div>
          </div>
        </div>

        {/* Back to Dashboard */}
        <div className="text-center mt-8">
          <a href="/dashboard" className="text-sm text-gray-500 hover:text-gray-700 underline">
            ← Back to Dashboard
          </a>
        </div>
      </div>
    </div>
  )
}