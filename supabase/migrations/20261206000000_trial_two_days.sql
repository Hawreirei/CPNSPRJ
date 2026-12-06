-- Trial 2 hari: akun baru memakai semua fitur selama 2 hari, tetapi hanya boleh membuat 1 set baru
-- dengan AI. Setelah itu semua fitur terkunci sampai berlangganan atau membeli akses selamanya.
alter table public.profiles
  add column trial_ends_at timestamptz not null default (now() + interval '2 days'),
  -- Set pertama yang dibuat dengan AI selama trial; diisi server saat set itu mulai dibuat.
  add column trial_set_id text;

-- Akun lama: trialnya dihitung dari tanggal daftar.
update public.profiles set trial_ends_at = created_at + interval '2 days';
