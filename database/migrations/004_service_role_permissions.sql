grant usage on schema public to service_role;

grant select, insert, update, delete on public.profiles to service_role;
grant select, insert, update, delete on public.games to service_role;
grant select, insert, update, delete on public.matches to service_role;
grant select, insert, update, delete on public.user_game_records to service_role;
grant select, insert, update, delete on public.roles to service_role;
grant select, insert, update, delete on public.user_roles to service_role;
grant select, insert, update, delete on public.admin_audit_logs to service_role;
grant select, insert, update, delete on public.achievements to service_role;
grant select, insert, update, delete on public.user_achievements to service_role;
grant select, insert, update, delete on public.missions to service_role;
grant select, insert, update, delete on public.user_missions to service_role;
grant select, insert, update, delete on public.shop_items to service_role;
grant select, insert, update, delete on public.user_inventory to service_role;

grant execute on function public.has_role(text) to service_role;
grant execute on function public.ensure_current_profile() to service_role;
grant execute on function public.record_match(text, integer, text, text, integer, jsonb, boolean) to service_role;
grant execute on function public.arcadex_level_for_xp(integer) to service_role;
grant execute on function public.arcadex_match_rewards(text, boolean) to service_role;
grant execute on function public.get_global_ranking(integer) to service_role;
grant execute on function public.get_wins_ranking(integer) to service_role;
grant execute on function public.get_game_ranking(text, integer) to service_role;
