-- Run once in the Supabase SQL Editor for the portfolio project.
begin;
create table if not exists public.cafe_recommendations (
  id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  nickname text not null check (char_length(btrim(nickname)) between 1 and 40),
  cafe text not null check (char_length(btrim(cafe)) between 1 and 100),
  location text not null check (char_length(btrim(location)) between 1 and 120),
  comment text not null check (char_length(btrim(comment)) between 0 and 800),
  created_at timestamptz not null default now()
);
create index if not exists cafe_recommendations_recent on public.cafe_recommendations (created_at desc, id desc);
create index if not exists cafe_recommendations_guest on public.cafe_recommendations (user_id, created_at desc);
alter table public.cafe_recommendations enable row level security;
revoke all on public.cafe_recommendations from anon, authenticated;
grant select (id, nickname, cafe, location, comment, created_at) on public.cafe_recommendations to anon, authenticated;
drop policy if exists "Anyone can read cafe recommendations" on public.cafe_recommendations;
create policy "Anyone can read cafe recommendations" on public.cafe_recommendations
  for select to anon, authenticated using (true);

-- No direct insert/update/delete permissions; all posting goes through the function.
create or replace function public.post_cafe_recommendation(
  p_request_id uuid, p_nickname text, p_cafe text, p_location text, p_comment text
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  visitor uuid := auth.uid();
  saved public.cafe_recommendations;
begin
  if visitor is null then raise exception 'CAFE_GUEST_REQUIRED'; end if;
  if p_request_id is null or p_nickname is null or p_cafe is null or p_location is null or p_comment is null
    or char_length(btrim(p_nickname)) not between 1 and 40
    or char_length(btrim(p_cafe)) not between 1 and 100
    or char_length(btrim(p_location)) not between 1 and 120
    or char_length(btrim(p_comment)) not between 0 and 800
  then raise exception 'CAFE_INVALID'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(visitor::text, 0));
  select * into saved from public.cafe_recommendations where id = p_request_id and user_id = visitor;
  if not found then
    if exists (select 1 from public.cafe_recommendations where user_id = visitor and created_at > now() - interval '1 minute')
      then raise exception 'CAFE_WAIT'; end if;
    if (select count(*) from public.cafe_recommendations where user_id = visitor and created_at > now() - interval '24 hours') >= 5
      then raise exception 'CAFE_DAILY_LIMIT'; end if;
    insert into public.cafe_recommendations (id, user_id, nickname, cafe, location, comment)
      values (p_request_id, visitor, btrim(p_nickname), btrim(p_cafe), btrim(p_location), btrim(p_comment)) returning * into saved;
  end if;
  return jsonb_build_object('id', saved.id, 'nickname', saved.nickname, 'cafe', saved.cafe,
    'location', saved.location, 'comment', saved.comment, 'created_at', saved.created_at);
end;
$$;
revoke all on function public.post_cafe_recommendation(uuid,text,text,text,text) from public, anon, authenticated;
grant execute on function public.post_cafe_recommendation(uuid,text,text,text,text) to authenticated;

alter table public.cafe_recommendations drop constraint if exists cafe_recommendations_comment_check;
alter table public.cafe_recommendations add constraint cafe_recommendations_comment_check check (char_length(btrim(comment)) between 0 and 800);
create or replace function public.my_cafe_recommendation_ids()
returns setof uuid language sql stable security definer set search_path = '' as $body$
  select id from public.cafe_recommendations where user_id = auth.uid();
$body$;
revoke all on function public.my_cafe_recommendation_ids() from public, anon, authenticated;
grant execute on function public.my_cafe_recommendation_ids() to authenticated;
create or replace function public.delete_cafe_recommendation(p_id uuid)
returns boolean language plpgsql security definer set search_path = '' as $body$
begin
  if auth.uid() is null then raise exception 'CAFE_GUEST_REQUIRED'; end if;
  delete from public.cafe_recommendations where id = p_id and user_id = auth.uid();
  return found;
end;
$body$;
revoke all on function public.delete_cafe_recommendation(uuid) from public, anon, authenticated;
grant execute on function public.delete_cafe_recommendation(uuid) to authenticated;
commit;
