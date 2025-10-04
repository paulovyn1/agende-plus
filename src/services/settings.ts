import { supabase } from '@/integrations/supabase/client';

// Interfaces para tipagem
export interface UserProfile {
  id?: string;
  user_id?: string;
  name: string;
  email: string;
  phone?: string;
  clinic_name?: string;
  bio?: string;
  avatar_url?: string;
  created_at?: string;
  updated_at?: string;
}

export interface NotificationSettings {
  id?: string;
  user_id?: string;
  email_notifications: boolean;
  whatsapp_notifications: boolean;
  push_notifications: boolean;
  appointment_reminders: boolean;
  lead_notifications: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface IntegrationSettings {
  id?: string;
  user_id?: string;
  whatsapp_connected: boolean;
  whatsapp_token?: string;
  google_calendar_connected: boolean;
  google_calendar_token?: string;
  whatsapp_phone?: string | null;
  google_calendar_refresh_token?: string | null;
  google_calendar_email?: string | null;
  created_at?: string;
  updated_at?: string;
}

export type TeamRole = 'admin' | 'manager' | 'assistant' | 'viewer';
export type TeamStatus = 'pending' | 'active' | 'inactive';

export interface TeamMember {
  id?: string;
  owner_id?: string;
  member_id?: string | null;
  name: string;
  email: string;
  role: TeamRole;
  status?: TeamStatus;
  invited_at?: string;
  joined_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface SubscriptionPlan {
  id?: string;
  user_id?: string;
  plan_name: 'free' | 'basic' | 'premium' | 'enterprise';
  plan_status: 'active' | 'inactive' | 'cancelled' | 'expired';
  monthly_price?: number;
  yearly_price?: number;
  billing_cycle: 'monthly' | 'yearly';
  max_appointments?: number;
  max_team_members?: number;
  features?: any;
  started_at?: string;
  expires_at?: string | null;
  updated_at?: string;
}

export const settingsService = {
  // User Profile Services
  async getUserProfile(): Promise<UserProfile | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Erro ao buscar perfil:', error);
        throw error;
      }

