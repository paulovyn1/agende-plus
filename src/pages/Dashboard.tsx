import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Calendar,
  DollarSign,
  Clock,
  TrendingUp,
  MessageSquare,
  Target,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

const kpiData = [
  {
    title: "Total de Leads",
    value: "247",
    change: "+12%",
    changeType: "positive" as const,
    icon: Users,
    description: "vs. mês anterior",
  },
  {
    title: "Clientes Ativos",
    value: "1,439",
    change: "+8%",
    changeType: "positive" as const,
    icon: Target,
    description: "vs. mês anterior",
  },
  {
    title: "Faturamento",
    value: "R$ 45.890",
    change: "+23%",
    changeType: "positive" as const,
    icon: DollarSign,
    description: "este mês",
  },
  {
    title: "Tempo Médio de Atendimento",
    value: "2h 15min",
    change: "-5%",
    changeType: "positive" as const,
    icon: Clock,
    description: "melhoria no tempo",
  },
];

const recentLeads = [
  {
    name: "Ana Costa",
    service: "Botox",
    status: "confirmou",
    value: "R$ 800",
    time: "há 15min",
  },
  {
    name: "Carlos Silva",
    service: "Harmonização Facial",
    status: "anamnese",
    value: "R$ 1.200",
    time: "há 1h",
  },
  {
    name: "Mariana Santos",
    service: "Preenchimento Labial",
    status: "reservou",
    value: "R$ 600",
    time: "há 2h",
  },
];

const upcomingAppointments = [
  {
    client: "Jessica Lima",
    service: "Limpeza de Pele",
    time: "14:00",
    duration: "1h",
  },
  {
    client: "Roberto Melo",
    service: "Massagem Relaxante",
    time: "15:30",
    duration: "1h 30min",
  },
  {
    client: "Sofia Andrade",
    service: "Micropigmentação",
    time: "17:00",
    duration: "2h",
  },
];

export default function Dashboard() {
  const navigate = useNavigate();

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header - Mobile Optimized */}
      <div className="flex flex-col space-y-3 sm:space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
        <div className="space-y-1 sm:space-y-2">
          <h1 className="text-responsive-xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-responsive-sm">
            Visão geral da sua clínica hoje, {new Date().toLocaleDateString("pt-BR", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
        <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-2">
          <Button 
            variant="outline" 
            onClick={() => navigate('/whatsapp')}
            className="w-full sm:w-auto touch-target"
          >
            <MessageSquare className="w-4 h-4 mr-2" />
            WhatsApp
          </Button>
          <Button 
            className="bg-gradient-primary hover:bg-gradient-primary/90 w-full sm:w-auto touch-target"
            onClick={() => navigate('/agenda')}
          >
            <Calendar className="w-4 h-4 mr-2" />
            Novo Agendamento
          </Button>
        </div>
      </div>

      {/* KPIs - Mobile Optimized */}
      <div className="grid-mobile gap-3 sm:gap-4">
        {kpiData.map((kpi) => (
          <Card key={kpi.title} className="border-mobile shadow-mobile bg-gradient-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-3 sm:p-4">
              <CardTitle className="text-responsive-xs font-medium text-muted-foreground">
                {kpi.title}
              </CardTitle>
              <kpi.icon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            </CardHeader>
            <CardContent className="p-3 sm:p-4 pt-0">
              <div className="text-responsive-lg font-bold">{kpi.value}</div>
              <p className="text-xs text-muted-foreground flex items-center mt-1">
                {kpi.changeType === "positive" ? (
                  <ArrowUpRight className="w-3 h-3 text-success mr-1 flex-shrink-0" />
                ) : (
                  <ArrowDownRight className="w-3 h-3 text-destructive mr-1 flex-shrink-0" />
                )}
                <span
                  className={
                    kpi.changeType === "positive" ? "text-success" : "text-destructive"
                  }
                >
                  {kpi.change}
                </span>
                <span className="ml-1 truncate">{kpi.description}</span>
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:gap-6 lg:grid-cols-3">
        {/* Recent Leads */}
        <Card className="border-0 shadow-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold">Leads Recentes</CardTitle>
              <Badge variant="secondary" className="bg-primary/10 text-primary">
                +3 hoje
              </Badge>
            </div>
            <CardDescription>Últimas conversões do funil</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentLeads.map((lead, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium">{lead.name}</p>
                  <p className="text-xs text-muted-foreground">{lead.service}</p>
                </div>
                <div className="text-right space-y-1">
                  <Badge
                    variant={
                      lead.status === "confirmou"
                        ? "default"
                        : lead.status === "anamnese"
                        ? "secondary"
                        : "outline"
                    }
                    className="text-xs"
                  >
                    {lead.status}
                  </Badge>
                  <p className="text-xs text-muted-foreground">{lead.time}</p>
                </div>
              </div>
            ))}
            <Button 
              variant="outline" 
              className="w-full mt-4"
              onClick={() => navigate('/leads')}
            >
              Ver Todos os Leads
            </Button>
          </CardContent>
        </Card>

        {/* Today's Appointments */}
        <Card className="border-0 shadow-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold">Agenda de Hoje</CardTitle>
              <Badge variant="secondary" className="bg-accent/10 text-accent">
                6 agendamentos
              </Badge>
            </div>
            <CardDescription>Próximos atendimentos</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {upcomingAppointments.map((appointment, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium">{appointment.client}</p>
                  <p className="text-xs text-muted-foreground">{appointment.service}</p>
                </div>
                <div className="text-right space-y-1">
                  <p className="text-sm font-medium">{appointment.time}</p>
                  <p className="text-xs text-muted-foreground">{appointment.duration}</p>
                </div>
              </div>
            ))}
            <Button 
              variant="outline" 
              className="w-full mt-4"
              onClick={() => navigate('/agenda')}
            >
              Ver Agenda Completa
            </Button>
          </CardContent>
        </Card>

        {/* Performance Overview */}
        <Card className="border-0 shadow-card">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Desempenho do Mês</CardTitle>
            <CardDescription>Progresso das metas estabelecidas</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Meta de Faturamento</span>
                <span className="text-sm text-muted-foreground">76%</span>
              </div>
              <Progress value={76} className="h-2" />
              <p className="text-xs text-muted-foreground">R$ 45.890 de R$ 60.000</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Novos Clientes</span>
                <span className="text-sm text-muted-foreground">92%</span>
              </div>
              <Progress value={92} className="h-2" />
              <p className="text-xs text-muted-foreground">46 de 50 clientes</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Taxa de Conversão</span>
                <span className="text-sm text-muted-foreground">84%</span>
              </div>
              <Progress value={84} className="h-2" />
              <p className="text-xs text-muted-foreground">Leads para agendamentos</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}