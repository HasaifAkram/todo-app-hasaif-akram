import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"

export default function RegisterForm() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white rounded-3xl shadow-lg p-10 w-full max-w-sm">
        <h1 className="text-3xl font-bold text-center text-blue-800 mb-8">TaskFlow</h1>
        <div className="space-y-5">
          <div className="space-y-2">
            <Label className="text-gray-700 font-semibold">Full Name</Label>
            <Input
              type="text"
              placeholder="Enter your full name"
              className="rounded-full border-gray-200 px-5"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-gray-700 font-semibold">Email</Label>
            <Input
              type="email"
              placeholder="youremail@example.com"
              className="rounded-full border-gray-200 px-5"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-gray-700 font-semibold">Password</Label>
            <Input
              type="password"
              placeholder="••••••••••"
              className="rounded-full border-gray-200 px-5"
            />
          </div>
          <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-full py-5 text-base font-semibold mt-2">
            Create Account
          </Button>
          <p className="text-center text-sm text-gray-400">
            Already have an account?{" "}
            <Link href="/login" className="text-blue-600 hover:underline font-medium">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}