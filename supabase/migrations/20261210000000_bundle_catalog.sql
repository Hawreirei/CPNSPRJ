-- Judul dan jumlah soal setiap paket, termasuk paket khusus pelanggan, boleh dilihat semua akun
-- (isi soalnya tetap hanya lewat tabel bundles dengan RLS). Akun trial melihat paket berbayar sebagai set terkunci.
create function public.bundle_catalog()
returns table (id text, name text, access text, sort integer, sets jsonb)
language sql stable security definer set search_path = '' as $$
  select b.id, b.name, b.access, b.sort,
    coalesce((
      select jsonb_agg(jsonb_build_object(
        'name', s->'set'->>'name',
        'questions', jsonb_array_length(s->'questions'),
        'sections', (
          select coalesce(jsonb_agg(jsonb_build_object('subtest', x->>'subtest', 'count', (x->>'count')::int)), '[]'::jsonb)
          from jsonb_array_elements(s->'set'->'blueprint'->'sections') x
        )
      ))
      from jsonb_array_elements(b.data->'sets') s
    ), '[]'::jsonb)
  from public.bundles b
  order by b.sort;
$$;
revoke execute on function public.bundle_catalog() from public, anon;
grant execute on function public.bundle_catalog() to authenticated;
