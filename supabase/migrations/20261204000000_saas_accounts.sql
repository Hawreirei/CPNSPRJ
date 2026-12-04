-- Akun, langganan, pembayaran Mayar, pemakaian AI server, dan paket soal bawaan (SaaS).
-- Semua penulisan status langganan hanya lewat Edge Function (service role); pengguna hanya bisa membaca miliknya.

-- Paket harga. Ubah harga dan batas pemakaian AI langsung di tabel ini (Table Editor), tanpa deploy ulang.
create table public.plans (
  id text primary key check (id in ('monthly', 'lifetime')),
  name text not null,
  price integer not null check (price >= 1000),
  -- Lama akses per pembayaran; null = selamanya.
  days integer check (days is null or days > 0),
  -- Batas wajar token keluaran AI per bulan kalender untuk paket ini (sekitar 50 ribu token per set SKD lengkap).
  monthly_output_tokens integer not null default 1500000,
  active boolean not null default true,
  sort integer not null default 0
);
alter table public.plans enable row level security;
create policy "plans readable" on public.plans for select to anon, authenticated using (active);

insert into public.plans (id, name, price, days, monthly_output_tokens, sort) values
  ('monthly', 'Langganan 1 bulan', 49000, 30, 1500000, 1),
  ('lifetime', 'Akses selamanya', 149000, null, 1000000, 2);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  plan text not null default 'trial' check (plan in ('trial', 'monthly', 'lifetime')),
  plan_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email) on conflict (id) do nothing;
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Akun yang sudah ada sebelum migrasi ini.
insert into public.profiles (id, email) select id, email from auth.users on conflict (id) do nothing;

create function public.has_paid_access(uid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles p
    where p.id = uid and (p.plan = 'lifetime' or (p.plan = 'monthly' and p.plan_expires_at > now()))
  );
$$;
revoke execute on function public.has_paid_access(uuid) from public, anon;
grant execute on function public.has_paid_access(uuid) to authenticated, service_role;

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  plan text not null references public.plans (id),
  amount integer not null,
  mayar_id text unique,
  mayar_link text,
  status text not null default 'pending' check (status in ('pending', 'paid', 'expired', 'failed')),
  paid_at timestamptz,
  raw jsonb,
  created_at timestamptz not null default now()
);
create index payments_user_idx on public.payments (user_id, created_at desc);
alter table public.payments enable row level security;
create policy "own payments" on public.payments for select to authenticated using ((select auth.uid()) = user_id);

-- Menandai pembayaran lunas dan memperpanjang akses, sekali saja (aman dipanggil berulang oleh webhook dan cek manual).
create function public.apply_payment(p_id uuid, p_raw jsonb default null) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  pay public.payments%rowtype;
  plan_days integer;
begin
  select * into pay from public.payments where id = p_id for update;
  if not found or pay.status = 'paid' then
    return false;
  end if;
  update public.payments set status = 'paid', paid_at = now(), raw = coalesce(p_raw, raw) where id = p_id;
  select days into plan_days from public.plans where id = pay.plan;
  if pay.plan = 'lifetime' then
    update public.profiles set plan = 'lifetime', plan_expires_at = null, updated_at = now() where id = pay.user_id;
  else
    -- Bulanan menumpuk: sisa hari yang belum terpakai tidak hilang. Akun selamanya tidak diturunkan.
    update public.profiles
      set plan = 'monthly',
          plan_expires_at = greatest(coalesce(plan_expires_at, now()), now()) + make_interval(days => coalesce(plan_days, 30)),
          updated_at = now()
      where id = pay.user_id and plan <> 'lifetime';
  end if;
  return true;
end;
$$;
revoke execute on function public.apply_payment(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.apply_payment(uuid, jsonb) to service_role;

create table public.ai_usage (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  at timestamptz not null default now(),
  model text,
  input_tokens integer not null default 0,
  output_tokens integer not null default 0
);
create index ai_usage_user_at_idx on public.ai_usage (user_id, at);
alter table public.ai_usage enable row level security;
create policy "own usage" on public.ai_usage for select to authenticated using ((select auth.uid()) = user_id);

-- Paket soal siap pakai (format .cpnsbundle.json). access 'all': untuk semua akun termasuk trial; 'paid': hanya pelanggan.
create table public.bundles (
  id text primary key,
  name text not null,
  access text not null default 'all' check (access in ('all', 'paid')),
  sort integer not null default 0,
  data jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.bundles enable row level security;
create policy "bundles by plan" on public.bundles for select to authenticated
  using (access = 'all' or public.has_paid_access((select auth.uid())));
