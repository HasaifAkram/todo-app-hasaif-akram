"use client"

import { useState } from "react"

interface SortDropdownProps {
  onSort: (sortBy: string, sortOrder: "asc" | "desc") => void
}

export default function SortDropdown({ onSort }: SortDropdownProps) {
  const [sortBy, setSortBy] = useState("createdAt")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")

  const handleSort = (newSortBy: string, newSortOrder: "asc" | "desc") => {
    onSort(newSortBy, newSortOrder)
  }

  return (
    <div className="flex gap-3 mb-4">
      <select
        value={sortBy}
        onChange={(e) => { setSortBy(e.target.value); handleSort(e.target.value, sortOrder) }}
        className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
      >
        <option value="createdAt">Created Date</option>
        <option value="dueDate">Due Date</option>
        <option value="priority">Priority</option>
        <option value="title">Alphabetical</option>
      </select>
      <select
        value={sortOrder}
        onChange={(e) => { setSortOrder(e.target.value as "asc" | "desc"); handleSort(sortBy, e.target.value as "asc" | "desc") }}
        className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
      >
        <option value="desc">Descending</option>
        <option value="asc">Ascending</option>
      </select>
    </div>
  )
}