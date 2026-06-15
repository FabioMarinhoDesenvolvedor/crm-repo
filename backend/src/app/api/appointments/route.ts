import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, paginate } from "@/lib/middleware";
import { errorResponse, successResponse } from "@/lib/auth";

const appointmentSchema = z.object({
  title: z.string().min(1),
  type: z.enum(["visit", "call", "meeting", "signing", "other"]).default("visit"),
  status: z.string().default("scheduled"),
  startAt: z.string(),
  endAt: z.string(),
  location: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  contactId: z.string().uuid().optional().nullable(),
  propertyId: z.string().uuid().optional().nullable(),
});

export const OPTIONS = async () => new Response(null, { status: 204 });

export const GET = withAuth(async (req) => {
  try {
    const url = new URL(req.url);
    const { skip, take, page, limit } = paginate(url);
    const from = url.searchParams.get("from");
    const to = url.searchParams.get("to");
    const status = url.searchParams.get("status") || "";

    const where: Record<string, unknown> = {};
    if (from || to) {
      where.startAt = {
        ...(from && { gte: new Date(from) }),
        ...(to && { lte: new Date(to) }),
      };
    }
    if (status) where.status = status;

    const [appointments, total] = await Promise.all([
      prisma.appointment.findMany({
        where,
        skip,
        take,
        orderBy: { startAt: "asc" },
        include: {
          contact: { select: { id: true, firstName: true, lastName: true, phone: true } },
          property: { select: { id: true, title: true, address: true, city: true } },
        },
      }),
      prisma.appointment.count({ where }),
    ]);

    return successResponse({
      data: appointments,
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
    const parsed = appointmentSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.message, 422);

    const { startAt, endAt, ...data } = parsed.data;
    const appointment = await prisma.appointment.create({
      data: { ...data, startAt: new Date(startAt), endAt: new Date(endAt) },
      include: {
        contact: { select: { id: true, firstName: true, lastName: true } },
        property: { select: { id: true, title: true } },
      },
    });

    return successResponse(appointment, 201);
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
});
