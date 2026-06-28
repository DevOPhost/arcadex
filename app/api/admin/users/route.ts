import { NextResponse } from "next/server";
import { requireAdminAccess, writeAdminAuditLog } from "@/lib/server/admin";
import { privateApiHeaders, readPagination } from "@/lib/server/pagination";

type UserPatchPayload = {
  userId?: unknown;
  action?: unknown;
  role?: unknown;
  status?: unknown;
};

export async function GET(request: Request) {
  const access = await requireAdminAccess();
  if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });
  const { page, pageSize, from, to } = readPagination(request);

  const { data: profiles, error, count } = await access.admin
    .from("profiles")
    .select("id,username,display_name,level,xp,x_coins,status,created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const userIds = (profiles ?? []).map((profile) => profile.id);
  const [
    { data: matches, error: matchesError },
    { data: roles, error: rolesError },
    { data: userRoles, error: userRolesError },
  ] = userIds.length > 0
    ? await Promise.all([
        access.admin.from("matches").select("user_id").in("user_id", userIds),
        access.admin.from("roles").select("id,name"),
        access.admin.from("user_roles").select("user_id,role_id").in("user_id", userIds),
      ])
    : [
        { data: [], error: null },
        { data: [], error: null },
        { data: [], error: null },
      ];

  const auxiliaryError = matchesError || rolesError || userRolesError;
  if (auxiliaryError) return NextResponse.json({ error: auxiliaryError.message }, { status: 400 });

  const matchCount = new Map<string, number>();
  (matches ?? []).forEach((match) => matchCount.set(match.user_id, (matchCount.get(match.user_id) ?? 0) + 1));

  const roleNameById = new Map((roles ?? []).map((role) => [role.id, role.name]));
  const rolesByUser = new Map<string, string[]>();
  (userRoles ?? []).forEach((row) => {
    const roleName = roleNameById.get(row.role_id);
    if (!roleName) return;
    rolesByUser.set(row.user_id, [...(rolesByUser.get(row.user_id) ?? []), roleName]);
  });

  return NextResponse.json(
    {
      rows: (profiles ?? []).map((profile) => ({
        ...profile,
        matches: matchCount.get(profile.id) ?? 0,
        roles: rolesByUser.get(profile.id) ?? [],
      })),
      total: count ?? 0,
      page,
      pageSize,
    },
    { headers: privateApiHeaders() }
  );
}

export async function PATCH(request: Request) {
  const access = await requireAdminAccess();
  if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });

  const body = await request.json().catch(() => null) as UserPatchPayload | null;
  if (!body || typeof body.userId !== "string") {
    return NextResponse.json({ error: "Usuário inválido." }, { status: 400 });
  }

  if (body.action === "setStatus") {
    if (body.status !== "active" && body.status !== "blocked") {
      return NextResponse.json({ error: "Status inválido." }, { status: 400 });
    }
    if (body.userId === access.user.id && body.status === "blocked") {
      return NextResponse.json({ error: "Você não pode bloquear a própria conta administrativa." }, { status: 400 });
    }

    const { data, error } = await access.admin
      .from("profiles")
      .update({ status: body.status })
      .eq("id", body.userId)
      .select("id,username,display_name,level,xp,x_coins,status,created_at")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    await writeAdminAuditLog(access.admin, access.user.id, "set_status", "profile", body.userId, { status: body.status });
    return NextResponse.json({ row: data });
  }

  if ((body.action === "addRole" || body.action === "removeRole") && typeof body.role === "string") {
    if (body.role !== "admin") {
      return NextResponse.json({ error: "Somente a role admin pode ser gerenciada por esta rota." }, { status: 400 });
    }
    if (body.userId === access.user.id && body.action === "removeRole") {
      return NextResponse.json({ error: "Você não pode remover a própria role administrativa." }, { status: 400 });
    }

    const { data: role, error: roleError } = await access.admin
      .from("roles")
      .select("id,name")
      .eq("name", body.role)
      .single();

    if (roleError || !role) return NextResponse.json({ error: "Role inválida." }, { status: 400 });

    if (body.action === "addRole") {
      const { error } = await access.admin.from("user_roles").upsert({ user_id: body.userId, role_id: role.id });
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    } else {
      const { error } = await access.admin.from("user_roles").delete().eq("user_id", body.userId).eq("role_id", role.id);
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    }

    await writeAdminAuditLog(access.admin, access.user.id, body.action, "user_role", body.userId, { role: body.role });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Ação inválida." }, { status: 400 });
}
