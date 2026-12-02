-- Portfolio visitor counter v1.0.0
create table if not exists public.site_visitors (
  visitor_id uuid primary key,
  first_seen timestamptz not null default now(),
  last_counted timestamptz not null default now()
);

create table if not exists public.site_stats (
  stat_key text primary key check (stat_key in ('total_views','unique_visitors')),
  stat_value bigint not null default 0
);

insert into public.site_stats (stat_key, stat_value)
values ('total_views', 0), ('unique_visitors', 0)
on conflict (stat_key) do nothing;

-- Lock both tables: with RLS on and no policies, the public key cannot read or write them directly.
alter table public.site_visitors enable row level security;
alter table public.site_stats enable row level security;

-- The only way in: one function that adds a view. The visitor id must be a UUID.
-- The same visitor counts again only after 30 minutes. No IP address or other personal data is stored.
create or replace function public.record_visit(p_visitor uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_new boolean;
  r jsonb;
begin
  if p_visitor is null then
    raise exception 'invalid visitor';
  end if;

  with ins as (
    insert into site_visitors (visitor_id) values (p_visitor)
    on conflict (visitor_id) do nothing
    returning 1
  )
  select count(*) > 0 into v_new from ins;

  if v_new then
    update site_stats set stat_value = stat_value + 1
    where stat_key in ('unique_visitors', 'total_views');
  else
    update site_visitors set last_counted = now()
    where visitor_id = p_visitor and last_counted < now() - interval '30 minutes';
    if found then
      update site_stats set stat_value = stat_value + 1 where stat_key = 'total_views';
    end if;
  end if;

  select jsonb_object_agg(stat_key, stat_value) into r from site_stats;
  return r;
end;
$$;

-- Read-only totals for display.
create or replace function public.get_stats()
returns jsonb
language sql
security definer
set search_path = public
stable
as $$
  select jsonb_object_agg(stat_key, stat_value) from site_stats;
$$;

revoke all on function public.record_visit(uuid) from public;
revoke all on function public.get_stats() from public;
grant execute on function public.record_visit(uuid) to anon, authenticated;
grant execute on function public.get_stats() to anon, authenticated;
