import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useUserProfile } from '@/contexts/UserProfileContext';
import { useToast } from '@/hooks/use-toast';
import { 
  User, 
  Bell, 
  Smartphone, 
  Calendar, 
  Key, 
  CreditCard, 
  Users, 
  Save, 
  Plus, 
  Edit, 
  Trash2, 
  MoreVertical,
  Eye,
  EyeOff,
  Loader2,
  UserPlus,
  Send
} from 'lucide-react';
import { settingsService } from '@/services/settings';
import type { 
  UserProfile, 
  NotificationSettings, 
  IntegrationSettings, 
  TeamMember, 
  SubscriptionPlan 
} from '@/services/settings';
import { useResponsive } from '@/hooks/useResponsive';
import { 
  validateProfile, 
  validateTeamInvite, 
  validatePassword, 
  validatePasswordConfirmation,
  sanitizeString 
} from '@/utils/validation';
import { AvatarUpload } from '@/components/AvatarUpload';

export default function Configuracoes() {
  const { isMobile, isTablet } = useResponsive();
  const { user } = useAuth();
  const { profile: contextProfile, updateProfile, refreshProfile } = useUserProfile();
  const { toast } = useToast();
  
  // Estados para dados do Supabase
  const [profile, setProfile] = useState<UserProfile>({
    id: '',
    name: '',
    email: '',
    phone: '',
    clinic_name: '',
    bio: '',
    avatar_url: ''
  });

  const [notifications, setNotifications] = useState<NotificationSettings>({
    id: '',
    user_id: '',
    email_notifications: true,
    whatsapp_notifications: true,
    push_notifications: true,
    appointment_reminders: true,
    lead_notifications: true
  });

  const [integrations, setIntegrations] = useState<IntegrationSettings>({
    id: '',
    user_id: '',
    whatsapp_connected: false,
    whatsapp_phone: null,
    google_calendar_connected: false,
    google_calendar_email: null
  });

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [subscriptionPlan, setSubscriptionPlan] = useState<SubscriptionPlan | null>(null);

  // Estados para UI
  const [isLoading, setIsLoading] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  // Estados para formulários
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [inviteData, setInviteData] = useState({
    email: '',
    role: 'member' as 'admin' | 'member' | 'viewer'
  });

  // Carregar dados do Supabase
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [profileData, notificationsData, integrationsData, teamData, planData] = await Promise.all([
          settingsService.getUserProfile(),
          settingsService.getNotificationSettings(),
          settingsService.getIntegrationSettings(),
          settingsService.getTeamMembers(),
          settingsService.getSubscriptionPlan()
        ]);

        if (profileData) setProfile(profileData);
        if (notificationsData) setNotifications(notificationsData);
        if (integrationsData) setIntegrations(integrationsData);
        if (teamData) setTeamMembers(teamData);
        if (planData) setSubscriptionPlan(planData);
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
        toast.error('Erro ao carregar configurações');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // Handlers com validação
  const handleSaveProfile = async () => {
    const validation = validateProfile(profile);
    if (!validation.isValid) {
      toast.error(validation.errors[0]);
      return;
    }

    setIsLoading(true);
    try {
      const sanitizedProfile = {
        ...profile,
        name: sanitizeString(profile.name),
        clinic_name: sanitizeString(profile.clinic_name),
        bio: sanitizeString(profile.bio || '')
      };

      await settingsService.updateUserProfile(sanitizedProfile);
      
      // Atualizar o contexto global após salvar
      await updateProfile(sanitizedProfile);
      
      toast.success('Perfil atualizado com sucesso!');
    } catch (error) {
      console.error('Erro ao salvar perfil:', error);
      toast.error('Erro ao salvar perfil');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAvatarChange = async (url: string | null) => {
    setProfile({ ...profile, avatar_url: url });
    
    // Atualizar o contexto global imediatamente
    if (contextProfile) {
      await updateProfile({ ...contextProfile, avatar_url: url });
    }
  };

  const handleSaveNotifications = async () => {
    setIsLoading(true);
    try {
      await settingsService.updateNotificationSettings(notifications);
      toast.success('Preferências de notificação atualizadas!');
    } catch (error) {
      console.error('Erro ao salvar notificações:', error);
      toast.error('Erro ao salvar notificações');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveIntegrations = async () => {
    setIsLoading(true);
    try {
      await settingsService.updateIntegrationSettings(integrations);
      toast.success('Integrações atualizadas com sucesso!');
    } catch (error) {
      console.error('Erro ao salvar integrações:', error);
      toast.error('Erro ao salvar integrações');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!passwordData.currentPassword) {
      toast.error('Informe sua senha atual.');
      return;
    }
    const passwordValidation = validatePassword(passwordData.newPassword);
    if (!passwordValidation.isValid) {
      toast.error(passwordValidation.errors[0]);
      return;
    }

    const confirmValidation = validatePasswordConfirmation(
      passwordData.newPassword, 
      passwordData.confirmPassword
    );
    if (!confirmValidation.isValid) {
      toast.error(confirmValidation.errors[0]);
      return;
    }

    setIsLoading(true);
    try {
      await settingsService.changePassword(passwordData.currentPassword, passwordData.newPassword);
      toast.success('Senha alterada com sucesso!');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      console.error('Erro ao alterar senha:', error);
      toast.error('Erro ao alterar senha');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInviteMember = async () => {
    const validation = validateTeamInvite(inviteData);
    if (!validation.isValid) {
      toast.error(validation.errors[0]);
      return;
    }

    setIsLoading(true);
    try {
      const newMember = await settingsService.inviteTeamMember(
        sanitizeString(inviteData.email),
        inviteData.role
      );
      if (newMember) {
        setTeamMembers([...teamMembers, newMember]);
        setInviteData({ email: '', role: 'viewer' });
        toast.success('Convite enviado com sucesso!');
      }
    } catch (error) {
      console.error('Erro ao convidar membro:', error);
      toast.error('Erro ao enviar convite');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditMember = async (memberId: string) => {
    // Implementar edição de membro
    toast.success('Funcionalidade de edição será implementada em breve');
  };

  const handleRemoveMember = async (memberId: string) => {
    setIsLoading(true);
    try {
      await settingsService.removeTeamMember(memberId);
      setTeamMembers(teamMembers.filter(member => member.id !== memberId));
      toast.success('Membro removido com sucesso!');
    } catch (error) {
      console.error('Erro ao remover membro:', error);
      toast.error('Erro ao remover membro');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateMemberRole = async (memberId: string, newRole: 'admin' | 'manager') => {
    setIsLoading(true);
    try {
      await settingsService.updateTeamMember(memberId, { role: newRole });
      setTeamMembers(teamMembers.map(member => 
        member.id === memberId ? { ...member, role: newRole } : member
      ));
      toast.success('Função atualizada com sucesso!');
    } catch (error) {
      console.error('Erro ao atualizar função:', error);
      toast.error('Erro ao atualizar função');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading && !profile.id) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 sm:p-8 safe-area-inset">
      <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-responsive-xl font-bold text-gray-900">
            Configurações
          </h1>
          <p className="text-responsive-sm text-gray-600">
            Gerencie suas preferências e configurações da conta
          </p>
        </div>

        <Tabs 
          value={activeTab} 
          onValueChange={setActiveTab} 
          className="space-y-4 sm:space-y-6"
        >
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 h-auto sm:h-10">
            <div className="sm:hidden col-span-2 grid grid-cols-2 gap-1">
              <TabsTrigger value="profile" className="text-xs flex flex-col gap-1 py-3 touch-target">
                <User className="w-4 h-4" />
                Perfil
              </TabsTrigger>
              <TabsTrigger value="more" className="text-xs flex flex-col gap-1 py-3 touch-target">
                <MoreVertical className="w-4 h-4" />
                Mais
              </TabsTrigger>
            </div>
            <div className="hidden sm:contents">
              <TabsTrigger value="profile" className="text-xs touch-target">
                <User className="w-4 h-4 mr-1" />
                Perfil
              </TabsTrigger>
              <TabsTrigger value="notifications" className="text-xs touch-target">
                <Bell className="w-4 h-4 mr-1" />
                Notificações
              </TabsTrigger>
              <TabsTrigger value="integrations" className="text-xs touch-target">
                <Smartphone className="w-4 h-4 mr-1" />
                Integrações
              </TabsTrigger>
              <TabsTrigger value="security" className="text-xs touch-target">
                <Key className="w-4 h-4 mr-1" />
                Segurança
              </TabsTrigger>
              <TabsTrigger value="team" className="text-xs touch-target">
                <Users className="w-4 h-4 mr-1" />
                Equipe
              </TabsTrigger>
            </div>
          </TabsList>

          {/* Mobile Navigation */}
          <TabsContent value="more" className="sm:hidden space-y-4">
            <Card className="border-mobile shadow-mobile">
              <CardHeader className="pb-4">
                <CardTitle className="text-responsive-lg">Mais Opções</CardTitle>
                <CardDescription className="text-responsive-sm">
                  Acesse todas as configurações
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant="ghost"
                  className="w-full justify-start touch-target text-responsive-sm"
                  onClick={() => setActiveTab('notifications')}
                >
                  <Bell className="w-4 h-4 mr-2" />
                  Notificações
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start touch-target text-responsive-sm"
                  onClick={() => setActiveTab('integrations')}
                >
                  <Smartphone className="w-4 h-4 mr-2" />
                  Integrações
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start touch-target text-responsive-sm"
                  onClick={() => setActiveTab('security')}
                >
                  <Key className="w-4 h-4 mr-2" />
                  Segurança
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start touch-target text-responsive-sm"
                  onClick={() => setActiveTab('team')}
                >
                  <Users className="w-4 h-4 mr-2" />
                  Equipe
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Profile Settings */}
          <TabsContent value="profile" className="space-y-4 sm:space-y-6">
            <Card className="border-mobile shadow-mobile">
              <CardHeader className="pb-4 sm:pb-6">
                <CardTitle className="text-responsive-lg">Configurações do Perfil</CardTitle>
                <CardDescription className="text-responsive-sm">
                  Gerencie suas informações pessoais e da clínica
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 sm:space-y-6">
                {/* Avatar Section */}
                <div className="flex flex-col items-center space-y-4 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-6">
                  <AvatarUpload
                    currentAvatarUrl={profile.avatar_url}
                    onAvatarChange={handleAvatarChange}
                    size="lg"
                  />
                </div>

                {/* Personal Information */}
                <div className="space-y-4">
                  <h3 className="text-responsive-lg font-semibold">Informações Pessoais</h3>
                  <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-responsive-sm">Nome Completo</Label>
                      <Input
                        id="name"
                        value={profile.name}
                        onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                        placeholder="Seu nome completo"
                        className="touch-target"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-responsive-sm">E-mail</Label>
                      <Input
                        id="email"
                        type="email"
                        value={profile.email}
                        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                        placeholder="seu@email.com"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Telefone</Label>
                      <Input
                        id="phone"
                        value={profile.phone}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                        placeholder="(11) 99999-9999"
                      />
                    </div>
                  </div>
                </div>

                {/* Clinic Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Informações da Clínica</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="clinicName">Nome da Clínica</Label>
                      <Input
                        id="clinicName"
                        value={profile.clinic_name}
                        onChange={(e) => setProfile({ ...profile, clinic_name: e.target.value })}
                        placeholder="Nome da sua clínica"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bio">Descrição</Label>
                      <Textarea
                        id="bio"
                        value={profile.bio || ''}
                        onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                        placeholder="Breve descrição sobre você ou sua clínica"
                        className="min-h-[100px]"
                      />
                    </div>
                  </div>
                </div>

                <Button 
                  onClick={handleSaveProfile}
                  className={`bg-gradient-primary hover:bg-gradient-primary/90 ${isMobile ? 'w-full' : ''}`}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Salvando...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Salvar Perfil
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications */}
          {(!isMobile || activeTab === 'notifications') && (
            <TabsContent value="notifications" className="space-y-6">
              {isMobile && (
                <Button
                  variant="ghost"
                  onClick={() => setActiveTab('more')}
                  className="mb-4"
                >
                  ← Voltar
                </Button>
              )}
              <Card className="border-0 shadow-card">
                <CardHeader>
                  <CardTitle>Preferências de Notificação</CardTitle>
                  <CardDescription>
                    Configure como você deseja receber notificações
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Notificações por E-mail</Label>
                        <p className="text-sm text-muted-foreground">
                          Receba atualizações importantes por e-mail
                        </p>
                      </div>
                      <Switch
                        checked={notifications.email_notifications}
                        onCheckedChange={(checked) => 
                          setNotifications({ ...notifications, email_notifications: checked })
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Notificações WhatsApp</Label>
                        <p className="text-sm text-muted-foreground">
                          Receba lembretes via WhatsApp
                        </p>
                      </div>
                      <Switch
                        checked={notifications.whatsapp_notifications}
                        onCheckedChange={(checked) => 
                          setNotifications({ ...notifications, whatsapp_notifications: checked })
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Notificações Push</Label>
                        <p className="text-sm text-muted-foreground">
                          Notificações no navegador
                        </p>
                      </div>
                      <Switch
                        checked={notifications.push_notifications}
                        onCheckedChange={(checked) => 
                          setNotifications({ ...notifications, push_notifications: checked })
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Lembretes de Consulta</Label>
                        <p className="text-sm text-muted-foreground">
                          Lembretes automáticos de consultas
                        </p>
                      </div>
                      <Switch
                        checked={notifications.appointment_reminders}
                        onCheckedChange={(checked) => 
                          setNotifications({ ...notifications, appointment_reminders: checked })
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Notificações de Leads</Label>
                        <p className="text-sm text-muted-foreground">
                          Alertas sobre novos leads
                        </p>
                      </div>
                      <Switch
                        checked={notifications.lead_notifications}
                        onCheckedChange={(checked) => 
                          setNotifications({ ...notifications, lead_notifications: checked })
                        }
                      />
                    </div>
                  </div>

                  <Button 
                    onClick={handleSaveNotifications}
                    className={`bg-gradient-primary hover:bg-gradient-primary/90 ${isMobile ? 'w-full' : ''}`}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Salvando...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Salvar Preferências
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* Integrations */}
          {(!isMobile || activeTab === 'integrations') && (
            <TabsContent value="integrations" className="space-y-6">
              {isMobile && (
                <Button
                  variant="ghost"
                  onClick={() => setActiveTab('more')}
                  className="mb-4"
                >
                  ← Voltar
                </Button>
              )}
              <Card className="border-0 shadow-card">
                <CardHeader>
                  <CardTitle>Integrações</CardTitle>
                  <CardDescription>
                    Conecte suas ferramentas favoritas
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className={`grid gap-6 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                    {/* WhatsApp Business */}
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-green-100 rounded-lg">
                          <Smartphone className="w-5 h-5 text-green-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold">WhatsApp Business</h3>
                          <p className="text-sm text-muted-foreground">
                            {integrations.whatsapp_connected ? 'Conectado' : 'Não conectado'}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant={integrations.whatsapp_connected ? "destructive" : "default"}
                        size="sm"
                        onClick={() => setIntegrations({
                          ...integrations,
                          whatsapp_connected: !integrations.whatsapp_connected
                        })}
                      >
                        {integrations.whatsapp_connected ? 'Desconectar' : 'Conectar'}
                      </Button>
                    </div>

                    {/* Google Calendar */}
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <Calendar className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold">Google Calendar</h3>
                          <p className="text-sm text-muted-foreground">
                            {integrations.google_calendar_connected ? 'Conectado' : 'Não conectado'}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant={integrations.google_calendar_connected ? "destructive" : "default"}
                        size="sm"
                        onClick={() => setIntegrations({
                          ...integrations,
                          google_calendar_connected: !integrations.google_calendar_connected
                        })}
                      >
                        {integrations.google_calendar_connected ? 'Desconectar' : 'Conectar'}
                      </Button>
                    </div>
                  </div>

                  <Button 
                    onClick={handleSaveIntegrations}
                    className={`bg-gradient-primary hover:bg-gradient-primary/90 ${isMobile ? 'w-full' : ''}`}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Salvando...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Salvar Integrações
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* Security */}
          {(!isMobile || activeTab === 'security') && (
            <TabsContent value="security" className="space-y-6">
              {isMobile && (
                <Button
                  variant="ghost"
                  onClick={() => setActiveTab('more')}
                  className="mb-4"
                >
                  ← Voltar
                </Button>
              )}
              <Card className="border-0 shadow-card">
                <CardHeader>
                  <CardTitle>Configurações de Segurança</CardTitle>
                  <CardDescription>
                    Gerencie sua senha e configurações de segurança
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Change Password */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Alterar Senha</h3>
                    <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                      <div className="space-y-2">
                        <Label htmlFor="currentPassword">Senha Atual</Label>
                        <div className="relative">
                          <Input
                            id="currentPassword"
                            type={showCurrentPassword ? "text" : "password"}
                            value={passwordData.currentPassword}
                            onChange={(e) => setPasswordData({ 
                              ...passwordData, 
                              currentPassword: e.target.value 
                            })}
                            placeholder="Digite sua senha atual"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                          >
                            {showCurrentPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="newPassword">Nova Senha</Label>
                        <div className="relative">
                          <Input
                            id="newPassword"
                            type={showNewPassword ? "text" : "password"}
                            value={passwordData.newPassword}
                            onChange={(e) => setPasswordData({ 
                              ...passwordData, 
                              newPassword: e.target.value 
                            })}
                            placeholder="Digite sua nova senha"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                          >
                            {showNewPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="confirmPassword">Confirmar Nova Senha</Label>
                        <div className="relative">
                          <Input
                            id="confirmPassword"
                            type={showConfirmPassword ? "text" : "password"}
                            value={passwordData.confirmPassword}
                            onChange={(e) => setPasswordData({ 
                              ...passwordData, 
                              confirmPassword: e.target.value 
                            })}
                            placeholder="Confirme sua nova senha"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          >
                            {showConfirmPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                    <Button 
                      onClick={handleChangePassword}
                      className={`bg-gradient-primary hover:bg-gradient-primary/90 ${isMobile ? 'w-full' : ''}`}
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Alterando...
                        </>
                      ) : (
                        <>
                          <Key className="w-4 h-4 mr-2" />
                          Alterar Senha
                        </>
                      )}
                    </Button>
                  </div>

                  {/* Two-Factor Authentication */}
                  <div className="space-y-4 pt-6 border-t">
                    <h3 className="text-lg font-semibold">Autenticação de Dois Fatores</h3>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Ativar 2FA</Label>
                        <p className="text-sm text-muted-foreground">
                          Adicione uma camada extra de segurança à sua conta
                        </p>
                      </div>
                      <Switch
                        checked={false}
                        onCheckedChange={() => {
                          toast.success('Funcionalidade de 2FA será implementada em breve.');
                        }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* Team */}
          {(!isMobile || activeTab === 'team') && (
            <TabsContent value="team" className="space-y-6">
              {isMobile && (
                <Button
                  variant="ghost"
                  onClick={() => setActiveTab('more')}
                  className="mb-4"
                >
                  ← Voltar
                </Button>
              )}
              <Card className="border-0 shadow-card">
                <CardHeader className={`${isMobile ? 'space-y-4' : 'flex flex-row items-center justify-between space-y-0 pb-2'}`}>
                  <div className="space-y-1">
                    <CardTitle>Gerenciar Equipe</CardTitle>
                    <CardDescription>
                      Convide e gerencie membros da sua equipe
                    </CardDescription>
                  </div>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className={`bg-gradient-primary hover:bg-gradient-primary/90 ${isMobile ? 'w-full' : ''}`}>
                        <UserPlus className="w-4 h-4 mr-2" />
                        Convidar Membro
                      </Button>
                    </DialogTrigger>
                    <DialogContent className={`${isMobile ? 'w-[95vw] max-w-[95vw]' : 'sm:max-w-[425px]'}`}>
                      <DialogHeader>
                        <DialogTitle>Convidar Novo Membro</DialogTitle>
                        <DialogDescription>
                          Envie um convite para um novo membro da equipe
                        </DialogDescription>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="inviteEmail">E-mail</Label>
                          <Input
                            id="inviteEmail"
                            type="email"
                            value={inviteData.email}
                            onChange={(e) => setInviteData({ 
                              ...inviteData, 
                              email: e.target.value 
                            })}
                            placeholder="email@exemplo.com"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="inviteRole">Função</Label>
                          <Select
                            value={inviteData.role}
                            onValueChange={(value) => setInviteData({ 
                              ...inviteData, 
                              role: value as 'admin' | 'member' | 'viewer'
                            })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione uma função" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="admin">Administrador</SelectItem>
                              <SelectItem value="manager">Gerente</SelectItem>
                              <SelectItem value="viewer">Visualizador</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className={`flex ${isMobile ? 'flex-col space-y-2' : 'justify-end space-x-2'}`}>
                        <Button 
                          onClick={handleInviteMember}
                          className="bg-gradient-primary hover:bg-gradient-primary/90"
                          disabled={isLoading}
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Enviando...
                            </>
                          ) : (
                            <>
                              <Send className="w-4 h-4 mr-2" />
                              Enviar Convite
                            </>
                          )}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {teamMembers.map((member) => (
                      <div 
                        key={member.id} 
                        className={`flex items-center justify-between p-4 border rounded-lg ${
                          isMobile ? 'flex-col space-y-3' : ''
                        }`}
                      >
                        <div className={`flex items-center space-x-3 ${isMobile ? 'w-full' : ''}`}>
                          <Avatar>
                            <AvatarFallback className="bg-gradient-primary text-primary-foreground">
                              {member.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div className={isMobile ? 'flex-1' : ''}>
                            <p className="font-medium">{member.name}</p>
                            <p className="text-sm text-muted-foreground">{member.email}</p>
                            <Badge variant="secondary" className="mt-1">
                              {member.role === 'admin' ? 'Administrador' : 
                               member.role === 'manager' ? 'Gerente' : 'Visualizador'}
                            </Badge>
                          </div>
                        </div>
                        <div className={`flex items-center space-x-2 ${isMobile ? 'w-full justify-end' : ''}`}>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditMember(member.id)}
                          >
                            <Edit className="w-4 h-4" />
                            {!isMobile && <span className="ml-1">Editar</span>}
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleRemoveMember(member.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                            {!isMobile && <span className="ml-1">Remover</span>}
                          </Button>
                        </div>
                      </div>
                    ))}
                    
                    {teamMembers.length === 0 && (
                      <div className="text-center py-8">
                        <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">
                          Nenhum membro da equipe ainda. Convide alguém para começar!
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}
      </Tabs>
      </div>
    </div>
  );
}