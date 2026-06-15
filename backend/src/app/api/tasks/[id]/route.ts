import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/middleware";
import { errorResponse, successResponse } from "@/lib/auth";

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  status: z.enum(["pending", "in_progress", "completed", "cancelled"]).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  dueDate: z.string().optional().nullable(),
  completedAt: z.string().optional().nullable(),
});

export const OPTIONS = async () => new Response(null, { status: 204 });

export const PUT = withAuth(async (req, { params }) => {
  try {
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.message, 422);

    const { dueDate, completedAt, ...data } = parsed.data;
    const task = await prisma.task.update({
      where: { id: params?.id },
      data: {
        ...data,
        ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
        ...(completedAt !== undefined && { completedAt: completedAt ? new Date(completedAt) : null }),
        ...(data.status === "completed" && !completedAt && { completedAt: new Date() }),
      },
    });
    return successResponse(task);
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
});

export const DELETE = withAuth(async (_req, { params }) => {
  try {
    await prisma.task.delete({ where: { id: params?.id } });
    return successResponse({ message: "Task deleted" });
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
});
