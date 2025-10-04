-- =====================================================
-- CONFIGURAÇÃO DE STORAGE PARA ASSETS DO APP AGENDE
-- =====================================================
-- Este arquivo configura buckets de storage para diferentes tipos de imagens
-- utilizadas na estrutura e layout da aplicação

-- =====================================================
-- 1. CRIAÇÃO DOS BUCKETS DE STORAGE
-- =====================================================

-- Bucket para ícones e favicons
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'app-icons',
  'app-icons',
  true,
  2097152, -- 2MB limit
  ARRAY['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp', 'image/x-icon']
);

-- Bucket para imagens de background e hero sections
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'app-backgrounds',
  'app-backgrounds',
  true,
  10485760, -- 10MB limit
  ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
);

-- Bucket para imagens de preview e screenshots
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'app-previews',
  'app-previews',
  true,
  5242880, -- 5MB limit
  ARRAY['image/png', 'image/jpeg', 'image/webp']
);

-- Bucket para logos e branding
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'app-branding',
  'app-branding',
  true,
  5242880, -- 5MB limit
  ARRAY['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp']
);

-- Bucket para ilustrações e gráficos da UI
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'app-illustrations',
  'app-illustrations',
  true,
  5242880, -- 5MB limit
  ARRAY['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp']
);

-- Bucket para assets de marketing (landing page, etc)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'marketing-assets',
  'marketing-assets',
  true,
  10485760, -- 10MB limit
  ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
);

-- =====================================================
-- 2. POLÍTICAS DE ACESSO (RLS - Row Level Security)
-- =====================================================

-- Política para leitura pública de ícones
CREATE POLICY "Public read access for app icons" ON storage.objects
FOR SELECT USING (bucket_id = 'app-icons');

-- Política para leitura pública de backgrounds
CREATE POLICY "Public read access for app backgrounds" ON storage.objects
FOR SELECT USING (bucket_id = 'app-backgrounds');

-- Política para leitura pública de previews
CREATE POLICY "Public read access for app previews" ON storage.objects
FOR SELECT USING (bucket_id = 'app-previews');

-- Política para leitura pública de branding
CREATE POLICY "Public read access for app branding" ON storage.objects
FOR SELECT USING (bucket_id = 'app-branding');

-- Política para leitura pública de ilustrações
CREATE POLICY "Public read access for app illustrations" ON storage.objects
FOR SELECT USING (bucket_id = 'app-illustrations');

-- Política para leitura pública de marketing assets
CREATE POLICY "Public read access for marketing assets" ON storage.objects
FOR SELECT USING (bucket_id = 'marketing-assets');

-- =====================================================
-- 3. POLÍTICAS DE UPLOAD (APENAS ADMINS)
-- =====================================================

-- Função para verificar se o usuário é admin
CREATE OR REPLACE FUNCTION is_admin_user()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM auth.users 
    WHERE id = auth.uid() 
    AND raw_user_meta_data->>'role' = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Políticas de upload para admins em todos os buckets
CREATE POLICY "Admin upload access for app icons" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'app-icons' AND is_admin_user());

CREATE POLICY "Admin upload access for app backgrounds" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'app-backgrounds' AND is_admin_user());

CREATE POLICY "Admin upload access for app previews" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'app-previews' AND is_admin_user());

CREATE POLICY "Admin upload access for app branding" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'app-branding' AND is_admin_user());

CREATE POLICY "Admin upload access for app illustrations" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'app-illustrations' AND is_admin_user());

CREATE POLICY "Admin upload access for marketing assets" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'marketing-assets' AND is_admin_user());

-- =====================================================
-- 4. POLÍTICAS DE ATUALIZAÇÃO E EXCLUSÃO (APENAS ADMINS)
-- =====================================================

-- Políticas de update para admins
CREATE POLICY "Admin update access for app icons" ON storage.objects
FOR UPDATE USING (bucket_id = 'app-icons' AND is_admin_user());

CREATE POLICY "Admin update access for app backgrounds" ON storage.objects
FOR UPDATE USING (bucket_id = 'app-backgrounds' AND is_admin_user());

CREATE POLICY "Admin update access for app previews" ON storage.objects
FOR UPDATE USING (bucket_id = 'app-previews' AND is_admin_user());

CREATE POLICY "Admin update access for app branding" ON storage.objects
FOR UPDATE USING (bucket_id = 'app-branding' AND is_admin_user());

CREATE POLICY "Admin update access for app illustrations" ON storage.objects
FOR UPDATE USING (bucket_id = 'app-illustrations' AND is_admin_user());

CREATE POLICY "Admin update access for marketing assets" ON storage.objects
FOR UPDATE USING (bucket_id = 'marketing-assets' AND is_admin_user());

-- Políticas de delete para admins
CREATE POLICY "Admin delete access for app icons" ON storage.objects
FOR DELETE USING (bucket_id = 'app-icons' AND is_admin_user());

CREATE POLICY "Admin delete access for app backgrounds" ON storage.objects
FOR DELETE USING (bucket_id = 'app-backgrounds' AND is_admin_user());

