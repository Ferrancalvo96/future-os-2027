begin;
create table public.workspaces (
 owner uuid primary key references auth.users(id) on delete cascade default auth.uid(),
 records jsonb not null check(jsonb_typeof(records)='array'),
 revision bigint not null default 1 check(revision>0),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.workspaces enable row level security;
revoke all on public.workspaces from anon,authenticated;
grant select, insert, update(records,revision,updated_at) on public.workspaces to authenticated;
create policy own_workspace on public.workspaces for all to authenticated using ((select auth.uid())=owner) with check ((select auth.uid())=owner);
create table public.ai_usage (
 owner uuid primary key references auth.users(id) on delete cascade,
 window_start timestamptz not null, calls integer not null check(calls>0)
);
alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from anon,authenticated;
create function public.reserve_request() returns boolean language plpgsql security definer set search_path='' as $$
declare accepted integer;
begin
 insert into public.ai_usage as a values(auth.uid(),now(),1)
 on conflict(owner) do update set
 calls=case when a.window_start<now()-interval '1 hour' then 1 else a.calls+1 end,
 window_start=case when a.window_start<now()-interval '1 hour' then now() else a.window_start end
 where a.calls<20 or a.window_start<now()-interval '1 hour' returning calls into accepted;
 return accepted is not null;
end $$;
create function public.delete_my_account() returns void language sql security definer set search_path='' as $$
delete from auth.users where id=auth.uid();
$$;
revoke all on function public.delete_my_account(),public.reserve_request() from public,anon;
grant execute on function public.delete_my_account(),public.reserve_request() to authenticated;
commit;
