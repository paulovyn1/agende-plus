-- Script SQL para configurar o bucket de avatars no Supabase Storage
-- Execute este script no SQL Editor do Supabase Dashboard

-- 1. Criar o bucket 'avatars' (se não existir)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true, -- bucket público para permitir acesso direto às imagens
  5242880, -- 5MB em bytes
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- 2. Política RLS para permitir que usuários autenticados vejam todos os avatars
CREATE POLICY "Avatars são visíveis publicamente" ON storage.objects
FOR SELECT USING (bucket_id = 'avatars');

-- 3. Política RLS para permitir que usuários autenticados façam upload de seus próprios avatars
CREATE POLICY "Usuários podem fazer upload de seus próprios avatars" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'avatars' 
  AND auth.role() = 'authenticated'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- 4. Política RLS para permitir que usuários atualizem seus próprios avatars
CREATE POLICY "Usuários podem atualizar seus próprios avatars" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'avatars' 
  AND auth.role() = 'authenticated'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- 5. Política RLS para permitir que usuários deletem seus próprios avatars
CREATE POLICY "Usuários podem deletar seus próprios avatars" ON storage.objects
FOR DELETE USING (
  bucket_id = 'avatars' 
  AND auth.role() = 'authenticated'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- 6. Verificar se as políticas foram criadas corretamente
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE tablename = 'objects' 
AND schemaname = 'storage'
AND policyname LIKE '%avatar%';

-- 7. Verificar se o bucket foi criado corretamente
SELECT id, name, public, file_size_limit, allowed_mime_types 
FROM storage.buckets 
WHERE id = 'avatars';