      return data || null;
    } catch (error) {
      console.error('Erro ao buscar perfil do usuário:', error);
      return null;
    }
  },

  async createOrUpdateUserProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');
      const { id, created_at, updated_at, ...rest } = profile;
      // Remover campos de timestamp e id para evitar erro de casting
      const profileData = {
        ...rest,
        user_id: user.id,
        email: user.email || rest.email,
      } as Record<string, any>;
      // Remover strings vazias que possam conflitar com tipos (ex: timestamps)
      Object.keys(profileData).forEach((key) => {
        if (profileData[key] === '') delete profileData[key];
      });

      const { data, error } = await supabase
        .from('user_profiles')
        .upsert(profileData, { onConflict: 'user_id' })
        .select()
        .single();

      if (error) {
        console.error('Erro ao salvar perfil:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Erro ao criar/atualizar perfil:', error);
      throw error;
    }
  },

  // Alias para compatibilidade com o componente
  async updateUserProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
    return await this.createOrUpdateUserProfile(profile);
  },

  // Notification Settings Services
  async getNotificationSettings(): Promise<NotificationSettings | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const { data, error } = await supabase
        .from('notification_settings')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Erro ao buscar configurações de notificação:', error);
        throw error;
      }

      return data || null;
    } catch (error) {
      console.error('Erro ao buscar configurações de notificação:', error);
      return null;
    }
  },

  async createOrUpdateNotificationSettings(settings: Partial<NotificationSettings>): Promise<NotificationSettings> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');
      const { id, created_at, updated_at, ...rest } = settings;
      const settingsData = {
        ...rest,
        user_id: user.id,
      } as Record<string, any>;
      Object.keys(settingsData).forEach((key) => {
        if (settingsData[key] === '') delete settingsData[key];
      });

      const { data, error } = await supabase
        .from('notification_settings')
        .upsert(settingsData, { onConflict: 'user_id' })
        .select()
        .single();

      if (error) {
        console.error('Erro ao salvar configurações de notificação:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Erro ao criar/atualizar configurações de notificação:', error);
      throw error;
    }
  },

  // Alias para compatibilidade com o componente
  async updateNotificationSettings(settings: Partial<NotificationSettings>): Promise<NotificationSettings> {
    return await this.createOrUpdateNotificationSettings(settings);
  },

  // Integration Settings Services
  async getIntegrationSettings(): Promise<IntegrationSettings | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const { data, error } = await supabase
        .from('integration_settings')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Erro ao buscar configurações de integração:', error);
        throw error;
      }

      return data || null;
    } catch (error) {
      console.error('Erro ao buscar configurações de integração:', error);
      return null;
    }
  },

  async createOrUpdateIntegrationSettings(settings: Partial<IntegrationSettings>): Promise<IntegrationSettings> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');
      const { id, created_at, updated_at, ...rest } = settings;
      const settingsData = {
        ...rest,
        user_id: user.id,
      } as Record<string, any>;
      Object.keys(settingsData).forEach((key) => {
        if (settingsData[key] === '') delete settingsData[key];
      });

      const { data, error } = await supabase
        .from('integration_settings')
        .upsert(settingsData, { onConflict: 'user_id' })
        .select()
        .single();

      if (error) {
        console.error('Erro ao salvar configurações de integração:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Erro ao criar/atualizar configurações de integração:', error);
      throw error;
    }
  },

  // Alias para compatibilidade com o componente
  async updateIntegrationSettings(settings: Partial<IntegrationSettings>): Promise<IntegrationSettings> {
    return await this.createOrUpdateIntegrationSettings(settings);
  },

  // Team Members Services
  async getTeamMembers(): Promise<TeamMember[]> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const { data, error } = await supabase
        .from('team_members')
        .select('*')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao buscar membros da equipe:', error);
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Erro ao buscar membros da equipe:', error);
      return [];
    }
  },

  async inviteTeamMember(email: string, role: TeamRole = 'viewer'): Promise<TeamMember> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const nameFromEmail = email.includes('@') ? email.split('@')[0] : email;
      const teamMemberData = {
        owner_id: user.id,
        member_id: null,
        name: nameFromEmail,
        email,
        role,
        status: 'pending' as TeamStatus,
      };

      const { data, error } = await supabase
        .from('team_members')
        .insert(teamMemberData)
        .select()
        .single();

      if (error) {
        console.error('Erro ao convidar membro da equipe:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Erro ao convidar membro da equipe:', error);
      throw error;
    }
  },

  async updateTeamMember(id: string, updates: Partial<TeamMember>): Promise<TeamMember> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const { data, error } = await supabase
        .from('team_members')
        .update(updates)
        .eq('id', id)
        .eq('owner_id', user.id)
        .select()
        .single();

      if (error) {
        console.error('Erro ao atualizar membro da equipe:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Erro ao atualizar membro da equipe:', error);
      throw error;
    }
  },

  async removeTeamMember(id: string): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const { error } = await supabase
        .from('team_members')
        .delete()
        .eq('id', id)
        .eq('owner_id', user.id);

      if (error) {
        console.error('Erro ao remover membro da equipe:', error);
        throw error;
      }
    } catch (error) {
      console.error('Erro ao remover membro da equipe:', error);
      throw error;
    }
  },

  // Subscription Plan Services
  async getSubscriptionPlan(): Promise<SubscriptionPlan | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const { data, error } = await supabase
        .from('subscription_plans')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Erro ao buscar plano de assinatura:', error);
        throw error;
      }

      return data || null;
    } catch (error) {
      console.error('Erro ao buscar plano de assinatura:', error);
      return null;
    }
  },

  async createOrUpdateSubscriptionPlan(plan: Partial<SubscriptionPlan>): Promise<SubscriptionPlan> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const planData = {
        ...plan,
        user_id: user.id,
      };

      const { data, error } = await supabase
        .from('subscription_plans')
        .upsert(planData, { onConflict: 'user_id' })
        .select()
        .single();

      if (error) {
        console.error('Erro ao salvar plano de assinatura:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Erro ao criar/atualizar plano de assinatura:', error);
      throw error;
    }
  },

  // Password Change Service (uses Supabase Auth)
  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    try {
      // Primeiro, verificar se a senha atual está correta
      const { data: { user } } = await supabase.auth.getUser();
      if (!user?.email) throw new Error('Usuário não autenticado');

      // Tentar fazer login com a senha atual para verificar
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });

      if (signInError) {
        throw new Error('Senha atual incorreta');
      }

      // Se a senha atual estiver correta, atualizar para a nova senha
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        console.error('Erro ao alterar senha:', updateError);
        throw updateError;
      }
    } catch (error) {
      console.error('Erro ao alterar senha:', error);
      throw error;
    }
  },
};