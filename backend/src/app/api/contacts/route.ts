import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, paginate } from "@/lib/middleware";
import { errorResponse, successResponse } from "@/lib/auth";

const contactSchema = z.object({
  type: z.enum(["lead", "client", "partner"]).default("lead"),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email().optional().nullable(),
  phone: z.string().optional().nullable(),
  cpf: z.string().optional().nullable(),
  source: z.string().optional().nullable(),
  status: z.string().default("new"),
  stage: z.string().default("awareness"),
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
  tags: z.array(z.string()).default([]),
});

export const OPTIONS = async () => new Response(null, { status: 204 });

export const GET = withAuth(async (req) => {
  try {
    const url = new URL(req.url);
    const { skip, take, page, limit } = paginate(url);
    const search = url.searchParams.get("search") || "";
    const status = url.searchParams.get("status") || "";
    const type = url.searchParams.get("type") || "";
    const sortBy = url.searchParams.get("sortBy") || "createdAt";
    const sortDir = (url.searchParams.get("sortDir") || "desc") as "asc" | "desc";

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { firstName: { contains: search } },
        { lastName: { contains: search } },
        { email: { contains: search } },
        { phone: { contains: search } },
      ];
    }
    if (status) where.status = status;
    if (type) where.type = type;

    const [contacts, total] = await Promise.all([
      prisma.contact.findMany({
        where,
        skip,
        take,
        orderBy: { [sortBy]: sortDir },
        include: {
          _count: { select: { deals: true, activities: true, appointments: true } },
        },
      }),
      prisma.contact.count({ where }),
    ]);

    return successResponse({
      data: contacts.map((c) => ({ ...c, tags: JSON.parse(c.tags) })),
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
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.message, 422);

    const { tags, birthday, ...data } = parsed.data;
    const contact = await prisma.contact.create({
      data: {
        ...data,
        tags: JSON.stringify(tags),
        birthday: birthday ? new Date(birthday) : null,
      },
    });

    return successResponse({ ...contact, tags: JSON.parse(contact.tags) }, 201);
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
});
