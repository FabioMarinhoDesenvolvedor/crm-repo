import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, paginate } from "@/lib/middleware";
import { errorResponse, successResponse } from "@/lib/auth";

const dealSchema = z.object({
  title: z.string().min(1),
  stage: z.string().default("prospecting"),
  value: z.number().positive(),
  commission: z.number().optional().nullable(),
  probability: z.number().int().min(0).max(100).default(50),
  expectedCloseDate: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  contactId: z.string().uuid(),
  propertyId: z.string().uuid().optional().nullable(),
});

export const OPTIONS = async () => new Response(null, { status: 204 });

export const GET = withAuth(async (req) => {
  try {
    const url = new URL(req.url);
    const { skip, take, page, limit } = paginate(url);
    const stage = url.searchParams.get("stage") || "";

    const where: Record<string, unknown> = {};
    if (stage) where.stage = stage;

    const [deals, total] = await Promise.all([
      prisma.deal.findMany({
        where,
        skip,
        take,
        orderBy: { updatedAt: "desc" },
        include: {
          contact: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
          property: { select: { id: true, title: true, type: true, price: true, city: true } },
          _count: { select: { activities: true, tasks: true } },
        },
      }),
      prisma.deal.count({ where }),
    ]);

    return successResponse({
      data: deals,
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
    const parsed = dealSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.message, 422);

    const { expectedCloseDate, ...data } = parsed.data;
    const deal = await prisma.deal.create({
      data: {
        ...data,
        expectedCloseDate: expectedCloseDate ? new Date(expectedCloseDate) : null,
      },
      include: {
        contact: { select: { id: true, firstName: true, lastName: true } },
        property: { select: { id: true, title: true } },
      },
    });

    return successResponse(deal, 201);
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
});
