-- Dedicated Seconds to Steal room storage. No access from public client roles.
create table if not exists public.sts_v08_rooms (
 code text primary key check (code ~ '^[A-Z2-9]{10}$'),
 version bigint not null default 0 check(version >= 0),
 payload jsonb not null,
 expires_at timestamptz not null,
 created_at timestamptz not null default now()
);
alter table public.sts_v08_rooms enable row level security;
revoke all on table public.sts_v08_rooms from public, anon, authenticated;
grant select,insert,update,delete on table public.sts_v08_rooms to service_role;
create index if not exists sts_v08_rooms_expiry_idx on public.sts_v08_rooms (expires_at);
-- Admission serialized to bound storage and active rooms. No privileged function execution for public roles.
create or replace function public.sts_v08_admit(p_code text,p_payload jsonb,p_expiry timestamptz)
returns boolean language plpgsql security invoker set search_path = '' as $$
begin
 perform pg_catalog.pg_advisory_xact_lock(81708321);
 delete from public.sts_v08_rooms where expires_at <= pg_catalog.now();
 if (select count(*) from public.sts_v08_rooms) >= 40 then return false; end if;
 insert into public.sts_v08_rooms(code,payload,expires_at) values(p_code,p_payload,p_expiry) on conflict do nothing;
 return found;
end $$;
revoke all on function public.sts_v08_admit(text,jsonb,timestamptz) from public,anon,authenticated;
grant execute on function public.sts_v08_admit(text,jsonb,timestamptz) to service_role;
