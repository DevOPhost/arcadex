import { NextResponse } from "next/server";
import { requireAdminAccess, writeAdminAuditLog } from "@/lib/server/admin";
import { privateApiHeaders, readPagination } from "@/lib/server/pagination";
import type { Database, Json } from "@/lib/supabase/types";

type ShopItemPayload = {
  id?: unknown;
  name?: unknown;
  category?: unknown;
  rarity?: unknown;
  price?: unknown;
  active?: unknown;
  description?: unknown;
  accent?: unknown;
  owned_by_default?: unknown;
  metadata?: unknown;
};

function parseItem(body: ShopItemPayload, requireId: boolean) {
  const id = typeof body.id === "string" ? body.id.trim() : "";
  if (requireId && !id) return null;

  return {
    ...(id ? { id } : {}),
    ...(typeof body.name === "string" ? { name: body.name.trim() } : {}),
    ...(typeof body.category === "string" ? { category: body.category.trim() } : {}),
    ...(typeof body.rarity === "string" ? { rarity: body.rarity.trim() } : {}),
    ...(typeof body.price === "number" ? { price: Math.max(0, Math.round(body.price)) } : {}),
    ...(typeof body.active === "boolean" ? { active: body.active } : {}),
    ...(typeof body.description === "string" ? { description: body.description.trim() } : {}),
    ...(typeof body.accent === "string" ? { accent: body.accent.trim() } : {}),
    ...(typeof body.owned_by_default === "boolean" ? { owned_by_default: body.owned_by_default } : {}),
    ...(body.metadata && typeof body.metadata === "object" ? { metadata: JSON.parse(JSON.stringify(body.metadata)) as Json } : {}),
  };
}

export async function GET(request: Request) {
  const access = await requireAdminAccess();
  if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });
  const { page, pageSize, from, to } = readPagination(request);

  const { data, error, count } = await access.admin
    .from("shop_items")
    .select("id,name,category,rarity,price,active,description,accent,owned_by_default,updated_at", { count: "exact" })
    .order("category", { ascending: true })
    .order("price", { ascending: true })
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

  const body = await request.json().catch(() => null) as ShopItemPayload | null;
  const insert = body ? parseItem(body, true) : null;
  if (!insert || !("id" in insert) || !("name" in insert) || !("category" in insert) || !("rarity" in insert) || !("price" in insert)) {
    return NextResponse.json({ error: "Dados obrigatórios ausentes." }, { status: 400 });
  }

  const { data, error } = await access.admin
    .from("shop_items")
    .insert(insert as Database["public"]["Tables"]["shop_items"]["Insert"])
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await writeAdminAuditLog(access.admin, access.user.id, "create", "shop_item", data.id, insert);
  return NextResponse.json({ row: data });
}

export async function PATCH(request: Request) {
  const access = await requireAdminAccess();
  if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });

  const body = await request.json().catch(() => null) as ShopItemPayload | null;
  if (!body || typeof body.id !== "string") return NextResponse.json({ error: "Item inválido." }, { status: 400 });

  const parsed = parseItem(body, true);
  if (!parsed) return NextResponse.json({ error: "Item inválido." }, { status: 400 });

  const update = Object.fromEntries(
    Object.entries(parsed).filter(([key]) => key !== "id")
  ) as Database["public"]["Tables"]["shop_items"]["Update"];
  const { data, error } = await access.admin.from("shop_items").update(update).eq("id", body.id).select("*").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await writeAdminAuditLog(access.admin, access.user.id, "update", "shop_item", body.id, update);
  return NextResponse.json({ row: data });
}