CREATE POLICY "Admin delete access for app previews" ON storage.objects
FOR DELETE USING (bucket_id = 'app-previews' AND is_admin_user());

CREATE POLICY "Admin delete access for app branding" ON storage.objects
FOR DELETE USING (bucket_id = 'app-branding' AND is_admin_user());

CREATE POLICY "Admin delete access for app illustrations" ON storage.objects
FOR DELETE USING (bucket_id = 'app-illustrations' AND is_admin_user());

CREATE POLICY "Admin delete access for marketing assets" ON storage.objects
FOR DELETE USING (bucket_id = 'marketing-assets' AND is_admin_user());

-- =====================================================
-- 5. TABELA DE METADADOS PARA ORGANIZAÇÃO
-- =====================================================

-- Tabela para catalogar e organizar os assets
CREATE TABLE IF NOT EXISTS app_assets_catalog (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  bucket_id VARCHAR(100) NOT NULL,
  file_path TEXT NOT NULL,
  category VARCHAR(100) NOT NULL, -- 'icon', 'background', 'preview', 'branding', 'illustration', 'marketing'
  subcategory VARCHAR(100), -- 'favicon', 'hero-bg', 'mobile-preview', etc
  dimensions VARCHAR(50), -- '1920x1080', '512x512', etc
  file_size INTEGER,
  mime_type VARCHAR(100),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id)
);

-- Índices para performance
CREATE INDEX idx_app_assets_catalog_bucket ON app_assets_catalog(bucket_id);
CREATE INDEX idx_app_assets_catalog_category ON app_assets_catalog(category);
CREATE INDEX idx_app_assets_catalog_active ON app_assets_catalog(is_active);

-- RLS para a tabela de catálogo
ALTER TABLE app_assets_catalog ENABLE ROW LEVEL SECURITY;

-- Política de leitura pública para o catálogo
CREATE POLICY "Public read access for assets catalog" ON app_assets_catalog
FOR SELECT USING (is_active = true);

-- Política de modificação apenas para admins
CREATE POLICY "Admin full access for assets catalog" ON app_assets_catalog
FOR ALL USING (is_admin_user());

-- =====================================================
-- 6. FUNÇÃO PARA GERAR URLs PÚBLICAS
-- =====================================================

-- Função para gerar URL pública de um asset
CREATE OR REPLACE FUNCTION get_public_asset_url(bucket_name TEXT, file_path TEXT)
RETURNS TEXT AS $$
DECLARE
  base_url TEXT;
BEGIN
  -- Obter a URL base do projeto Supabase
  SELECT 
    CONCAT(
      'https://', 
      current_setting('app.settings.supabase_project_ref', true),
      '.supabase.co/storage/v1/object/public/',
      bucket_name,
      '/',
      file_path
    ) INTO base_url;
  
  RETURN base_url;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 7. TRIGGERS PARA ATUALIZAÇÃO AUTOMÁTICA
-- =====================================================

-- Função para atualizar timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para atualizar updated_at automaticamente
CREATE TRIGGER update_app_assets_catalog_updated_at
  BEFORE UPDATE ON app_assets_catalog
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 8. INSERÇÃO DE DADOS INICIAIS (EXEMPLOS)
-- =====================================================

-- Exemplos de registros no catálogo (opcional)
INSERT INTO app_assets_catalog (name, description, bucket_id, file_path, category, subcategory, dimensions) VALUES
('Favicon Principal', 'Ícone principal da aplicação', 'app-icons', 'favicon.ico', 'icon', 'favicon', '32x32'),
('Logo Agende', 'Logo principal da marca Agende', 'app-branding', 'logo-agende.svg', 'branding', 'logo', 'scalable'),
('Background Hero Landing', 'Imagem de fundo da seção hero da landing page', 'app-backgrounds', 'hero-bg.webp', 'background', 'hero', '1920x1080'),
('Preview Mobile App', 'Screenshot do app em dispositivo móvel', 'app-previews', 'mobile-preview.png', 'preview', 'mobile', '375x812');

-- =====================================================
-- COMENTÁRIOS FINAIS
-- =====================================================

/*
ESTRUTURA DOS BUCKETS CRIADOS:

1. app-icons (2MB): Favicons, ícones da aplicação
2. app-backgrounds (10MB): Imagens de fundo, hero sections
3. app-previews (5MB): Screenshots, previews da aplicação
4. app-branding (5MB): Logos, elementos de marca
5. app-illustrations (5MB): Ilustrações, gráficos da UI
6. marketing-assets (10MB): Assets para marketing e landing page

SEGURANÇA:
- Leitura pública para todos os buckets
- Upload/Update/Delete apenas para usuários admin
- Catálogo com metadados organizados
- RLS habilitado em todas as tabelas

COMO USAR:
1. Execute este script no seu projeto Supabase
2. Configure usuários admin definindo role='admin' no user_metadata
3. Use a função get_public_asset_url() para gerar URLs públicas
4. Organize assets usando a tabela app_assets_catalog

EXEMPLO DE URL GERADA:
https://seu-projeto.supabase.co/storage/v1/object/public/app-icons/favicon.ico
*/