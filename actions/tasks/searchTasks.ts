"use server"

import { prisma } from "@/lib/prisma"
import { auth } from "@/lib/auth"
import { headers } from "next/headers"

export async function searchTasks(query: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session) {
    throw new Error("Unauthorized")
  }

  const tasks = await prisma.task.findMany({
    where: {
      userId: session.user.id,
      OR: [
        {
          title: {
            contains: query,
            mode: "insensitive",
          },
        },
        {
          description: {
            contains: query,
            mode: "insensitive",
          },
        },
      ],
    },
    orderBy: {
      createdAt: "desc",
    },
  })

  return tasks.map((task: any) => ({
    id: task.id,
    title: task.title,
    description: task.description ?? "",
    dueDate: task.dueDate ? new Date(task.dueDate).toLocaleDateString("en-GB") : "",
    status: task.status ?? "pending",
    priority: task.priority ?? "medium",
  }))
}