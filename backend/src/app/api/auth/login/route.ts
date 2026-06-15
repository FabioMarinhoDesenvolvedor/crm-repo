import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { signToken, errorResponse, successResponse } from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function OPTIONS() {
  return new Response(null, { status: 204 });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse("Invalid credentials format", 400);
    }

    const { email, password } = parsed.data;
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });

    if (!user) return errorResponse("Invalid email or password", 401);

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return errorResponse("Invalid email or password", 401);

    const token = await signToken({ sub: user.id, email: user.email, name: user.name });

    const response = successResponse({
      token,
      user: { id: user.id, email: user.email, name: user.name, avatar: user.avatar },
    });

    return response;
  } catch (e) {
    console.error(e);
    return errorResponse("Internal server error", 500);
  }
}
