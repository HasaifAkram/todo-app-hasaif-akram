import { prisma } from "./prisma"

export async function getTasksByUser(userId: string) {
  return await prisma.task.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  })
}

export async function createTask(userId: string, data: { title: string; description?: string; dueDate?: string }) {
  return await prisma.task.create({
    data: {
      title: data.title,
      description: data.description ?? null,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      userId,
    },
  })
}

export async function updateTask(taskId: string, userId: string, data: { title?: string; description?: string; dueDate?: string }) {
  const task = await prisma.task.findFirst({ where: { id: taskId, userId } })
  if (!task) return null
  return await prisma.task.update({
    where: { id: task.id },
    data: {
      title: data.title,
      description: data.description,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
    },
  })
}

export async function deleteTask(taskId: string, userId: string) {
  const task = await prisma.task.findFirst({ where: { id: taskId, userId } })
  if (!task) return null
  return await prisma.task.delete({ where: { id: task.id } })
}