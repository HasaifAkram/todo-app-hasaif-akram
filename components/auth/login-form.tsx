"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { signIn } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"

export default function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    setError("")
    if (!email || !password) {
      setError("Please fill in all fields")
      return
    }
    setLoading(true)
    const { data, error: authError } = await signIn.email({
      email,
      password,
    })
    if (authError) {
      setError(authError.message || "Invalid email or password")
      setLoading(false)
      return
    }
    router.push("/dashboard")
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white rounded-3xl shadow-lg p-10 w-full max-w-sm">
        <h1 className="text-3xl font-bold text-center text-blue-800 mb-8">TaskFlow</h1>
        <div className="space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3">
              {error}
            </div>
          )}
          <div className="space-y-2">
            <Label className="text-gray-700 font-semibold">Email</Label>
            <Input type="email" placeholder="youremail@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-full border-gray-200 px-5" />
          </div>
          <div className="space-y-2">
            <Label className="text-gray-700 font-semibold">Password</Label>
            <Input type="password" placeholder="password" value={password} onChange={(e) => setPassword(e.target.value)} className="rounded-full border-gray-200 px-5" />
          </div>
          <Button onClick={handleLogin} disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-full py-5 text-base font-semibold mt-2">
            {loading ? "Logging in..." : "Login"}
          </Button>
          <p className="text-center text-sm text-gray-400">
            Do not have an account?{" "}
            <Link href="/register" className="text-blue-600 hover:underline font-medium">Register</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
