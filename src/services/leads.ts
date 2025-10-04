import { supabase } from '@/integrations/supabase/client';

export interface Lead {
  id?: string;
  name: string;
  phone: string;
  email: string;
  service: string;
  source: string;
  status: string;
  value: string;
  createdAt?: string;
  lastContact?: string;
  priority: "high" | "medium" | "low";
  favorite: boolean;
  notes: string;
}

// Removemos os dados mockados pois agora usamos apenas dados do Supabase

export const leadsService = {
  async getLeads() {
    try {
      // Agora tenta buscar os dados
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) {
        console.error('Erro ao buscar leads:', error);
        return []; // Retorna array vazio em caso de erro
      }
      
      if (!data || data.length === 0) {
        return []; // Retorna array vazio se não houver dados
      }
      
      // Converter os campos do banco para o formato esperado pela interface
      return data.map(item => ({
        id: item.id,
        name: item.name,
        phone: item.phone,
        email: item.email,
        service: item.service,
        source: item.source,
        status: item.status,
        value: item.value,
        createdAt: item.created_at ? new Date(item.created_at).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        lastContact: item.last_contact || 'hoje',
        priority: item.priority as "high" | "medium" | "low",
        favorite: item.favorite || false,
        notes: item.notes || ''
      })) as Lead[];
    } catch (error) {
      console.error('Erro ao buscar leads:', error);
      return []; // Retorna array vazio em caso de erro
    }
  },
  
  // Método para verificar se a tabela existe
  async checkTableExists() {
    try {
      const { error } = await supabase
        .from('leads')
        .select('id')
        .limit(1);
      
      return !error;
    } catch (error) {
      console.error('Erro ao verificar tabela leads:', error);
      return false;
    }
  },
  
  async createLead(lead: Omit<Lead, 'id' | 'createdAt' | 'lastContact'>) {
    try {
      const { data: userData } = await supabase.auth.getUser();
      
      const newLead = {
        name: lead.name,
        phone: lead.phone,
        email: lead.email,
        service: lead.service,
        source: lead.source,
        status: lead.status,
        value: lead.value,
        priority: lead.priority,
        favorite: lead.favorite,
        notes: lead.notes,
        last_contact: 'hoje',
        user_id: userData.user?.id
      };
      
      const { data, error } = await supabase
        .from('leads')
        .insert(newLead)
        .select()
        .single();
      
      if (error) {
        console.error('Erro ao criar lead:', error);
        throw error;
      }
      
      return {
        id: data.id,
        name: data.name,
        phone: data.phone,
        email: data.email,
        service: data.service,
        source: data.source,
        status: data.status,
        value: data.value,
        createdAt: new Date(data.created_at).toISOString().split('T')[0],
        lastContact: data.last_contact,
        priority: data.priority,
        favorite: data.favorite,
        notes: data.notes
      } as Lead;
    } catch (error) {
      console.error('Erro ao criar lead:', error);
      throw error; // Propaga o erro para ser tratado pelo componente
    }
  },
  
  async updateLead(id: string, lead: Partial<Lead>) {
    try {
      // Converter para o formato do banco
      const updateData: Record<string, any> = {};
      
      if (lead.name !== undefined) updateData.name = lead.name;
      if (lead.phone !== undefined) updateData.phone = lead.phone;
      if (lead.email !== undefined) updateData.email = lead.email;
      if (lead.service !== undefined) updateData.service = lead.service;
      if (lead.source !== undefined) updateData.source = lead.source;
      if (lead.status !== undefined) updateData.status = lead.status;
      if (lead.value !== undefined) updateData.value = lead.value;
      if (lead.priority !== undefined) updateData.priority = lead.priority;
      if (lead.favorite !== undefined) updateData.favorite = lead.favorite;
      if (lead.notes !== undefined) updateData.notes = lead.notes;
      if (lead.lastContact !== undefined) updateData.last_contact = lead.lastContact;
      
      const { data, error } = await supabase
        .from('leads')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();
      
      if (error) {
        console.error('Erro ao atualizar lead:', error);
        throw error;
      }
      
      return {
        id: data.id,
        name: data.name,
        phone: data.phone,
        email: data.email,
        service: data.service,
        source: data.source,
        status: data.status,
        value: data.value,
        createdAt: new Date(data.created_at).toISOString().split('T')[0],
        lastContact: data.last_contact,
        priority: data.priority,
        favorite: data.favorite,
        notes: data.notes
      } as Lead;
    } catch (error) {
      console.error('Erro ao atualizar lead:', error);
      throw error; // Propaga o erro para ser tratado pelo componente
    }
  },
  
  async deleteLead(id: string) {
    try {
      const { error } = await supabase
        .from('leads')
        .delete()
        .eq('id', id);
      
      if (error) {
        console.error('Erro ao deletar lead:', error);
        throw error;
      }
      
      return true;
    } catch (error) {
      console.error('Erro ao deletar lead:', error);
      throw error; // Propaga o erro para ser tratado pelo componente
    }
  },
  
  async toggleFavorite(id: string, favorite: boolean) {
    try {
      const { data, error } = await supabase
        .from('leads')
        .update({ favorite })
        .eq('id', id)
        .select()
        .single();
      
      if (error) {
        console.error('Erro ao atualizar favorito:', error);
        throw error;
      }
      
      return {
        id: data.id,
        name: data.name,
        phone: data.phone,
        email: data.email,
        service: data.service,
        source: data.source,
        status: data.status,
        value: data.value,
        createdAt: new Date(data.created_at).toISOString().split('T')[0],
        lastContact: data.last_contact,
        priority: data.priority,
        favorite: data.favorite,
        notes: data.notes
      } as Lead;
    } catch (error) {
      console.error('Erro ao atualizar favorito:', error);
      throw error; // Propaga o erro para ser tratado pelo componente
    }
  }
};