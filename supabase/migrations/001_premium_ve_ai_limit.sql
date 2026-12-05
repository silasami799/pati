-- DostiGo: premium üyelik ve günlük AI soru hakkı
-- Supabase panelinde SQL Editor'e yapıştırıp çalıştır.

create table if not exists public.user_plans (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text not null default 'free' check (plan in ('free', 'premium')),
  premium_until timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.user_plans enable row level security;

-- Kullanıcı sadece kendi planını OKUYABİLİR. Yazma yok: premium'u sadece sen/sunucu verir.
drop policy if exists "own plan read" on public.user_plans;
create policy "own plan read" on public.user_plans
  for select using (auth.uid() = user_id);

create table if not exists public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  count int not null default 0,
  primary key (user_id, day)
);

alter table public.ai_usage enable row level security;

drop policy if exists "own usage read" on public.ai_usage;
create policy "own usage read" on public.ai_usage
  for select using (auth.uid() = user_id);

-- Sayaç artırma: sadece sunucu (service_role) çağırabilir
create or replace function public.bump_ai_usage(p_user uuid, p_day date)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare c int;
begin
  insert into public.ai_usage (user_id, day, count) values (p_user, p_day, 1)
  on conflict (user_id, day) do update set count = public.ai_usage.count + 1
  returning count into c;
  return c;
end;
$$;

revoke all on function public.bump_ai_usage(uuid, date) from public, anon, authenticated;
grant execute on function public.bump_ai_usage(uuid, date) to service_role;

-- Bir kullanıcıya elle premium vermek için (e-postayı değiştir):
-- insert into public.user_plans (user_id, plan, premium_until)
-- select id, 'premium', now() + interval '30 days' from auth.users where email = 'ornek@mail.com'
-- on conflict (user_id) do update set plan = 'premium', premium_until = excluded.premium_until, updated_at = now();
