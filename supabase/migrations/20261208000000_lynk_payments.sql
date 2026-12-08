-- Pembayaran lewat Lynk.id. Pembeli membayar di halaman produk Lynk.id; Lynk.id memanggil fungsi
-- lynk-webhook, yang mencatat pesanan di lynk_orders lalu mengaktifkan paket untuk akun dengan email
-- pembeli. Pesanan yang emailnya belum terdaftar menunggu: diklaim otomatis saat email itu mendaftar,
-- atau oleh pemilik akun dengan nomor pesanan dan email yang dipakai saat membayar.

-- Produk Lynk.id untuk tiap paket: tautan checkout, potongan nama produk untuk mengenali pesanan,
-- dan harga coret yang ditampilkan (opsional).
alter table public.plans
  add column lynk_url text check (lynk_url is null or lynk_url ~ '^https://'),
  add column lynk_title text,
  add column list_price integer check (list_price is null or list_price > 0);

-- Riwayat pembayaran: dari mana, dan nomor pesanan di sana.
alter table public.payments
  add column provider text not null default 'mayar' check (provider in ('mayar', 'lynk')),
  add column ref text unique;

create table public.lynk_orders (
  ref text primary key,
  email text not null,
  plan text references public.plans (id),
  amount integer,
  payload jsonb not null,
  user_id uuid references auth.users (id) on delete set null,
  payment_id uuid references public.payments (id) on delete set null,
  received_at timestamptz not null default now(),
  claimed_at timestamptz
);
create index lynk_orders_email_idx on public.lynk_orders (lower(email)) where user_id is null;
-- Hanya fungsi server (service role) yang membaca dan menulis tabel ini.
alter table public.lynk_orders enable row level security;

-- Memberikan pesanan ke akun: sekali saja, lalu paketnya aktif lewat apply_payment.
create function public.claim_lynk_order(p_ref text, p_user uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  o public.lynk_orders%rowtype;
  pay_id uuid;
begin
  select * into o from public.lynk_orders where ref = p_ref for update;
  if not found or o.user_id is not null or o.plan is null then
    return false;
  end if;
  insert into public.payments (user_id, plan, amount, provider, ref, raw)
    values (p_user, o.plan, coalesce(o.amount, 0), 'lynk', o.ref, o.payload)
    returning id into pay_id;
  update public.lynk_orders set user_id = p_user, payment_id = pay_id, claimed_at = now() where ref = p_ref;
  return public.apply_payment(pay_id, o.payload);
end;
$$;
revoke execute on function public.claim_lynk_order(text, uuid) from public, anon, authenticated;
grant execute on function public.claim_lynk_order(text, uuid) to service_role;

-- Akun baru: profil trial, akses yang disiapkan untuk emailnya, lalu pesanan Lynk.id atas email itu
-- (pembeli yang membayar sebelum mendaftar), hanya bila emailnya sudah terverifikasi (Google). Akun
-- email dan kata sandi mengklaimnya setelah konfirmasi, lewat halaman Akun (billing: claim).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email) on conflict (id) do nothing;
  if new.email is not null then
    perform public.apply_plan_grant(new.id, new.email);
    if new.email_confirmed_at is not null then
      perform public.claim_lynk_order(o.ref, new.id)
        from public.lynk_orders o
        where o.user_id is null and lower(o.email) = lower(new.email);
    end if;
  end if;
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
