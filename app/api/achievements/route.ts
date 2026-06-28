import { NextResponse } from "next/server";
import { achievements } from "@/lib/achievements-data";
import { canUseSupabaseServer, createClient } from "@/lib/supabase/server";

function localAchievements() {
  return achievements.map((achievement) => ({
    id: achievement.id,
    title: achievement.label,
    description: achievement.description,
    rarity: achievement.rarity,
    active: true,
    requirement_type: "local",
    requirement_value: 1,
    game_id: null,
    metadata: {
      hint: achievement.unlockHint,
    },
    unlocked_at: achievement.unlocked ? new Date().toISOString() : null,
  }));
}

export async function GET() {
  if (!canUseSupabaseServer()) {
    return NextResponse.json({
      mode: "local",
      isAuthenticated: false,
      achievements: localAchievements(),
    });
  }

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: rows, error } = await supabase
    .from("achievements")
    .select("id,title,description,rarity,active,requirement_type,requirement_value,game_id,metadata")
    .eq("active", true)
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({
      mode: "local",
      isAuthenticated: Boolean(user),
      achievements: localAchievements(),
      warning: "Não foi possível atualizar as conquistas agora. Exibindo a coleção básica.",
    });
  }

  let unlockedById = new Map<string, string>();

  if (user) {
    const { data: unlockedRows } = await supabase
      .from("user_achievements")
      .select("achievement_id,unlocked_at")
      .eq("user_id", user.id);

    unlockedById = new Map((unlockedRows ?? []).map((row) => [row.achievement_id, row.unlocked_at]));
  }

  return NextResponse.json({
    mode: "server",
    isAuthenticated: Boolean(user),
    achievements: (rows ?? []).map((achievement) => ({
      ...achievement,
      unlocked_at: unlockedById.get(achievement.id) ?? null,
    })),
  });
}
