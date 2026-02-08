-- Create files table
CREATE TABLE IF NOT EXISTS public.files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    filename VARCHAR(255) NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    size INTEGER NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    storage_path TEXT NOT NULL,
    download_url TEXT NOT NULL,
    download_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() + INTERVAL '7 days'
);

-- Enable RLS
ALTER TABLE public.files ENABLE ROW LEVEL SECURITY;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_files_user_id ON public.files(user_id);
CREATE INDEX IF NOT EXISTS idx_files_created_at ON public.files(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_files_expires_at ON public.files(expires_at);

-- Policies

-- Users can view their own files
CREATE POLICY "Users can view their own files" ON public.files
    FOR SELECT USING (auth.uid() = user_id);

-- Users can upload files
CREATE POLICY "Users can upload files" ON public.files
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can delete their files
CREATE POLICY "Users can delete their files" ON public.files
    FOR DELETE USING (auth.uid() = user_id);

-- Anyone can download public files (if not expired)
-- Note: This policy allows ANYONE to select files if they have the ID (UUID) and it's not expired.
-- This is necessary for the "guest download" feature where a link is shared.
CREATE POLICY "Anyone can download public files" ON public.files
    FOR SELECT USING (expires_at > NOW());

-- Storage Bucket Setup (if not exists)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('files', 'files', true)
ON CONFLICT (id) DO NOTHING;

-- Storage Policies
-- Allow public read access to files
CREATE POLICY "Public Access" ON storage.objects
  FOR SELECT USING (bucket_id = 'files');

-- Allow authenticated users to upload
CREATE POLICY "Authenticated users can upload" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'files' AND 
    auth.role() = 'authenticated'
  );

-- Allow users to delete their own files
CREATE POLICY "Users can delete their own files" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'files' AND 
    auth.uid() = owner
  );

-- Grant permissions
GRANT SELECT ON public.files TO anon;
GRANT ALL PRIVILEGES ON public.files TO authenticated;
