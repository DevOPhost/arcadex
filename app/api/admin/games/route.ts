import { NextResponse } from "next/server";
import { requireAdminAccess, writeAdminAuditLog } from "@/lib/server/admin";
import { privateApiHeaders, readPagination } from "@/lib/server/pagination";
import type { Database } from "@/lib/supabase/types";

type GamePatchPayload = {
  id?: unknown;
  name?: unknown;
  category?: unknown;
  record_mode?: unknown;
  record_unit?: unknown;
  active?: unknown;
};

export async function GET(request: Request) {
  const access = await requireAdminAccess();
  if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });
  const { page, pageSize, from, to } = readPagination(request);

  const { data, error, count } = await access.admin
    .from("games")
    .select("id,name,category,record_mode,record_unit,active,updated_at", { count: "exact" })
    .order("name", { ascending: true })
    .range(from, to);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(
    { rows: data ?? [], total: count ?? 0, page, pageSize },
    { headers: privateApiHeaders() }
  );
}

export async function PATCH(request: Request) {
  const access = await requireAdminAccess();
  if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });

  const body = await request.json().catch(() => null) as GamePatchPayload | null;
  if (!body || typeof body.id !== "string") {
    return NextResponse.json({ error: "Jogo inválido." }, { status: 400 });
  }

  const update = {
    ...(typeof body.name === "string" ? { name: body.name } : {}),
    ...(typeof body.category === "string" ? { category: body.category } : {}),
    ...(body.record_mode === "max" || body.record_mode === "min" ? { record_mode: body.record_mode } : {}),
    ...(typeof body.record_unit === "string" ? { record_unit: body.record_unit } : {}),
    ...(typeof body.active === "boolean" ? { active: body.active } : {}),
  } as Database["public"]["Tables"]["games"]["Update"];

  const { data, error } = await access.admin
    .from("games")
    .update(update)
    .eq("id", body.id)
    .select("id,name,category,record_mode,record_unit,active,updated_at")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await writeAdminAuditLog(access.admin, access.user.id, "update", "game", body.id, update);
  return NextResponse.json({ row: data });
}
