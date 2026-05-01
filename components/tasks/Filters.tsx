"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface FiltersProps {
  onSearch: (query: string) => void
  onFilter: (status: string, priority: string) => void
}

export default function Filters({ onSearch, onFilter }: FiltersProps) {
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("")
  const [priority, setPriority] = useState("")

  const handleSearch = (value: string) => {
    setSearch(value)
    onSearch(value)
  }

  const handleFilter = (newStatus: string, newPriority: string) => {
    onFilter(newStatus, newPriority)
  }

  return (
    <div className="flex flex-wrap gap-3 mb-4">
      <Input
        placeholder="Search tasks..."
        value={search}
        onChange={(e) => handleSearch(e.target.value)}
        className="max-w-xs"
      />
      <select
        value={status}
        onChange={(e) => { setStatus(e.target.value); handleFilter(e.target.value, priority) }}
        className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
      >
        <option value="">All Status</option>
        <option value="pending">Pending</option>
        <option value="completed">Completed</option>
      </select>
      <select
        value={priority}
        onChange={(e) => { setPriority(e.target.value); handleFilter(status, e.target.value) }}
        className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
      >
        <option value="">All Priority</option>
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>
      <Button
        variant="outline"
        onClick={() => { setSearch(""); setStatus(""); setPriority(""); onSearch(""); onFilter("", "") }}
        className="text-sm"
      >
        Clear
      </Button>
    </div>
  )
}