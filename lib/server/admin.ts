import { createClient as createSupabaseClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { createClient as createServerClient, canUseSupabaseServer } from "@/lib/supabase/server";
import { getSupabaseUrl } from "@/lib/supabase/env";
import type { Database, Json } from "@/lib/supabase/types";

export type AdminAccess =
  | {
      ok: true;
      user: User;
      admin: SupabaseClient<Database>;
    }
  | {
      ok: false;
      status: number;
      error: string;
    };

function getServiceRoleKey() {
  return process.env.SUPABASE_SERVICE_ROLE_KEY;
}

export function createServiceClient() {
  const url = getSupabaseUrl();
  const serviceRoleKey = getServiceRoleKey();

  if (!url || !serviceRoleKey) {
    throw new Error("Supabase service role is not configured.");
  }

  return createSupabaseClient<Database>(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export async function requireAdminAccess(): Promise<AdminAccess> {
  if (!canUseSupabaseServer() || !getServiceRoleKey()) {
    return { ok: false, status: 503, error: "Supabase administrativo não está configurado." };
  }

  const supabase = createServerClient();
  const { data: { user }, error: userError } = await supabase.auth.getUser();

  if (userError || !user) {
    return { ok: false, status: 401, error: "Faça login para acessar o admin." };
  }

  const { data: contexts, error: contextError } = await supabase.rpc("get_current_access_context");
  const context = contexts?.[0];

  if (contextError || !context?.is_admin || context.status !== "active") {
    return { ok: false, status: 403, error: "Acesso restrito a admin ou owner." };
  }

  return { ok: true, user, admin: createServiceClient() };
}

export async function writeAdminAuditLog(
  admin: SupabaseClient<Database>,
  actorId: string,
  action: string,
  entityType: string,
  entityId: string | null,
  metadata: Json = {}
) {
  await admin.from("admin_audit_logs").insert({
    actor_id: actorId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    metadata,
  });
}
