import { prisma } from "./prisma"

export async function getTasksByUser(userId: string) {
  return await prisma.task.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  })
}

export async function createTask(
  userId: string,
  data: { title: string; description?: string; dueDate?: string; status?: string; priority?: string }
) {
  return await (prisma.task as any).create({
    data: {
      title: data.title,
      description: data.description ?? null,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      status: data.status ?? "pending",
      priority: data.priority ?? "medium",
      userId,
    },
  })
}

export async function updateTask(
  taskId: string,
  userId: string,
  data: { title?: string; description?: string; dueDate?: string; status?: string; priority?: string }
) {
  const task = await prisma.task.findFirst({ where: { id: taskId, userId } })
  if (!task) return null
  return await (prisma.task as any).update({
    where: { id: task.id },
    data: {
      title: data.title,
      description: data.description,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      status: data.status,
      priority: data.priority,
    },
  })
}

export async function deleteTask(taskId: string, userId: string) {
  const task = await prisma.task.findFirst({ where: { id: taskId, userId } })
  if (!task) return null
  return await prisma.task.delete({ where: { id: task.id } })
}