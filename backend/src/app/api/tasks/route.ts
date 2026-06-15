import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, paginate } from "@/lib/middleware";
import { errorResponse, successResponse } from "@/lib/auth";

const taskSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional().nullable(),
  status: z.enum(["pending", "in_progress", "completed", "cancelled"]).default("pending"),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  dueDate: z.string().optional().nullable(),
  contactId: z.string().uuid().optional().nullable(),
  propertyId: z.string().uuid().optional().nullable(),
  dealId: z.string().uuid().optional().nullable(),
});

export const OPTIONS = async () => new Response(null, { status: 204 });

export const GET = withAuth(async (req) => {
  try {
    const url = new URL(req.url);
    const { skip, take, page, limit } = paginate(url);
    const status = url.searchParams.get("status") || "";
    const priority = url.searchParams.get("priority") || "";
    const contactId = url.searchParams.get("contactId") || "";
    const dealId = url.searchParams.get("dealId") || "";

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (contactId) where.contactId = contactId;
    if (dealId) where.dealId = dealId;

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip,
        take,
        orderBy: [{ dueDate: "asc" }, { priority: "desc" }],
        include: {
          contact: { select: { id: true, firstName: true, lastName: true } },
          deal: { select: { id: true, title: true } },
        },
      }),
      prisma.task.count({ where }),
    ]);

    return successResponse({
      data: tasks,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
});

export const POST = withAuth(async (req) => {
  try {
    const body = await req.json();
    const parsed = taskSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.message, 422);

    const { dueDate, ...data } = parsed.data;
    const task = await prisma.task.create({
      data: { ...data, dueDate: dueDate ? new Date(dueDate) : null },
      include: {
        contact: { select: { id: true, firstName: true, lastName: true } },
        deal: { select: { id: true, title: true } },
      },
    });

    return successResponse(task, 201);
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
});
