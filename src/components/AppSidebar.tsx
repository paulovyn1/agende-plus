import { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Calendar,
  MessageSquare,
  BarChart3,
  Settings,
  ChevronLeft,
  LogOut,
  Zap,
  Target,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { LogoutConfirmModal } from "@/components/LogoutConfirmModal";

const navigation = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "CRM Pipeline", url: "/crm", icon: Target },
  { title: "Leads", url: "/leads", icon: Users },
  { title: "Agenda", url: "/agenda", icon: Calendar },
  { title: "WhatsApp", url: "/whatsapp", icon: MessageSquare },
  { title: "Relatórios", url: "/relatorios", icon: BarChart3 },
  { title: "Automações", url: "/automacoes", icon: Zap },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const { toast } = useToast();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const currentPath = location.pathname;

  const isActive = (path: string) => {
    if (path === "/") return currentPath === "/";
    return currentPath.startsWith(path);
  };

  const getNavCls = (path: string) =>
    isActive(path)
      ? "bg-gradient-primary text-primary-foreground font-medium shadow-primary"
      : "hover:bg-muted/50 transition-all duration-200";

  const handleLogout = async () => {
    try {
      console.log("Iniciando logout do sidebar...");
      await signOut();
      console.log("Logout realizado com sucesso");
      
      toast({
        title: "Logout realizado",
        description: "Você foi desconectado com sucesso.",
      });
      
      console.log("Redirecionando para /landing...");
      navigate("/landing");
    } catch (error) {
      console.error("Erro durante logout:", error);
      toast({
        title: "Erro no logout",
        description: "Ocorreu um erro ao tentar sair. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const handleLogoutClick = () => {
    setShowLogoutModal(true);
  };

  const handleLogoutConfirm = () => {
    setShowLogoutModal(false);
    handleLogout();
  };

  const handleLogoutCancel = () => {
    setShowLogoutModal(false);
  };

  return (
    <Sidebar className={state === "collapsed" ? "w-16" : "w-64"} collapsible="icon">
      <SidebarContent className="bg-card border-r border-border">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          {state !== "collapsed" && (
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-hero rounded-lg flex items-center justify-center">
                <Calendar className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-lg bg-gradient-hero bg-clip-text text-transparent">
                Agende+
              </span>
            </div>
          )}
          <SidebarTrigger className="h-8 w-8" />
        </div>

        {/* Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel className="text-muted-foreground text-xs font-medium uppercase tracking-wider px-4 py-2">
            {state !== "collapsed" ? "Menu Principal" : ""}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-1 px-2">
              {navigation.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-all duration-200 ${getNavCls(
                        item.url
                      )}`}
                    >
                      <item.icon className="w-5 h-5 flex-shrink-0" />
                      {state !== "collapsed" && (
                        <span className="font-medium">{item.title}</span>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Settings Section */}
        <div className="mt-auto border-t border-border p-2">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <NavLink
                  to="/configuracoes"
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-all duration-200 ${getNavCls(
                    "/configuracoes"
                  )}`}
                >
                  <Settings className="w-5 h-5 flex-shrink-0" />
                  {state !== "collapsed" && <span className="font-medium">Configurações</span>}
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Button
                  variant="ghost"
                  className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                  onClick={handleLogoutClick}
                >
                  <LogOut className="w-5 h-5 flex-shrink-0" />
                  {state !== "collapsed" && <span className="font-medium">Sair</span>}
                </Button>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
      </SidebarContent>

      <LogoutConfirmModal
        isOpen={showLogoutModal}
        onClose={handleLogoutCancel}
        onConfirm={handleLogoutConfirm}
      />
    </Sidebar>
  );
}