"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import type { Task } from "@/lib/types"

interface AddTaskDialogProps {
  open: boolean
  onClose: () => void
  onAdd: (task: Omit<Task, "id">) => void
}

export default function AddTaskDialog({ open, onClose, onAdd }: AddTaskDialogProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [dueDate, setDueDate] = useState("")
  const [status, setStatus] = useState("pending")
  const [priority, setPriority] = useState("medium")

  const handleSave = () => {
    if (!title) return
    onAdd({ title, description, dueDate, status, priority })
    setTitle("")
    setDescription("")
    setDueDate("")
    setStatus("pending")
    setPriority("medium")
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white rounded-xl shadow-xl border border-gray-100">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-gray-800">Add New Task</DialogTitle>
          <p className="text-gray-400 text-sm">Fill in the details to create a new task</p>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label className="text-gray-700 font-medium">Task Title</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Enter task title" className="border-gray-200 rounded-lg" />
          </div>
          <div className="space-y-2">
            <Label className="text-gray-700 font-medium">Description</Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Enter description" className="border-gray-200 rounded-lg" />
          </div>
          <div className="space-y-2">
            <Label className="text-gray-700 font-medium">Due Date</Label>
            <Input value={dueDate} onChange={(e) => setDueDate(e.target.value)} type="date" className="border-gray-200 rounded-lg" />
          </div>
          <div className="space-y-2">
            <Label className="text-gray-700 font-medium">Status</Label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label className="text-gray-700 font-medium">Priority</Label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" onClick={onClose} className="border-gray-200 text-gray-600 hover:bg-gray-50 rounded-lg">Cancel</Button>
          <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm">Save Task</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}