import { NextResponse } from "next/server";
import { requireAdminAccess } from "@/lib/server/admin";
import { privateApiHeaders } from "@/lib/server/pagination";

export async function GET() {
  const access = await requireAdminAccess();
  if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });

  const startedAt = performance.now();
  const { data, error } = await access.admin.rpc("get_admin_overview");
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json(data ?? {}, {
    headers: {
      ...privateApiHeaders(10),
      "Server-Timing": `db;dur=${(performance.now() - startedAt).toFixed(1)}`,
    },
  });
}
