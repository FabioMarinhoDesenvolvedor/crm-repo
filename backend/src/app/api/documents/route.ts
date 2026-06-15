import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, paginate } from "@/lib/middleware";
import { errorResponse, successResponse } from "@/lib/auth";

const docSchema = z.object({
  name: z.string().min(1),
  type: z.enum(["contract", "proposal", "id", "property_doc", "other"]),
  status: z.enum(["draft", "sent", "signed", "archived"]).default("draft"),
  url: z.string().url(),
  size: z.number().int().optional().nullable(),
  contactId: z.string().uuid().optional().nullable(),
});

export const OPTIONS = async () => new Response(null, { status: 204 });

export const GET = withAuth(async (req) => {
  try {
    const url = new URL(req.url);
    const { skip, take, page, limit } = paginate(url);
    const contactId = url.searchParams.get("contactId") || "";

    const where: Record<string, unknown> = {};
    if (contactId) where.contactId = contactId;

    const [documents, total] = await Promise.all([
      prisma.document.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: { contact: { select: { id: true, firstName: true, lastName: true } } },
      }),
      prisma.document.count({ where }),
    ]);

    return successResponse({
      data: documents,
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
    const parsed = docSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.message, 422);

    const document = await prisma.document.create({ data: parsed.data });
    return successResponse(document, 201);
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
});
