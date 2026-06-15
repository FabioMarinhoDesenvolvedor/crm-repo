import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/middleware";
import { errorResponse, successResponse } from "@/lib/auth";

const updateSchema = z.object({
  type: z.enum(["lead", "client", "partner"]).optional(),
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  email: z.string().email().optional().nullable(),
  phone: z.string().optional().nullable(),
  cpf: z.string().optional().nullable(),
  source: z.string().optional().nullable(),
  status: z.string().optional(),
  stage: z.string().optional(),
  notes: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
  zipCode: z.string().optional().nullable(),
  birthday: z.string().optional().nullable(),
  occupation: z.string().optional().nullable(),
  income: z.number().optional().nullable(),
  budget: z.number().optional().nullable(),
  propertyInterest: z.string().optional().nullable(),
  tags: z.array(z.string()).optional(),
});

export const OPTIONS = async () => new Response(null, { status: 204 });

export const GET = withAuth(async (_req, { params }) => {
  try {
    const contact = await prisma.contact.findUnique({
      where: { id: params?.id },
      include: {
        deals: { include: { property: true } },
        activities: { orderBy: { createdAt: "desc" }, take: 20 },
        appointments: { orderBy: { startAt: "asc" } },
        tasks: { orderBy: { dueDate: "asc" } },
        documents: true,
      },
    });
    if (!contact) return errorResponse("Contact not found", 404);
    return successResponse({ ...contact, tags: JSON.parse(contact.tags) });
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

    const { tags, birthday, ...data } = parsed.data;
    const contact = await prisma.contact.update({
      where: { id: params?.id },
      data: {
        ...data,
        ...(tags !== undefined && { tags: JSON.stringify(tags) }),
        ...(birthday !== undefined && { birthday: birthday ? new Date(birthday) : null }),
      },
    });
    return successResponse({ ...contact, tags: JSON.parse(contact.tags) });
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
});

export const DELETE = withAuth(async (_req, { params }) => {
  try {
    await prisma.contact.delete({ where: { id: params?.id } });
    return successResponse({ message: "Contact deleted" });
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
});
