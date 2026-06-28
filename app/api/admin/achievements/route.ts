import { NextResponse } from "next/server";
import { requireAdminAccess, writeAdminAuditLog } from "@/lib/server/admin";
import { privateApiHeaders, readPagination } from "@/lib/server/pagination";
import type { Database, Json } from "@/lib/supabase/types";

type AchievementPayload = {
  id?: unknown;
  title?: unknown;
  description?: unknown;
  rarity?: unknown;
  active?: unknown;
  requirement_type?: unknown;
  requirement_value?: unknown;
  game_id?: unknown;
  metadata?: unknown;
};

const allowedRequirements = new Set([
  "first_win",
  "win_count",
  "game_win_count",
  "match_count",
  "game_match_count",
  "score_at_least",
  "score_at_most",
  "level_at_least",
  "inventory_count",
  "new_record",
]);

function parseAchievement(body: AchievementPayload, includeId: boolean) {
  const id = typeof body.id === "string" ? body.id.trim() : "";
  const requirementType = typeof body.requirement_type === "string" && allowedRequirements.has(body.requirement_type)
    ? body.requirement_type
    : undefined;

  return {
    ...(includeId && id ? { id } : {}),
    ...(typeof body.title === "string" ? { title: body.title.trim() } : {}),
    ...(typeof body.description === "string" ? { description: body.description.trim() } : {}),
    ...(typeof body.rarity === "string" ? { rarity: body.rarity.trim() } : {}),
    ...(typeof body.active === "boolean" ? { active: body.active } : {}),
    ...(requirementType ? { requirement_type: requirementType } : {}),
    ...(typeof body.requirement_value === "number" ? { requirement_value: Math.max(1, Math.round(body.requirement_value)) } : {}),
    ...(typeof body.game_id === "string" ? { game_id: body.game_id.trim() || null } : {}),
    ...(body.game_id === null ? { game_id: null } : {}),
    ...(body.metadata && typeof body.metadata === "object" ? { metadata: JSON.parse(JSON.stringify(body.metadata)) as Json } : {}),
  };
}

export async function GET(request: Request) {
  const access = await requireAdminAccess();
  if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });
  const { page, pageSize, from, to } = readPagination(request);

  const { data, error, count } = await access.admin
    .from("achievements")
    .select("id,title,description,rarity,active,requirement_type,requirement_value,game_id,metadata,updated_at", { count: "exact" })
    .order("created_at", { ascending: true })
    .range(from, to);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(
    { rows: data ?? [], total: count ?? 0, page, pageSize },
    { headers: privateApiHeaders() }
  );
}

export async function POST(request: Request) {
  const access = await requireAdminAccess();
  if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });

  const body = await request.json().catch(() => null) as AchievementPayload | null;
  const insert = body ? parseAchievement(body, true) : null;
  if (!insert || !("id" in insert) || !("title" in insert) || !("description" in insert) || !("rarity" in insert)) {
    return NextResponse.json({ error: "Dados obrigatórios ausentes." }, { status: 400 });
  }

  const { data, error } = await access.admin
    .from("achievements")
    .insert(insert as Database["public"]["Tables"]["achievements"]["Insert"])
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await writeAdminAuditLog(access.admin, access.user.id, "create", "achievement", data.id, insert);
  return NextResponse.json({ row: data });
}

export async function PATCH(request: Request) {
  const access = await requireAdminAccess();
  if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });

  const body = await request.json().catch(() => null) as AchievementPayload | null;
  if (!body || typeof body.id !== "string") return NextResponse.json({ error: "Conquista inválida." }, { status: 400 });

  const update = parseAchievement(body, false) as Database["public"]["Tables"]["achievements"]["Update"];
  const { data, error } = await access.admin.from("achievements").update(update).eq("id", body.id).select("*").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await writeAdminAuditLog(access.admin, access.user.id, "update", "achievement", body.id, update);
  return NextResponse.json({ row: data });
}
