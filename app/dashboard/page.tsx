"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useSession, signOut } from "@/lib/auth-client"
import DashboardHeader from "@/components/dashboard/dashboard-header"
import AddTaskDialog from "@/components/dashboard/add-task-dialog"
import EditTaskDialog from "@/components/dashboard/edit-task-dialog"
import DeleteTaskDialog from "@/components/dashboard/delete-task-dialog"
import Filters from "@/components/tasks/Filters"
import SortDropdown from "@/components/tasks/SortDropdown"
import Pagination from "@/components/tasks/Pagination"
import { getTasks } from "@/actions/tasks/getTasks"
import type { Task } from "@/lib/types"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export default function DashboardPage() {
  const router = useRouter()
  const { data: session, isPending } = useSession()

  const [tasks, setTasks] = useState<Task[]>([])
  const [loadingTasks, setLoadingTasks] = useState(true)
  const [addOpen, setAddOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [error, setError] = useState("")

  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("")
  const [priority, setPriority] = useState("")
  const [sortBy, setSortBy] = useState("createdAt")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login")
    }
  }, [session, isPending, router])

  useEffect(() => {
    if (session) {
      fetchTasks()
    }
  }, [session, search, status, priority, sortBy, sortOrder, page])

  const fetchTasks = useCallback(async () => {
    try {
      setLoadingTasks(true)
      const result = await getTasks({
        search,
        status,
        priority,
        sortBy,
        sortOrder,
        page,
        limit: 10,
      })
      setTasks(result.tasks)
      setTotal(result.total)
      setTotalPages(result.totalPages)
    } catch (err) {
      console.error("Failed to fetch tasks:", err)
    } finally {
      setLoadingTasks(false)
    }
  }, [search, status, priority, sortBy, sortOrder, page])

  const handleAddTask = async (task: Omit<Task, "id">) => {
    try {
      setError("")
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(task),
      })
      const data = await res.json()
      if (res.status === 403) {
        setError(data.message)
        return
      }
      if (res.ok) {
        fetchTasks()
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
      if (res.ok) {
        fetchTasks()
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
        fetchTasks()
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

  const handleSearch = (query: string) => {
    setSearch(query)
    setPage(1)
  }

  const handleFilter = (newStatus: string, newPriority: string) => {
    setStatus(newStatus)
    setPriority(newPriority)
    setPage(1)
  }

  const handleSort = (newSortBy: string, newSortOrder: "asc" | "desc") => {
    setSortBy(newSortBy)
    setSortOrder(newSortOrder)
    setPage(1)
  }

  if (isPending) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-500 text-lg">Loading...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-8">
      <div className="w-full max-w-4xl">
        <DashboardHeader userName={session?.user?.name ?? "User"} onLogout={handleLogout} />
       {error && (
  <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-3 mb-4 flex items-center justify-between">
    <span>{error}</span>
    <Button
      onClick={() => router.push("/pricing")}
      className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1 rounded-full ml-4"
    >
      Upgrade to Pro
    </Button>
  </div>
)}
        <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden p-4">
         <div className="flex justify-end mb-2">
  <Button onClick={() => setAddOpen(true)} className="bg-blue-500 hover:bg-blue-600 text-white rounded-full px-5 text-sm">
    Add Task
  </Button>
</div>
<div className="flex flex-wrap gap-3 mb-4 items-center">
  <Filters onSearch={handleSearch} onFilter={handleFilter} />
  <SortDropdown onSort={handleSort} />
</div>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-gray-100">
                <TableHead className="font-bold text-gray-700 text-sm">Task Title</TableHead>
                <TableHead className="font-bold text-gray-700 text-sm">Description</TableHead>
                <TableHead className="font-bold text-gray-700 text-sm">Due Date</TableHead>
                <TableHead className="font-bold text-gray-700 text-sm">Status</TableHead>
                <TableHead className="font-bold text-gray-700 text-sm">Priority</TableHead>
                <TableHead className="font-bold text-gray-700 text-sm">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loadingTasks ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-gray-400">
                    Loading tasks...
                  </TableCell>
                </TableRow>
              ) : tasks.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-gray-400">
                    No tasks found.
                  </TableCell>
                </TableRow>
              ) : (
                tasks.map((task) => (
                  <TableRow key={task.id} className="hover:bg-gray-50 transition-colors border-gray-100">
                    <TableCell className="py-4 font-bold text-gray-800">{task.title}</TableCell>
                    <TableCell className="py-4 text-gray-500 text-sm">{task.description}</TableCell>
                    <TableCell className="py-4 text-gray-600 text-sm">{task.dueDate}</TableCell>
                    <TableCell className="py-4">
                      <span className={`text-xs px-2 py-1 rounded-full ${task.status === "completed" ? "bg-green-100 text-green-600" : "bg-yellow-100 text-yellow-600"}`}>
                        {task.status}
                      </span>
                    </TableCell>
                    <TableCell className="py-4">
                      <span className={`text-xs px-2 py-1 rounded-full ${task.priority === "high" ? "bg-red-100 text-red-600" : task.priority === "medium" ? "bg-orange-100 text-orange-600" : "bg-blue-100 text-blue-600"}`}>
                        {task.priority}
                      </span>
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => { setSelectedTask(task); setEditOpen(true) }} className="bg-blue-100 text-blue-500 hover:bg-blue-500 hover:text-white rounded-full px-4 text-xs transition-all">
                          Edit
                        </Button>
                        <Button size="sm" onClick={() => { setSelectedTask(task); setDeleteOpen(true) }} className="bg-red-100 text-red-500 hover:bg-red-500 hover:text-white rounded-full px-4 text-xs transition-all">
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
          <Pagination page={page} totalPages={totalPages} total={total} onPageChange={setPage} />
        </div>
        <AddTaskDialog open={addOpen} onClose={() => setAddOpen(false)} onAdd={handleAddTask} />
        <EditTaskDialog open={editOpen} onClose={() => setEditOpen(false)} onEdit={handleEditTask} task={selectedTask} />
        <DeleteTaskDialog open={deleteOpen} onClose={() => setDeleteOpen(false)} onDelete={handleDeleteTask} />
      </div>
    </div>
  )
}