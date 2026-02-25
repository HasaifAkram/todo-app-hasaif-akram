"use client"

import { useState } from "react"
import DashboardHeader from "@/components/dashboard/dashboard-header"
import TaskTable from "@/components/dashboard/task-table"
import AddTaskDialog from "@/components/dashboard/add-task-dialog"
import EditTaskDialog from "@/components/dashboard/edit-task-dialog"
import DeleteTaskDialog from "@/components/dashboard/delete-task-dialog"
import type { Task } from "@/lib/types"

export default function DashboardPage() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, title: "Grocery Shopping", description: "Buy milk, eggs, bread", dueDate: "2024-07-20" },
    { id: 2, title: "Project Proposal", description: "Draft presentation for client", dueDate: "2024-07-25" },
    { id: 3, title: "Gym Workout", description: "Full body routine", dueDate: "2024-07-19" },
  ])
  const [addOpen, setAddOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)

  const handleAddTask = (task: Omit<Task, "id">) => {
    setTasks([...tasks, { ...task, id: Date.now() }])
    setAddOpen(false)
  }

  const handleEditTask = (updatedTask: Task) => {
    setTasks(tasks.map(t => t.id === updatedTask.id ? updatedTask : t))
    setEditOpen(false)
  }

  const handleDeleteTask = () => {
    if (selectedTask) {
      setTasks(tasks.filter(t => t.id !== selectedTask.id))
      setDeleteOpen(false)
      setSelectedTask(null)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-8">
      <div className="w-full max-w-2xl">
        <DashboardHeader />
        <TaskTable
          tasks={tasks}
          onAdd={() => setAddOpen(true)}
          onEdit={(task) => { setSelectedTask(task); setEditOpen(true) }}
          onDelete={(task) => { setSelectedTask(task); setDeleteOpen(true) }}
        />
        <AddTaskDialog open={addOpen} onClose={() => setAddOpen(false)} onAdd={handleAddTask} />
        <EditTaskDialog open={editOpen} onClose={() => setEditOpen(false)} onEdit={handleEditTask} task={selectedTask} />
        <DeleteTaskDialog open={deleteOpen} onClose={() => setDeleteOpen(false)} onDelete={handleDeleteTask} />
      </div>
    </div>
  )
}