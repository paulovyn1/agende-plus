-- =====================================================
-- SCRIPT SQL COMPLETO PARA CONFIGURAÇÃO DO SUPABASE
-- Sistema de Agendamento - Agende v04
-- =====================================================

-- Habilitar extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. TABELA USER_PROFILES
-- =====================================================

CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    clinic_name VARCHAR(255),
    bio TEXT,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT user_profiles_email_check CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT user_profiles_phone_check CHECK (phone IS NULL OR phone ~* '^\(\d{2}\)\s\d{4,5}-\d{4}$'),
    CONSTRAINT user_profiles_user_id_unique UNIQUE (user_id)
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_email ON user_profiles(email);

-- =====================================================
-- 2. TABELA NOTIFICATION_SETTINGS
-- =====================================================

CREATE TABLE IF NOT EXISTS notification_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    email_notifications BOOLEAN DEFAULT true,
    whatsapp_notifications BOOLEAN DEFAULT false,
    push_notifications BOOLEAN DEFAULT true,
    appointment_reminders BOOLEAN DEFAULT true,
    lead_notifications BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraint para garantir um registro por usuário
    CONSTRAINT notification_settings_user_id_unique UNIQUE (user_id)
);

-- Índice para performance
CREATE INDEX IF NOT EXISTS idx_notification_settings_user_id ON notification_settings(user_id);

-- =====================================================
-- 3. TABELA INTEGRATION_SETTINGS
-- =====================================================

CREATE TABLE IF NOT EXISTS integration_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    whatsapp_connected BOOLEAN DEFAULT false,
    whatsapp_token TEXT,
    whatsapp_phone VARCHAR(20),
    google_calendar_connected BOOLEAN DEFAULT false,
    google_calendar_token TEXT,
    google_calendar_refresh_token TEXT,
    google_calendar_email VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT integration_settings_user_id_unique UNIQUE (user_id),
    CONSTRAINT integration_settings_whatsapp_phone_check CHECK (
        whatsapp_phone IS NULL OR whatsapp_phone ~* '^\(\d{2}\)\s\d{4,5}-\d{4}$'
    ),
    CONSTRAINT integration_settings_google_email_check CHECK (
        google_calendar_email IS NULL OR google_calendar_email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
    )
);

-- Índice para performance
CREATE INDEX IF NOT EXISTS idx_integration_settings_user_id ON integration_settings(user_id);

-- =====================================================
-- 4. TABELA TEAM_MEMBERS
-- =====================================================

-- Enum para roles de equipe
CREATE TYPE team_role AS ENUM ('admin', 'manager', 'assistant', 'viewer');

CREATE TABLE IF NOT EXISTS team_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    member_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    role team_role NOT NULL DEFAULT 'viewer',
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'inactive')),
    invited_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    joined_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT team_members_email_check CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
    CONSTRAINT team_members_owner_email_unique UNIQUE (owner_id, email)
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_team_members_owner_id ON team_members(owner_id);
CREATE INDEX IF NOT EXISTS idx_team_members_member_id ON team_members(member_id);
CREATE INDEX IF NOT EXISTS idx_team_members_email ON team_members(email);
CREATE INDEX IF NOT EXISTS idx_team_members_status ON team_members(status);

-- =====================================================
-- 5. TABELA SUBSCRIPTION_PLANS
-- =====================================================

CREATE TABLE IF NOT EXISTS subscription_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    plan_name VARCHAR(50) NOT NULL DEFAULT 'free' CHECK (plan_name IN ('free', 'basic', 'premium', 'enterprise')),
    plan_status VARCHAR(20) DEFAULT 'active' CHECK (plan_status IN ('active', 'inactive', 'cancelled', 'expired')),
    monthly_price DECIMAL(10,2) DEFAULT 0.00,
    yearly_price DECIMAL(10,2) DEFAULT 0.00,
    billing_cycle VARCHAR(20) DEFAULT 'monthly' CHECK (billing_cycle IN ('monthly', 'yearly')),
    max_appointments INTEGER DEFAULT 50,
    max_team_members INTEGER DEFAULT 1,
    features JSONB DEFAULT '{}',
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraint para garantir um plano ativo por usuário
    CONSTRAINT subscription_plans_user_id_unique UNIQUE (user_id)
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_subscription_plans_user_id ON subscription_plans(user_id);
CREATE INDEX IF NOT EXISTS idx_subscription_plans_status ON subscription_plans(plan_status);
CREATE INDEX IF NOT EXISTS idx_subscription_plans_expires_at ON subscription_plans(expires_at);

-- =====================================================
-- 6. TRIGGERS PARA UPDATED_AT
-- =====================================================

