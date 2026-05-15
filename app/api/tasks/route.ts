import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { createTask } from "@/lib/tasks"
import { prisma } from "@/lib/prisma"
import { headers } from "next/headers"

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }
    const tasks = await (prisma.task as any).findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    })
    const formattedTasks = tasks.map((task: any) => ({
      id: task.id,
      title: task.title,
      description: task.description ?? "",
      dueDate: task.dueDate ? new Date(task.dueDate).toLocaleDateString("en-GB") : "",
      status: task.status ?? "pending",
      priority: task.priority ?? "medium",
    }))
    return NextResponse.json({ tasks: formattedTasks })
  } catch (error) {
    console.error("GET /api/tasks error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    // Check task limit for free users
    const user = await (prisma.user as any).findUnique({
      where: { id: session.user.id }
    })

    if (!user?.subscriptionPlan || user.subscriptionPlan === "free") {
      const taskCount = await prisma.task.count({
        where: { userId: session.user.id }
      })
      if (taskCount >= 5) {
        return NextResponse.json(
          { message: "Free plan limit reached. Upgrade to Pro to add more tasks." },
          { status: 403 }
        )
      }
    }

    const body = await req.json()
    const { title, description, dueDate, status, priority } = body
    if (!title || title.trim() === "") {
      return NextResponse.json({ message: "Task title is required" }, { status: 400 })
    }
    const task = await createTask(session.user.id, { title, description, dueDate, status, priority })
    return NextResponse.json({
      message: "Task created successfully",
      task: {
        id: task.id,
        title: task.title,
        description: task.description ?? "",
        dueDate: task.dueDate ? new Date(task.dueDate).toLocaleDateString("en-GB") : "",
        status: (task as any).status ?? "pending",
        priority: (task as any).priority ?? "medium",
      },
    }, { status: 201 })
  } catch (error) {
    console.error("POST /api/tasks error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}