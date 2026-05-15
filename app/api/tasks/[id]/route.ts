import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { updateTask, deleteTask } from "@/lib/tasks"
import { headers } from "next/headers"

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }
    const body = await req.json()
    const { title, description, dueDate, status, priority } = body
    const task = await updateTask(params.id, session.user.id, { title, description, dueDate, status, priority })
    if (!task) {
      return NextResponse.json({ message: "Task not found" }, { status: 404 })
    }
    return NextResponse.json({
      message: "Task updated successfully",
      task: {
        id: task.id,
        title: task.title,
        description: task.description ?? "",
        dueDate: task.dueDate ? new Date(task.dueDate).toLocaleDateString("en-GB") : "",
        status: (task as any).status ?? "pending",
        priority: (task as any).priority ?? "medium",
      },
    })
  } catch (error) {
    console.error("PUT /api/tasks/[id] error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    })
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }
    const task = await deleteTask(params.id, session.user.id)
    if (!task) {
      return NextResponse.json({ message: "Task not found" }, { status: 404 })
    }
    return NextResponse.json({ message: "Task deleted successfully" })
  } catch (error) {
    console.error("DELETE /api/tasks/[id] error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}