-- Função para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para cada tabela
CREATE TRIGGER update_user_profiles_updated_at
    BEFORE UPDATE ON user_profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_notification_settings_updated_at
    BEFORE UPDATE ON notification_settings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_integration_settings_updated_at
    BEFORE UPDATE ON integration_settings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_team_members_updated_at
    BEFORE UPDATE ON team_members
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_subscription_plans_updated_at
    BEFORE UPDATE ON subscription_plans
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 7. POLÍTICAS RLS (ROW LEVEL SECURITY)
-- =====================================================

-- Habilitar RLS em todas as tabelas
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE integration_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- POLÍTICAS PARA USER_PROFILES
-- =====================================================

-- Usuários podem ver e editar apenas seu próprio perfil
CREATE POLICY "Users can view own profile" ON user_profiles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile" ON user_profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profile" ON user_profiles
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own profile" ON user_profiles
    FOR DELETE USING (auth.uid() = user_id);

-- =====================================================
-- POLÍTICAS PARA NOTIFICATION_SETTINGS
-- =====================================================

-- Usuários podem gerenciar apenas suas próprias configurações
CREATE POLICY "Users can view own notification settings" ON notification_settings
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own notification settings" ON notification_settings
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own notification settings" ON notification_settings
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own notification settings" ON notification_settings
    FOR DELETE USING (auth.uid() = user_id);

-- =====================================================
-- POLÍTICAS PARA INTEGRATION_SETTINGS
-- =====================================================

-- Usuários podem gerenciar apenas suas próprias integrações
CREATE POLICY "Users can view own integration settings" ON integration_settings
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own integration settings" ON integration_settings
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own integration settings" ON integration_settings
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own integration settings" ON integration_settings
    FOR DELETE USING (auth.uid() = user_id);

-- =====================================================
-- POLÍTICAS PARA TEAM_MEMBERS
-- =====================================================

-- Proprietários podem gerenciar sua equipe
CREATE POLICY "Owners can view their team members" ON team_members
    FOR SELECT USING (auth.uid() = owner_id);

CREATE POLICY "Owners can invite team members" ON team_members
    FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners can update their team members" ON team_members
    FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "Owners can remove team members" ON team_members
    FOR DELETE USING (auth.uid() = owner_id);

-- Membros podem ver informações da equipe onde participam
CREATE POLICY "Members can view team info" ON team_members
    FOR SELECT USING (auth.uid() = member_id AND status = 'active');

-- =====================================================
-- POLÍTICAS PARA SUBSCRIPTION_PLANS
-- =====================================================

-- Usuários podem ver e gerenciar apenas seu próprio plano
CREATE POLICY "Users can view own subscription plan" ON subscription_plans
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own subscription plan" ON subscription_plans
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own subscription plan" ON subscription_plans
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own subscription plan" ON subscription_plans
    FOR DELETE USING (auth.uid() = user_id);

-- =====================================================
-- 8. DADOS INICIAIS (OPCIONAL)
-- =====================================================

-- Inserir planos padrão para usuários existentes (se necessário)
-- Esta parte pode ser executada separadamente se já houver usuários no sistema

-- =====================================================
-- 9. FUNÇÕES AUXILIARES
-- =====================================================

-- Função para criar configurações padrão quando um usuário se registra
CREATE OR REPLACE FUNCTION create_user_default_settings()
RETURNS TRIGGER AS $$
BEGIN
    -- Criar configurações de notificação padrão
    INSERT INTO notification_settings (user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;
    
    -- Criar configurações de integração padrão
    INSERT INTO integration_settings (user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;
    
    -- Criar plano de assinatura padrão (free)
    INSERT INTO subscription_plans (user_id, plan_name)
    VALUES (NEW.id, 'free')
    ON CONFLICT (user_id) DO NOTHING;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger para criar configurações padrão automaticamente
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION create_user_default_settings();

-- =====================================================
-- COMENTÁRIOS E DOCUMENTAÇÃO
-- =====================================================

COMMENT ON TABLE user_profiles IS 'Perfis de usuário com informações pessoais e da clínica';
COMMENT ON TABLE notification_settings IS 'Configurações de notificação por usuário';
COMMENT ON TABLE integration_settings IS 'Configurações de integrações (WhatsApp, Google Calendar, etc.)';
COMMENT ON TABLE team_members IS 'Membros da equipe e seus roles';
COMMENT ON TABLE subscription_plans IS 'Planos de assinatura e informações de billing';

-- =====================================================
-- FIM DO SCRIPT
-- =====================================================

-- Para verificar se tudo foi criado corretamente, execute:
-- SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name IN ('user_profiles', 'notification_settings', 'integration_settings', 'team_members', 'subscription_plans');