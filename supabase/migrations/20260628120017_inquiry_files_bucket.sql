insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
('inquiry-files','inquiry-files', false, 10485760, array['application/pdf','application/msword',
'application/vnd.openxmlformats-officedocument.wordprocessingml.document','image/png','image/jpeg',
'image/webp']) on conflict (id) do nothing;
