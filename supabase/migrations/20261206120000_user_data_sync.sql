-- Data belajar per akun: set soal, bank soal, riwayat ujian dan latihan, Buku Kesalahan, Kartu Hafalan,
-- dan pengaturan. Browser tetap menyimpan salinan lengkap (untuk offline); tabel ini salinannya di akun,
-- sehingga semuanya ikut saat pengguna masuk di perangkat lain. API key tidak pernah dikirim ke sini.
--
-- Satu baris per catatan. Catatan yang dihapus tetap ada sebagai tanda hapus (deleted = true, data null),
-- agar penghapusan ikut ke perangkat lain. Perangkat menarik baris dengan seq lebih besar dari yang
-- terakhir dilihatnya; seq diisi server pada setiap perubahan.
create sequence public.user_data_seq;
grant usage on sequence public.user_data_seq to authenticated;

create table public.user_data (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('sets', 'questions', 'attempts', 'reviews', 'cards', 'meta')),
  id text not null check (char_length(id) between 1 and 200),
  data jsonb,
  deleted boolean not null default false,
  seq bigint not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, kind, id),
  check (deleted or data is not null),
  -- Satu catatan (misalnya soal dengan gambar hasil impor foto) paling besar sekitar 2 MB.
  check (data is null or pg_column_size(data) <= 2000000)
);
create index user_data_user_seq_idx on public.user_data (user_id, seq);

-- seq dan updated_at selalu diisi server, apa pun yang dikirim browser.
create function public.user_data_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.seq := nextval('public.user_data_seq');
  new.updated_at := now();
  return new;
end;
$$;
create trigger user_data_touch before insert or update on public.user_data for each row execute function public.user_data_touch();

alter table public.user_data enable row level security;
grant select, insert, update on public.user_data to authenticated;
create policy "own data read" on public.user_data for select to authenticated using ((select auth.uid()) = user_id);
create policy "own data insert" on public.user_data for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own data update" on public.user_data for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
-- Tanpa policy delete: penghapusan dikirim sebagai tanda hapus; baris ikut terhapus bila akunnya dihapus.
