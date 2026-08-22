/*
# Create branding storage bucket for logo and favicon uploads

1. Storage
- Creates a public bucket `branding` for storing logo and favicon images.
- Allows public read access (anyone can view the logo/favicon).
- Allows authenticated users to upload and manage files.
2. Security
- Public read policy on the branding bucket.
- Authenticated write policy on the branding bucket.
*/

INSERT INTO storage.buckets (id, name, public)
VALUES ('branding', 'branding', true)
ON CONFLICT (id) DO NOTHING;

-- Public read access for branding bucket
DROP POLICY IF EXISTS "public_read_branding" ON storage.objects;
CREATE POLICY "public_read_branding" ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'branding');

-- Authenticated users can upload to branding bucket
DROP POLICY IF EXISTS "auth_insert_branding" ON storage.objects;
CREATE POLICY "auth_insert_branding" ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'branding');

-- Authenticated users can update files in branding bucket
DROP POLICY IF EXISTS "auth_update_branding" ON storage.objects;
CREATE POLICY "auth_update_branding" ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'branding')
  WITH CHECK (bucket_id = 'branding');

-- Authenticated users can delete files in branding bucket
DROP POLICY IF EXISTS "auth_delete_branding" ON storage.objects;
CREATE POLICY "auth_delete_branding" ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'branding');
