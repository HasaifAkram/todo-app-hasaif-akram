import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { updateTask, deleteTask } from "@/lib/tasks"
import { headers } from "next/headers"

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    const { id } = await params
    const body = await req.json()
    const { title, description, dueDate } = body
    const task = await updateTask(id, session.user.id, { title, description, dueDate })
    if (!task) return NextResponse.json({ message: "Task not found" }, { status: 404 })
    return NextResponse.json({
      message: "Task updated successfully",
      task: { id: task.id, title: task.title, description: task.description ?? "", dueDate: task.dueDate ? new Date(task.dueDate).toLocaleDateString("en-GB") : "" },
    })
  } catch (error) {
    console.error("PUT /api/tasks/[id] error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session) return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    const { id } = await params
    const task = await deleteTask(id, session.user.id)
    if (!task) return NextResponse.json({ message: "Task not found" }, { status: 404 })
    return NextResponse.json({ message: "Task deleted successfully" })
  } catch (error) {
    console.error("DELETE /api/tasks/[id] error:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}