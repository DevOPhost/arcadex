grant usage on schema public to anon, authenticated;

grant select on public.games to anon, authenticated;
grant select on public.achievements to anon, authenticated;
grant select on public.missions to anon, authenticated;
grant select on public.shop_items to anon, authenticated;

grant select, insert, update on public.profiles to authenticated;
grant select, insert on public.matches to authenticated;
grant select, insert, update on public.user_game_records to authenticated;
grant select on public.roles to authenticated;
grant select on public.user_roles to authenticated;
grant select on public.admin_audit_logs to authenticated;
grant select on public.user_achievements to authenticated;
grant select on public.user_missions to authenticated;
grant select on public.user_inventory to authenticated;

grant execute on function public.has_role(text) to authenticated;
grant execute on function public.ensure_current_profile() to authenticated;
grant execute on function public.record_match(text, integer, text, text, integer, jsonb, boolean) to authenticated;
grant execute on function public.arcadex_level_for_xp(integer) to anon, authenticated;
grant execute on function public.arcadex_match_rewards(text, boolean) to anon, authenticated;
grant execute on function public.get_global_ranking(integer) to anon, authenticated;
grant execute on function public.get_wins_ranking(integer) to anon, authenticated;
grant execute on function public.get_game_ranking(text, integer) to anon, authenticated;
