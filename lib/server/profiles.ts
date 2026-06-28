import { createClient } from "@/lib/supabase/server";
import { canUseSupabaseServer } from "@/lib/supabase/server";
import { currentUser, type CurrentUser } from "@/lib/user-data";

type ProfileRow = {
  id?: string;
  username: string | null;
  display_name: string | null;
  bio: string | null;
  level: number;
  xp: number;
  x_coins: number;
  created_at: string;
};

type CurrentProfile = {
  user: CurrentUser;
  email: string;
  isRealSession: boolean;
};

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const initials = parts.slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");
  return initials || currentUser.avatarInitials;
}

function joinedLabel(createdAt?: string | null) {
  if (!createdAt) return currentUser.joinedLabel;

  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return currentUser.joinedLabel;

  return `Desde ${date.toLocaleDateString("pt-BR", { month: "short", year: "numeric" })}`;
}

function profileToCurrentUser(profile: ProfileRow | null, email: string): CurrentUser {
  const displayName = profile?.display_name || profile?.username || email.split("@")[0] || currentUser.name;
  const xpForLevel = currentUser.xpForLevel;
  const xp = profile?.xp ?? currentUser.xpIntoLevel;

  return {
    ...currentUser,
    name: displayName,
    handle: profile?.username || currentUser.handle,
    bio: profile?.bio || currentUser.bio,
    avatarInitials: initialsFromName(displayName),
    level: profile?.level ?? currentUser.level,
    xpIntoLevel: xp % xpForLevel,
    xpForLevel,
    xCoins: profile?.x_coins ?? currentUser.xCoins,
    joinedLabel: joinedLabel(profile?.created_at),
  };
}

async function ensureProfile() {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("ensure_current_profile");

  if (!error && data) return data;

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, username, display_name, bio, level, xp, x_coins, created_at")
    .eq("id", user.id)
    .maybeSingle();

  if (profile) return profile;

  const { data: inserted } = await supabase
    .from("profiles")
    .insert({ id: user.id })
    .select("id, username, display_name, bio, level, xp, x_coins, created_at")
    .maybeSingle();

  return inserted;
}

export async function getCurrentProfile(): Promise<CurrentProfile> {
  if (!canUseSupabaseServer()) {
    return { user: currentUser, email: "Entre para sincronizar", isRealSession: false };
  }

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { user: currentUser, email: "Entre para sincronizar", isRealSession: false };
  }

  const profile = await ensureProfile();

  const email = user.email || "conta@arcadex.local";
  return {
    user: profileToCurrentUser(profile, email),
    email,
    isRealSession: true,
  };
}
