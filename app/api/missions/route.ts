import { NextResponse } from "next/server";
import { missions } from "@/lib/missions-data";
import { canUseSupabaseServer, createClient } from "@/lib/supabase/server";

function localMissions() {
  return missions.map((mission) => ({
    user_mission_id: mission.id,
    mission_id: mission.id,
    title: mission.title,
    description: mission.description,
    frequency: mission.frequency === "Semanal" ? "weekly" : "daily",
    requirement_type: "local",
    target_value: mission.target,
    progress: mission.progress,
    reward_xp: mission.rewardXp,
    reward_x_coins: 0,
    game_id: mission.gameId ?? null,
    claimed_at: null,
    period_starts_at: "",
    period_ends_at: "",
    metadata: {},
  }));
}

export async function GET() {
  if (!canUseSupabaseServer()) {
    return NextResponse.json({
      mode: "local",
      isAuthenticated: false,
      missions: localMissions(),
    });
  }

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    const { data, error } = await supabase.rpc("ensure_user_missions");

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      mode: "server",
      isAuthenticated: true,
      missions: data ?? [],
    });
  }

  const { data, error } = await supabase
    .from("missions")
    .select("id,title,description,frequency,requirement_type,target_value,reward_xp,reward_x_coins,game_id,metadata")
    .eq("active", true)
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({
      mode: "local",
      isAuthenticated: false,
      missions: localMissions(),
      warning: "Não foi possível atualizar as missões agora. Exibindo desafios básicos.",
    });
  }

  return NextResponse.json({
    mode: "server",
    isAuthenticated: false,
    missions: (data ?? []).map((mission) => ({
      user_mission_id: mission.id,
      mission_id: mission.id,
      title: mission.title,
      description: mission.description,
      frequency: mission.frequency,
      requirement_type: mission.requirement_type,
      target_value: mission.target_value,
      progress: 0,
      reward_xp: mission.reward_xp,
      reward_x_coins: mission.reward_x_coins,
      game_id: mission.game_id,
      claimed_at: null,
      period_starts_at: "",
      period_ends_at: "",
      metadata: mission.metadata,
    })),
  });
}
