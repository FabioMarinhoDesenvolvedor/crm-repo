import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, paginate } from "@/lib/middleware";
import { errorResponse, successResponse } from "@/lib/auth";

const activitySchema = z.object({
  type: z.enum(["call", "email", "meeting", "visit", "note", "task", "whatsapp", "sms"]),
  title: z.string().min(1),
  description: z.string().optional().nullable(),
  outcome: z.string().optional().nullable(),
  duration: z.number().int().optional().nullable(),
  contactId: z.string().uuid().optional().nullable(),
  dealId: z.string().uuid().optional().nullable(),
});

export const OPTIONS = async () => new Response(null, { status: 204 });

export const GET = withAuth(async (req) => {
  try {
    const url = new URL(req.url);
    const { skip, take, page, limit } = paginate(url);
    const contactId = url.searchParams.get("contactId") || "";
    const dealId = url.searchParams.get("dealId") || "";

    const where: Record<string, unknown> = {};
    if (contactId) where.contactId = contactId;
    if (dealId) where.dealId = dealId;

    const [activities, total] = await Promise.all([
      prisma.activity.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: {
          contact: { select: { id: true, firstName: true, lastName: true } },
          deal: { select: { id: true, title: true } },
        },
      }),
      prisma.activity.count({ where }),
    ]);

    return successResponse({
      data: activities,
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
    const parsed = activitySchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.message, 422);

    const activity = await prisma.activity.create({
      data: parsed.data,
      include: {
        contact: { select: { id: true, firstName: true, lastName: true } },
        deal: { select: { id: true, title: true } },
      },
    });

    return successResponse(activity, 201);
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
});
