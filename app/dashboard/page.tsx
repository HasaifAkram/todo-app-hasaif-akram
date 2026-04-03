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
  const [limitError, setLimitError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login")
    }
  }, [session, isPending, router])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get("success") === "true") {
      setSuccessMessage("🎉 Subscription activated! Enjoy your new plan.")
      window.history.replaceState({}, "", "/dashboard")
    }
    if (params.get("canceled") === "true") {
      setLimitError("Checkout was canceled. You have not been charged.")
      window.history.replaceState({}, "", "/dashboard")
    }
  }, [])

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
      if (res.status === 403 && data.limitReached) {
        setAddOpen(false)
        setTimeout(() => setLimitError(data.message), 100)
        return
      }
      if (res.ok) {
        setTasks([data.task, ...tasks])
        setAddOpen(false)
        setLimitError(null)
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

        {/* Success Banner */}
        {successMessage && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-xl text-green-700 text-sm flex justify-between items-center">
            <span>{successMessage}</span>
            <button onClick={() => setSuccessMessage(null)} className="text-green-400 hover:text-green-600 ml-4">✕</button>
          </div>
        )}

        {/* Limit Error Banner */}
        {limitError && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex justify-between items-center">
            <span>{limitError}</span>
            <div className="flex items-center gap-2 ml-4">
              <a href="/pricing" className="bg-blue-500 hover:bg-blue-600 text-white text-xs px-3 py-1 rounded-full">
                Upgrade
              </a>
              <button onClick={() => setLimitError(null)} className="text-red-400 hover:text-red-600">✕</button>
            </div>
          </div>
        )}

        {/* Upgrade Banner */}
        <div className="mb-4 p-3 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-between">
          <p className="text-sm text-blue-700">
            🚀 Free plan: limited to <strong>5 tasks</strong>. Upgrade for unlimited access.
          </p>
          <a href="/pricing" className="text-xs bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-full ml-4 whitespace-nowrap">
            View Plans
          </a>
        </div>

        <TaskTable
          tasks={tasks}
          onAdd={() => { setLimitError(null); setAddOpen(true) }}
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