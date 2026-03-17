"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSession, signOut } from "@/lib/auth-client"
import DashboardHeader from "@/components/dashboard/dashboard-header"
import TaskTable from "@/components/dashboard/task-table"
import AddTaskDialog from "@/components/dashboard/add-task-dialog"
import EditTaskDialog from "@/components/dashboard/edit-task-dialog"
import DeleteTaskDialog from "@/components/dashboard/delete-task-dialog"
import type { Task } from "@/lib/types"

export default function DashboardPage() {
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loadingTasks, setLoadingTasks] = useState(true)
  const [addOpen, setAddOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login")
    }
  }, [session, isPending, router])

  useEffect(() => {
    if (session) {
      fetchTasks()
    }
  }, [session])

  const fetchTasks = async () => {
    try {
      const res = await fetch("/api/tasks")
      const data = await res.json()
      setTasks(data.tasks || [])
    } catch (err) {
      console.error("Failed to fetch tasks:", err)
    } finally {
      setLoadingTasks(false)
    }
  }

  const handleAddTask = async (task: Omit<Task, "id">) => {
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(task),
      })
      const data = await res.json()
      if (res.ok) {
        setTasks([data.task, ...tasks])
        setAddOpen(false)
      }
    } catch (err) {
      console.error("Failed to add task:", err)
    }
  }

  const handleEditTask = async (updatedTask: Task) => {
    try {
      const res = await fetch(`/api/tasks/${updatedTask.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedTask),
      })
      const data = await res.json()
      if (res.ok) {
        setTasks(tasks.map((t) => (t.id === updatedTask.id ? data.task : t)))
        setEditOpen(false)
      }
    } catch (err) {
      console.error("Failed to edit task:", err)
    }
  }

  const handleDeleteTask = async () => {
    if (!selectedTask) return
    try {
      const res = await fetch(`/api/tasks/${selectedTask.id}`, {
        method: "DELETE",
      })
      if (res.ok) {
        setTasks(tasks.filter((t) => t.id !== selectedTask.id))
        setDeleteOpen(false)
        setSelectedTask(null)
      }
    } catch (err) {
      console.error("Failed to delete task:", err)
    }
  }

  const handleLogout = async () => {
    await signOut()
    router.push("/login")
  }

  if (isPending || loadingTasks) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-500 text-lg">Loading...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-8">
      <div className="w-full max-w-2xl">
        <DashboardHeader userName={session?.user?.name ?? "User"} />
        <TaskTable
          tasks={tasks}
          onAdd={() => setAddOpen(true)}
          onEdit={(task) => { setSelectedTask(task); setEditOpen(true) }}
          onDelete={(task) => { setSelectedTask(task); setDeleteOpen(true) }}
           onLogout={handleLogout}
        />
        <AddTaskDialog open={addOpen} onClose={() => setAddOpen(false)} onAdd={handleAddTask} />
        <EditTaskDialog open={editOpen} onClose={() => setEditOpen(false)} onEdit={handleEditTask} task={selectedTask} />
        <DeleteTaskDialog open={deleteOpen} onClose={() => setDeleteOpen(false)} onDelete={handleDeleteTask} />
      </div>
    </div>
  )
}