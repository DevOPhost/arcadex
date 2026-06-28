import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

function readEnvFile() {
  const raw = fs.existsSync(".env.local") ? fs.readFileSync(".env.local", "utf8") : "";
  return Object.fromEntries(
    raw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .filter((line) => !line.startsWith("#"))
      .map((line) => {
        const index = line.indexOf("=");
        return [line.slice(0, index), line.slice(index + 1)];
      })
  );
}

const env = { ...readEnvFile(), ...process.env };
const url = env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/rest\/v1\/?$/, "");
const anon = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const service = env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !anon || !service) {
  console.error("Supabase env incompleto. Configure NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY e SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}

const admin = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
const client = createClient(url, anon, { auth: { persistSession: false, autoRefreshToken: false } });

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function count(table) {
  const { count: tableCount, error } = await admin.from(table).select("*", { count: "exact", head: true });
  if (error) throw error;
  return tableCount ?? 0;
}

let userId = null;

try {
  const report = {};
  report.games = await count("games");
  report.shopItems = await count("shop_items");
  report.missions = await count("missions");
  report.achievements = await count("achievements");
  report.securityRules = await count("game_security_rules");

  assert(report.games === 18, "games deveria ter 18 registros.");
  assert(report.shopItems === 16, "shop_items deveria ter 16 registros.");
  assert(report.missions >= 8, "missions deveria ter pelo menos 8 registros.");
  assert(report.achievements >= 16, "achievements deveria ter pelo menos 16 registros.");
  assert(report.securityRules >= 18, "game_security_rules deveria ter pelo menos 18 regras.");

  const { data: rules, error: rulesError } = await admin
    .from("game_security_rules")
    .select("game_id,min_duration_ms,max_duration_ms,requires_duration,requires_client_context,min_client_events");
  if (rulesError) throw rulesError;
  assert(rules?.length === 18, "As 18 regras anti-cheat devem estar configuradas.");
  assert(
    rules.every((rule) =>
      rule.requires_duration
      && rule.requires_client_context
      && rule.min_duration_ms != null
      && rule.max_duration_ms != null
      && rule.min_client_events >= 0
    ),
    "Todas as regras devem exigir duracao/contexto e ter limites temporais."
  );

  const email = `arcadex-smoke-${Date.now()}@example.com`;
  const password = `AxSmoke!${Date.now()}`;
  const created = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (created.error) throw created.error;
  userId = created.data.user.id;

  await admin.from("profiles").upsert({
    id: userId,
    display_name: "ArcadeX Smoke Test",
    username: `smoke_${Date.now()}`,
    x_coins: 1000,
  });

  const signIn = await client.auth.signInWithPassword({ email, password });
  if (signIn.error) throw signIn.error;

  let rpc = await client.rpc("get_nav_context");
  assert(!rpc.error, rpc.error?.message ?? "get_nav_context falhou.");
  assert(rpc.data?.[0]?.user_id === userId, "get_nav_context retornou usuario incorreto.");
  assert(rpc.data?.[0]?.is_admin === false, "Usuario temporario nao deveria ser admin.");

  rpc = await client.rpc("get_current_access_context");
  assert(!rpc.error, rpc.error?.message ?? "get_current_access_context falhou.");
  assert(rpc.data?.[0]?.status === "active", "Contexto de acesso deveria estar ativo.");

  rpc = await client.rpc("ensure_user_missions");
  assert(!rpc.error, rpc.error?.message ?? "ensure_user_missions falhou.");
  assert(Array.isArray(rpc.data) && rpc.data.length >= 8, "ensure_user_missions nao retornou missoes.");

  rpc = await client.rpc("record_match", {
    p_game_id: "snake-neon",
    p_score_value: 100,
    p_score_unit: "score",
    p_result: "win",
    p_duration_ms: 3000,
    p_metadata: {
      source: "smoke-security",
      clientTimeZone: "UTC",
      clientEventCount: 12,
      serverContext: { receivedAt: new Date().toISOString() },
    },
    p_update_best: true,
  });
  assert(!rpc.error, rpc.error?.message ?? "record_match aceito falhou.");
  assert(rpc.data?.securityReview?.status === "accepted", "partida esperada como accepted.");
  assert(rpc.data?.xpGained > 0, "partida aceita deveria conceder XP.");

  rpc = await client.rpc("record_match", {
    p_game_id: "snake-neon",
    p_score_value: 999999,
    p_score_unit: "score",
    p_result: "win",
    p_duration_ms: 1,
    p_metadata: {
      source: "smoke-security",
      clientTimeZone: "UTC",
      clientEventCount: 1,
      serverContext: { receivedAt: new Date().toISOString() },
    },
    p_update_best: true,
  });
  assert(!rpc.error, rpc.error?.message ?? "record_match suspeito falhou.");
  assert(rpc.data?.rejected || rpc.data?.quarantined, "score impossivel deveria ser rejeitado ou quarentenado.");
  assert(rpc.data?.xpGained === 0, "partida suspeita/rejeitada nao deveria conceder XP.");

  rpc = await client.rpc("purchase_shop_item", { p_item_id: "tema-cyber-cyan" });
  assert(!rpc.error, rpc.error?.message ?? "purchase_shop_item falhou.");
  assert(typeof rpc.data?.balance === "number", "purchase_shop_item deveria retornar saldo.");

  rpc = await client.rpc("get_period_ranking", { p_period: "weekly", p_limit: 10 });
  assert(!rpc.error, rpc.error?.message ?? "get_period_ranking falhou.");

  rpc = await client.rpc("get_streak_ranking", { p_limit: 10 });
  assert(!rpc.error, rpc.error?.message ?? "get_streak_ranking falhou.");

  await client.auth.signOut();
  console.log(JSON.stringify({ ok: true, report }, null, 2));
} catch (error) {
  console.error(JSON.stringify({ ok: false, error: error.message }, null, 2));
  process.exitCode = 1;
} finally {
  if (userId) await admin.auth.admin.deleteUser(userId);
}
