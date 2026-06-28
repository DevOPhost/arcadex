create or replace function public.arcadex_match_rewards(
  p_result text,
  p_is_new_record boolean
)
returns table (xp_gained integer, coins_gained integer)
language sql
immutable
as $$
  select
    least(
      90,
      case
        when p_result = 'win' then 45
        when p_result = 'draw' then 34
        when p_result = 'loss' then 24
        else 30
      end
      + case when p_is_new_record then 15 else 0 end
    )::integer as xp_gained,
    least(
      30,
      case
        when p_result = 'win' then 14
        when p_result = 'draw' then 8
        when p_result = 'loss' then 4
        else 6
      end
      + case when p_is_new_record then 8 else 0 end
    )::integer as coins_gained;
$$;

grant execute on function public.arcadex_match_rewards(text, boolean) to anon, authenticated, service_role;
