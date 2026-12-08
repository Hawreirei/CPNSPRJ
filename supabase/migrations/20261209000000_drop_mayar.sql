-- Mayar tidak dipakai lagi: semua pembayaran lewat Lynk.id. Kolom tautan dan nomor pembayaran
-- Mayar dibuang, dan setiap pembayaran baru tercatat sebagai Lynk.id.
alter table public.payments
  drop column mayar_id,
  drop column mayar_link,
  alter column provider set default 'lynk';
alter table public.payments
  drop constraint payments_provider_check,
  add constraint payments_provider_check check (provider = 'lynk');
