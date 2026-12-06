-- Akses yang diberikan langsung oleh pengelola (misalnya akun pemilik atau penguji), per email.
-- Berlaku saat akun dengan email itu mendaftar, juga bila akun itu sudah ada (lihat apply_plan_grant).
-- Isi tabel ini lewat SQL Editor atau Table Editor; jangan menaruh email di migrasi (repo ini publik).
create table public.plan_grants (
  email text primary key check (email = lower(email)),
  plan text not null check (plan in ('monthly', 'lifetime')),
  -- Untuk 'monthly': lama akses dalam hari sejak diterapkan.
  days integer check (days is null or days > 0),
  note text,
  created_at timestamptz not null default now()
);
-- Tanpa policy: hanya service role dan SQL Editor yang bisa membaca atau mengubahnya.
alter table public.plan_grants enable row level security;

create function public.apply_plan_grant(p_user uuid, p_email text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  g public.plan_grants%rowtype;
begin
  select * into g from public.plan_grants where email = lower(p_email);
  if not found then
    return;
  end if;
  if g.plan = 'lifetime' then
    update public.profiles set plan = 'lifetime', plan_expires_at = null, updated_at = now() where id = p_user;
  else
    update public.profiles
      set plan = 'monthly',
          plan_expires_at = greatest(coalesce(plan_expires_at, now()), now()) + make_interval(days => coalesce(g.days, 30)),
          updated_at = now()
      where id = p_user and plan <> 'lifetime';
  end if;
end;
$$;
revoke execute on function public.apply_plan_grant(uuid, text) from public, anon, authenticated;

-- Akun baru: profil trial, lalu akses yang sudah disiapkan untuk emailnya (bila ada).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email) on conflict (id) do nothing;
  if new.email is not null then
    perform public.apply_plan_grant(new.id, new.email);
  end if;
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- Pemberian akses untuk akun yang sudah terdaftar berlaku begitu barisnya ditambahkan.
create function public.on_plan_grant() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform public.apply_plan_grant(u.id, u.email) from auth.users u where lower(u.email) = new.email;
  return new;
end;
$$;
revoke execute on function public.on_plan_grant() from public, anon, authenticated;
create trigger plan_grant_applied after insert or update on public.plan_grants for each row execute function public.on_plan_grant();
