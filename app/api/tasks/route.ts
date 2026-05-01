import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getTasksByUser, createTask } from "@/lib/tasks"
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
      },
    }, { status: 201 })
  } catch (error) {
    console.error("POST /api/tasks error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
