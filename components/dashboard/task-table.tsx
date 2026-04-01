import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import type { Task } from "@/lib/types"

interface TaskTableProps {
  tasks: Task[]
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
  onAdd: () => void
  onLogout: () => void
}

export default function TaskTable({ tasks, onEdit, onDelete, onAdd, onLogout }: TaskTableProps) {
  return (
    <div className="bg-white rounded-2xl shadow-md border border-gray-100 overflow-hidden p-4">
      <div className="flex justify-end gap-2 mb-4">
        <Button
          onClick={onAdd}
          className="bg-blue-500 hover:bg-blue-600 text-white rounded-full px-5 text-sm"
        >
          Add Task
        </Button>
        <Button
          onClick={onLogout}
          className="bg-red-400 hover:bg-red-500 text-white rounded-full px-5 text-sm"
        >
          Logout
        </Button>
      </div>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent border-gray-100">
            <TableHead className="font-bold text-gray-700 text-sm">Task Title</TableHead>
            <TableHead className="font-bold text-gray-700 text-sm">Description</TableHead>
            <TableHead className="font-bold text-gray-700 text-sm">Due Date</TableHead>
            <TableHead className="font-bold text-gray-700 text-sm">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tasks.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="text-center py-10 text-gray-400">
                No tasks yet. Click "Add Task" to create one!
              </TableCell>
            </TableRow>
          ) : (
            tasks.map((task) => (
              <TableRow key={task.id} className="hover:bg-gray-50 transition-colors border-gray-100">
                <TableCell className="py-4 font-bold text-gray-800">{task.title}</TableCell>
                <TableCell className="py-4 text-gray-500 text-sm">{task.description}</TableCell>
                <TableCell className="py-4 text-gray-600 text-sm">{task.dueDate}</TableCell>
                <TableCell className="py-4">
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => onEdit(task)}
                      className="bg-blue-100 text-blue-500 hover:bg-blue-500 hover:text-white rounded-full px-4 text-xs transition-all"
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => onDelete(task)}
                      className="bg-red-100 text-red-500 hover:bg-red-500 hover:text-white rounded-full px-4 text-xs transition-all"
                    >
                      Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}