import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/middleware";
import { errorResponse, successResponse } from "@/lib/auth";

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  stage: z.string().optional(),
  value: z.number().positive().optional(),
  commission: z.number().optional().nullable(),
  probability: z.number().int().min(0).max(100).optional(),
  expectedCloseDate: z.string().optional().nullable(),
  closedAt: z.string().optional().nullable(),
  lostReason: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  propertyId: z.string().uuid().optional().nullable(),
});

export const OPTIONS = async () => new Response(null, { status: 204 });

export const GET = withAuth(async (_req, { params }) => {
  try {
    const deal = await prisma.deal.findUnique({
      where: { id: params?.id },
      include: {
        contact: true,
        property: true,
        activities: { orderBy: { createdAt: "desc" } },
        tasks: { orderBy: { dueDate: "asc" } },
      },
    });
    if (!deal) return errorResponse("Deal not found", 404);
    return successResponse(deal);
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
});

export const PUT = withAuth(async (req, { params }) => {
  try {
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.message, 422);

    const { expectedCloseDate, closedAt, ...data } = parsed.data;
    const deal = await prisma.deal.update({
      where: { id: params?.id },
      data: {
        ...data,
        ...(expectedCloseDate !== undefined && { expectedCloseDate: expectedCloseDate ? new Date(expectedCloseDate) : null }),
        ...(closedAt !== undefined && { closedAt: closedAt ? new Date(closedAt) : null }),
      },
      include: {
        contact: { select: { id: true, firstName: true, lastName: true } },
        property: { select: { id: true, title: true } },
      },
    });
    return successResponse(deal);
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
});

export const DELETE = withAuth(async (_req, { params }) => {
  try {
    await prisma.deal.delete({ where: { id: params?.id } });
    return successResponse({ message: "Deal deleted" });
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
});
