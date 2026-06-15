import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/middleware";
import { errorResponse, successResponse } from "@/lib/auth";

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  type: z.enum(["apartment", "house", "commercial", "land", "rural"]).optional(),
  status: z.string().optional(),
  listingType: z.enum(["sale", "rent"]).optional(),
  price: z.number().positive().optional(),
  condoFee: z.number().optional().nullable(),
  iptu: z.number().optional().nullable(),
  address: z.string().optional(),
  neighborhood: z.string().optional().nullable(),
  city: z.string().optional(),
  state: z.string().optional(),
  zipCode: z.string().optional().nullable(),
  area: z.number().optional().nullable(),
  builtArea: z.number().optional().nullable(),
  bedrooms: z.number().int().optional().nullable(),
  bathrooms: z.number().int().optional().nullable(),
  parkingSpots: z.number().int().optional().nullable(),
  floor: z.number().int().optional().nullable(),
  totalFloors: z.number().int().optional().nullable(),
  yearBuilt: z.number().int().optional().nullable(),
  description: z.string().optional().nullable(),
  highlights: z.array(z.string()).optional(),
  images: z.array(z.string()).optional(),
  commission: z.number().optional().nullable(),
  ownerName: z.string().optional().nullable(),
  ownerPhone: z.string().optional().nullable(),
  ownerEmail: z.string().email().optional().nullable(),
  portalCode: z.string().optional().nullable(),
});

export const OPTIONS = async () => new Response(null, { status: 204 });

export const GET = withAuth(async (_req, { params }) => {
  try {
    const property = await prisma.property.findUnique({
      where: { id: params?.id },
      include: {
        deals: { include: { contact: true } },
        appointments: { include: { contact: true } },
        tasks: true,
      },
    });
    if (!property) return errorResponse("Property not found", 404);
    return successResponse({
      ...property,
      highlights: JSON.parse(property.highlights),
      images: JSON.parse(property.images),
    });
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

    const { highlights, images, ...data } = parsed.data;
    const property = await prisma.property.update({
      where: { id: params?.id },
      data: {
        ...data,
        ...(highlights !== undefined && { highlights: JSON.stringify(highlights) }),
        ...(images !== undefined && { images: JSON.stringify(images) }),
      },
    });
    return successResponse({
      ...property,
      highlights: JSON.parse(property.highlights),
      images: JSON.parse(property.images),
    });
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
});

export const DELETE = withAuth(async (_req, { params }) => {
  try {
    await prisma.property.delete({ where: { id: params?.id } });
    return successResponse({ message: "Property deleted" });
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
});
