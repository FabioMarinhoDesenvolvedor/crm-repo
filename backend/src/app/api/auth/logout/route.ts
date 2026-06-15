export async function OPTIONS() {
  return new Response(null, { status: 204 });
}

export async function POST() {
  return Response.json({ message: "Logged out" }, { status: 200 });
}
