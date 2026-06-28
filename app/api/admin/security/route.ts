import { NextResponse } from "next/server";
import { requireAdminAccess, writeAdminAuditLog } from "@/lib/server/admin";
import { privateApiHeaders, readPagination } from "@/lib/server/pagination";
import type { Database } from "@/lib/supabase/types";

type SecurityPatchPayload = {
  matchId?: unknown;
  action?: unknown;
};

export async function GET(request: Request) {
  const access = await requireAdminAccess();
  if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });
  const { page, pageSize, from, to } = readPagination(request);

  const [
    { data: matches, error: matchesError, count: matchesTotal },
    { data: events, error: eventsError, count: eventsTotal },
    { data: auditLogs, error: auditError, count: auditTotal },
  ] = await Promise.all([
    access.admin
      .from("matches")
      .select("id,user_id,game_id,score_value,score_unit,result,duration_ms,validation_status,security_flags,validation_notes,created_at,reviewed_at,invalidated_at", { count: "exact" })
      .neq("validation_status", "accepted")
      .order("created_at", { ascending: false })
      .range(from, to),
    access.admin
      .from("security_events")
      .select("id,user_id,match_id,event_type,severity,flags,details,reviewed_at,created_at", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, to),
    access.admin
      .from("admin_audit_logs")
      .select("id,actor_id,action,entity_type,entity_id,metadata,created_at", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(from, to),
  ]);

  if (matchesError) return NextResponse.json({ error: matchesError.message }, { status: 400 });
  if (eventsError) return NextResponse.json({ error: eventsError.message }, { status: 400 });
  if (auditError) return NextResponse.json({ error: auditError.message }, { status: 400 });

  return NextResponse.json(
    {
      matches: matches ?? [],
      events: events ?? [],
      auditLogs: auditLogs ?? [],
      totals: {
        matches: matchesTotal ?? 0,
        events: eventsTotal ?? 0,
        auditLogs: auditTotal ?? 0,
      },
      page,
      pageSize,
    },
    { headers: privateApiHeaders(10) }
  );
}

export async function PATCH(request: Request) {
  const access = await requireAdminAccess();
  if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });

  const body = await request.json().catch(() => null) as SecurityPatchPayload | null;
  if (!body || typeof body.matchId !== "string") {
    return NextResponse.json({ error: "Partida inválida." }, { status: 400 });
  }

  const update: Database["public"]["Tables"]["matches"]["Update"] = {
    reviewed_by: access.user.id,
    reviewed_at: new Date().toISOString(),
  };

  if (body.action === "invalidate") {
    update.validation_status = "invalidated";
    update.invalidated_at = new Date().toISOString();
  } else if (body.action !== "review") {
    return NextResponse.json({ error: "Ação inválida." }, { status: 400 });
  }

  const { data, error } = await access.admin
    .from("matches")
    .update(update)
    .eq("id", body.matchId)
    .select("id,user_id,game_id,validation_status,reviewed_at,invalidated_at")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await access.admin
    .from("security_events")
    .update({ reviewed_by: access.user.id, reviewed_at: new Date().toISOString() })
    .eq("match_id", body.matchId);

  await writeAdminAuditLog(access.admin, access.user.id, String(body.action), "security_match", body.matchId, update);

  return NextResponse.json({ row: data });
}
