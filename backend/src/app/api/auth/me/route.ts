import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser, unauthorizedResponse, successResponse, errorResponse } from "@/lib/auth";

export async function OPTIONS() {
  return new Response(null, { status: 204 });
}

export async function GET(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user?.sub) return unauthorizedResponse();

  try {
    const dbUser = await prisma.user.findUnique({
      where: { id: user.sub as string },
      select: { id: true, email: true, name: true, avatar: true, createdAt: true },
    });
    if (!dbUser) return unauthorizedResponse();
    return successResponse(dbUser);
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
}

export async function PUT(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user?.sub) return unauthorizedResponse();

  try {
    const { name, avatar } = await req.json();
    const updated = await prisma.user.update({
      where: { id: user.sub as string },
      data: { name, avatar },
      select: { id: true, email: true, name: true, avatar: true },
    });
    return successResponse(updated);
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
}
