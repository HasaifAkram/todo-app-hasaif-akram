import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"

interface DeleteTaskDialogProps {
  open: boolean
  onClose: () => void
  onDelete: () => void
}

export default function DeleteTaskDialog({ open, onClose, onDelete }: DeleteTaskDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white rounded-xl shadow-xl border border-gray-100">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-gray-800">Delete Task</DialogTitle>
        </DialogHeader>
        <div className="py-2">
          <div className="bg-red-50 border border-red-100 rounded-lg p-4">
            <p className="text-red-600 text-sm font-medium">
              ⚠️ Are you sure you want to delete this task?
            </p>
            <p className="text-red-400 text-xs mt-1">
              This action cannot be undone.
            </p>
          </div>
        </div>
        <DialogFooter className="gap-2 pt-2">
          <Button variant="outline" onClick={onClose} className="border-gray-200 text-gray-600 hover:bg-gray-50 rounded-lg">Cancel</Button>
          <Button onClick={onDelete} className="bg-red-500 hover:bg-red-600 text-white rounded-lg shadow-sm">Delete</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}