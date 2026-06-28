import { NextResponse } from "next/server";
import { requireAdminAccess, writeAdminAuditLog } from "@/lib/server/admin";
import { privateApiHeaders, readPagination } from "@/lib/server/pagination";
import type { Database, Json } from "@/lib/supabase/types";

type MissionPayload = {
  id?: unknown;
  title?: unknown;
  description?: unknown;
  frequency?: unknown;
  requirement_type?: unknown;
  target_value?: unknown;
  reward_xp?: unknown;
  reward_x_coins?: unknown;
  game_id?: unknown;
  active?: unknown;
  metadata?: unknown;
};

const allowedFrequencies = new Set(["daily", "weekly", "seasonal", "fixed"]);
const allowedRequirements = new Set([
  "total_matches",
  "game_matches",
  "win_matches",
  "score_sum",
  "score_at_least",
  "distinct_games",
  "distinct_days",
]);

function parseMission(body: MissionPayload, includeId: boolean) {
  const id = typeof body.id === "string" ? body.id.trim() : "";
  const frequency = typeof body.frequency === "string" && allowedFrequencies.has(body.frequency) ? body.frequency : undefined;
  const requirementType = typeof body.requirement_type === "string" && allowedRequirements.has(body.requirement_type) ? body.requirement_type : undefined;

  return {
    ...(includeId && id ? { id } : {}),
    ...(typeof body.title === "string" ? { title: body.title.trim() } : {}),
    ...(typeof body.description === "string" ? { description: body.description.trim() } : {}),
    ...(frequency ? { frequency } : {}),
    ...(requirementType ? { requirement_type: requirementType } : {}),
    ...(typeof body.target_value === "number" ? { target_value: Math.max(1, Math.round(body.target_value)) } : {}),
    ...(typeof body.reward_xp === "number" ? { reward_xp: Math.max(0, Math.round(body.reward_xp)) } : {}),
    ...(typeof body.reward_x_coins === "number" ? { reward_x_coins: Math.max(0, Math.round(body.reward_x_coins)) } : {}),
    ...(typeof body.game_id === "string" ? { game_id: body.game_id.trim() || null } : {}),
    ...(body.game_id === null ? { game_id: null } : {}),
    ...(typeof body.active === "boolean" ? { active: body.active } : {}),
    ...(body.metadata && typeof body.metadata === "object" ? { metadata: JSON.parse(JSON.stringify(body.metadata)) as Json } : {}),
  };
}

export async function GET(request: Request) {
  const access = await requireAdminAccess();
  if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });
  const { page, pageSize, from, to } = readPagination(request);

  const { data, error, count } = await access.admin
    .from("missions")
    .select("id,title,description,frequency,requirement_type,target_value,reward_xp,reward_x_coins,game_id,active,metadata,updated_at", { count: "exact" })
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

  const body = await request.json().catch(() => null) as MissionPayload | null;
  const insert = body ? parseMission(body, true) : null;
  if (!insert || !("id" in insert) || !("title" in insert) || !("description" in insert) || !("frequency" in insert) || !("target_value" in insert)) {
    return NextResponse.json({ error: "Dados obrigatórios ausentes." }, { status: 400 });
  }

  const { data, error } = await access.admin
    .from("missions")
    .insert(insert as Database["public"]["Tables"]["missions"]["Insert"])
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await writeAdminAuditLog(access.admin, access.user.id, "create", "mission", data.id, insert);
  return NextResponse.json({ row: data });
}

export async function PATCH(request: Request) {
  const access = await requireAdminAccess();
  if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });

  const body = await request.json().catch(() => null) as MissionPayload | null;
  if (!body || typeof body.id !== "string") return NextResponse.json({ error: "Missão inválida." }, { status: 400 });

  const update = parseMission(body, false) as Database["public"]["Tables"]["missions"]["Update"];
  const { data, error } = await access.admin.from("missions").update(update).eq("id", body.id).select("*").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await writeAdminAuditLog(access.admin, access.user.id, "update", "mission", body.id, update);
  return NextResponse.json({ row: data });
}
