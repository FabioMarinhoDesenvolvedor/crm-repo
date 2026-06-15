import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/middleware";
import { errorResponse, successResponse } from "@/lib/auth";

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  type: z.enum(["visit", "call", "meeting", "signing", "other"]).optional(),
  status: z.string().optional(),
  startAt: z.string().optional(),
  endAt: z.string().optional(),
  location: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  contactId: z.string().uuid().optional().nullable(),
  propertyId: z.string().uuid().optional().nullable(),
});

export const OPTIONS = async () => new Response(null, { status: 204 });

export const PUT = withAuth(async (req, { params }) => {
  try {
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.message, 422);

    const { startAt, endAt, ...data } = parsed.data;
    const appointment = await prisma.appointment.update({
      where: { id: params?.id },
      data: {
        ...data,
        ...(startAt && { startAt: new Date(startAt) }),
        ...(endAt && { endAt: new Date(endAt) }),
      },
      include: {
        contact: { select: { id: true, firstName: true, lastName: true } },
        property: { select: { id: true, title: true } },
      },
    });
    return successResponse(appointment);
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
});

export const DELETE = withAuth(async (_req, { params }) => {
  try {
    await prisma.appointment.delete({ where: { id: params?.id } });
    return successResponse({ message: "Appointment deleted" });
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
});
