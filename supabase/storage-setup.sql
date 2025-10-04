-- =====================================================
-- CONFIGURAÇÃO DO SUPABASE STORAGE PARA AVATARS
-- Sistema de Agendamento - Agende v04
-- =====================================================

-- 1. CRIAR BUCKET PARA AVATARS
-- Execute este comando no painel do Supabase Storage ou via SQL:
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  5242880, -- 5MB em bytes
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
);

-- 2. POLÍTICAS RLS PARA O BUCKET AVATARS
-- Permitir que usuários autenticados vejam todos os avatars (bucket público)
CREATE POLICY "Avatar images are publicly accessible" ON storage.objects
FOR SELECT USING (bucket_id = 'avatars');

-- Permitir que usuários autenticados façam upload apenas de seus próprios avatars
CREATE POLICY "Users can upload their own avatar" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'avatars' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Permitir que usuários atualizem apenas seus próprios avatars
CREATE POLICY "Users can update their own avatar" ON storage.objects
FOR UPDATE USING (
  bucket_id = 'avatars' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Permitir que usuários deletem apenas seus próprios avatars
CREATE POLICY "Users can delete their own avatar" ON storage.objects
FOR DELETE USING (
  bucket_id = 'avatars' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- =====================================================
-- COMENTÁRIOS E DOCUMENTAÇÃO
-- =====================================================

-- Estrutura de pastas no bucket:
-- avatars/
--   ├── {user_id}/
--   │   ├── avatar.jpg
--   │   ├── avatar.png
--   │   └── avatar.webp

-- Limites de segurança:
-- - Tamanho máximo: 5MB
-- - Formatos permitidos: JPEG, JPG, PNG, WebP
-- - Acesso público para visualização
-- - Upload/Update/Delete apenas pelo próprio usuário

-- Para verificar se o bucket foi criado:
-- SELECT * FROM storage.buckets WHERE id = 'avatars';

-- Para verificar as políticas:
-- SELECT * FROM pg_policies WHERE tablename = 'objects' AND policyname LIKE '%avatar%';