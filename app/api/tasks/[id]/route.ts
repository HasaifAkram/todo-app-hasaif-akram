import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getTasksByUser, createTask } from "@/lib/tasks"
import { checkTaskLimit } from "@/lib/stripe-server"
import { headers } from "next/headers"

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }
    const tasks = await getTasksByUser(session.user.id)
    const formattedTasks = tasks.map((task) => ({
      id: task.id,
      title: task.title,
      description: task.description ?? "",
      dueDate: task.dueDate ? new Date(task.dueDate).toLocaleDateString("en-GB") : "",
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

    // Check subscription task limit
    const { allowed, limit, current } = await checkTaskLimit(session.user.id)
    if (!allowed) {
      return NextResponse.json(
        {
          message: `Task limit reached. Your plan allows ${limit} tasks. You have ${current}. Please upgrade to Pro for unlimited tasks.`,
          limitReached: true,
        },
        { status: 403 }
      )
    }

    const body = await req.json()
    const { title, description, dueDate } = body
    if (!title || title.trim() === "") {
      return NextResponse.json({ message: "Task title is required" }, { status: 400 })
    }
    const task = await createTask(session.user.id, { title, description, dueDate })
    return NextResponse.json(
      {
        message: "Task created successfully",
        task: {
          id: task.id,
          title: task.title,
          description: task.description ?? "",
          dueDate: task.dueDate ? new Date(task.dueDate).toLocaleDateString("en-GB") : "",
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("POST /api/tasks error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}