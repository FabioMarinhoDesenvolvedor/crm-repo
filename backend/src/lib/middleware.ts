import { NextRequest, NextResponse } from "next/server";
import { getAuthUser, unauthorizedResponse } from "./auth";

type Handler = (req: NextRequest, context: { userId: string; params?: Record<string, string> }) => Promise<Response>;

export function withAuth(handler: Handler) {
  return async (req: NextRequest, { params }: { params?: Record<string, string> } = {}) => {
    if (req.method === "OPTIONS") {
      return new NextResponse(null, { status: 204 });
    }
    const user = await getAuthUser(req);
    if (!user || !user.sub) return unauthorizedResponse();
    return handler(req, { userId: user.sub as string, params });
  };
}

export function paginate(url: URL) {
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1"));
  const limit = Math.min(100, parseInt(url.searchParams.get("limit") || "20"));
  return { skip: (page - 1) * limit, take: limit, page, limit };
}
