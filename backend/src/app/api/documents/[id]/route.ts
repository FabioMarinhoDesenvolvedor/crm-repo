import { NextRequest } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { withAuth } from "@/lib/middleware";
import { errorResponse, successResponse } from "@/lib/auth";

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  status: z.enum(["draft", "sent", "signed", "archived"]).optional(),
});

export const OPTIONS = async () => new Response(null, { status: 204 });

export const PUT = withAuth(async (req, { params }) => {
  try {
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) return errorResponse(parsed.error.message, 422);
    const document = await prisma.document.update({ where: { id: params?.id }, data: parsed.data });
    return successResponse(document);
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
});

export const DELETE = withAuth(async (_req, { params }) => {
  try {
    await prisma.document.delete({ where: { id: params?.id } });
    return successResponse({ message: "Document deleted" });
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
});
