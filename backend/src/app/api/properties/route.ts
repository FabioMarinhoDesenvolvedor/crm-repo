import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth, paginate } from "@/lib/middleware";
import { errorResponse, successResponse } from "@/lib/auth";

const propertySchema = z.object({
  title: z.string().min(1),
  type: z.enum(["apartment", "house", "commercial", "land", "rural"]),
  status: z.string().default("available"),
  listingType: z.enum(["sale", "rent"]),
  price: z.number().positive(),
  condoFee: z.number().optional().nullable(),
  iptu: z.number().optional().nullable(),
  address: z.string().min(1),
  neighborhood: z.string().optional().nullable(),
  city: z.string().min(1),
  state: z.string().min(1),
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
  highlights: z.array(z.string()).default([]),
  images: z.array(z.string()).default([]),
  commission: z.number().optional().nullable(),
  ownerName: z.string().optional().nullable(),
  ownerPhone: z.string().optional().nullable(),
  ownerEmail: z.string().email().optional().nullable(),
  portalCode: z.string().optional().nullable(),
});

export const OPTIONS = async () => new Response(null, { status: 204 });

export const GET = withAuth(async (req) => {
  try {
    const url = new URL(req.url);
    const { skip, take, page, limit } = paginate(url);
    const search = url.searchParams.get("search") || "";
    const type = url.searchParams.get("type") || "";
    const status = url.searchParams.get("status") || "";
    const listingType = url.searchParams.get("listingType") || "";

    const where: Record<string, unknown> = {};
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { address: { contains: search } },
        { neighborhood: { contains: search } },
        { city: { contains: search } },
      ];
    }
    if (type) where.type = type;
    if (status) where.status = status;
    if (listingType) where.listingType = listingType;

    const [properties, total] = await Promise.all([
      prisma.property.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: { _count: { select: { deals: true, appointments: true } } },
      }),
      prisma.property.count({ where }),
    ]);

    return successResponse({
      data: properties.map((p) => ({
        ...p,
        highlights: JSON.parse(p.highlights),
        images: JSON.parse(p.images),
      })),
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
    const parsed = propertySchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.message, 422);

    const { highlights, images, ...data } = parsed.data;
    const property = await prisma.property.create({
      data: { ...data, highlights: JSON.stringify(highlights), images: JSON.stringify(images) },
    });

    return successResponse(
      { ...property, highlights: JSON.parse(property.highlights), images: JSON.parse(property.images) },
      201
    );
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
});
