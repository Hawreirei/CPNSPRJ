-- Video Pembahasan (#175, #177): storage for the videos in Tips & Trik TIU (later Pola Jawaban).
--
-- `video` is public: the free videos, read by everyone through the public URL and the CDN
-- (no policy needed to read a public bucket).
-- `video-premium` is private: subscribers read it through signed URLs that the app asks for
-- when Play is pressed (src/domain/video.ts).
--
-- Only MP4, at most 50 MB a file (the Free plan's limit). Files are uploaded from the dashboard
-- or the CLI, with the service role; no policy lets a signed-in user write here.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('video', 'video', true, 52428800, array['video/mp4']),
  ('video-premium', 'video-premium', false, 52428800, array['video/mp4'])
on conflict (id) do nothing;

create policy "video-premium: subscribers read"
  on storage.objects for select to authenticated
  using (bucket_id = 'video-premium' and public.has_paid_access());
