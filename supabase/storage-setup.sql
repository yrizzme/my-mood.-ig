-- =============================================
-- mood. Supabase Setup Guide
-- =============================================

-- After running schema.sql, run these commands
-- to create storage buckets with proper policies:

-- Create storage buckets (run in SQL Editor)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('avatars', 'avatars', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public) 
VALUES ('pins', 'pins', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public) 
VALUES ('covers', 'covers', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for avatars bucket
DROP POLICY IF EXISTS "Allow public avatar reads" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated avatar uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow avatar owner updates" ON storage.objects;
DROP POLICY IF EXISTS "Allow avatar owner deletes" ON storage.objects;

CREATE POLICY "Allow public avatar reads" ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY "Allow authenticated avatar uploads" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'avatars' AND auth.role() = 'authenticated');

CREATE POLICY "Allow avatar owner updates" ON storage.objects
  FOR UPDATE USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Allow avatar owner deletes" ON storage.objects
  FOR DELETE USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Storage policies for pins bucket
DROP POLICY IF EXISTS "Allow public pin reads" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated pin uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow pin owner deletes" ON storage.objects;

CREATE POLICY "Allow public pin reads" ON storage.objects
  FOR SELECT USING (bucket_id = 'pins');

CREATE POLICY "Allow authenticated pin uploads" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'pins' AND auth.role() = 'authenticated');

CREATE POLICY "Allow pin owner deletes" ON storage.objects
  FOR DELETE USING (bucket_id = 'pins' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Storage policies for covers bucket
DROP POLICY IF EXISTS "Allow public cover reads" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated cover uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow cover owner deletes" ON storage.objects;

CREATE POLICY "Allow public cover reads" ON storage.objects
  FOR SELECT USING (bucket_id = 'covers');

CREATE POLICY "Allow authenticated cover uploads" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'covers' AND auth.role() = 'authenticated');

CREATE POLICY "Allow cover owner deletes" ON storage.objects
  FOR DELETE USING (bucket_id = 'covers' AND auth.uid()::text = (storage.foldername(name))[1]);
