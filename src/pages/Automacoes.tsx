import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Zap,
  Plus,
  Play,
  Pause,
  Settings,
  MessageSquare,
  Calendar,
  Clock,
  User,
  Bot,
  CheckCircle,
  AlertCircle,
  Edit,
  Trash2,
} from "lucide-react";

interface Automation {
  id: string;
  name: string;
  description: string;
  trigger: string;
  action: string;
  status: "active" | "inactive" | "paused";
  executions: number;
  lastRun: string;
  successRate: number;
}

const mockAutomations: Automation[] = [
  {
    id: "1",
    name: "Lembrete de Agendamento",
    description: "Enviar lembrete 24h antes do procedimento",
    trigger: "24h antes do agendamento",
    action: "Enviar WhatsApp",
    status: "active",
    executions: 128,
    lastRun: "há 2 horas",
    successRate: 94,
  },
  {
    id: "2",
    name: "Follow-up Não Comparecimento",
    description: "Mensagem automática para clientes que faltaram",
    trigger: "Cliente não compareceu",
    action: "Enviar WhatsApp + Agendar follow-up",
    status: "active",
    executions: 23,
    lastRun: "ontem",
    successRate: 87,
  },
  {
    id: "3",
    name: "Boas-vindas Novo Lead",
    description: "Mensagem de boas-vindas para novos leads",
    trigger: "Novo lead criado",
    action: "Enviar WhatsApp + Criar tarefa",
    status: "active",
    executions: 67,
    lastRun: "há 30min",
    successRate: 96,
  },
  {
    id: "4",
    name: "Confirmação Automática",
    description: "Solicitar confirmação 2h antes do horário",
    trigger: "2h antes do agendamento",
    action: "Enviar WhatsApp",
    status: "paused",
    executions: 45,
    lastRun: "há 3 dias",
    successRate: 78,
  },
];

const statusColors = {
  active: "bg-green-100 text-green-800",
  inactive: "bg-gray-100 text-gray-800",
  paused: "bg-yellow-100 text-yellow-800",
};

const statusIcons = {
  active: CheckCircle,
  inactive: AlertCircle,
  paused: Pause,
};

export default function Automacoes() {
  const [automations, setAutomations] = useState<Automation[]>(mockAutomations);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const toggleAutomation = (id: string) => {
    setAutomations(automations.map(automation => 
      automation.id === id 
        ? { 
            ...automation, 
            status: automation.status === "active" ? "paused" : "active" 
          }
        : automation
    ));
  };

  const totalExecutions = automations.reduce((acc, auto) => acc + auto.executions, 0);
  const activeAutomations = automations.filter(auto => auto.status === "active").length;
  const avgSuccessRate = Math.round(
    automations.reduce((acc, auto) => acc + auto.successRate, 0) / automations.length
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Automações</h1>
          <p className="text-muted-foreground">
            Configure fluxos automáticos para otimizar seu atendimento
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-primary hover:bg-gradient-primary/90">
              <Plus className="w-4 h-4 mr-2" />
              Nova Automação
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Criar Nova Automação</DialogTitle>
              <DialogDescription>
                Configure um novo fluxo automatizado para sua clínica
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="autoName">Nome da Automação</Label>
                <Input id="autoName" placeholder="Ex: Lembrete de consulta" />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="trigger">Gatilho</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o gatilho" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="novo_lead">Novo lead criado</SelectItem>
                    <SelectItem value="agendamento">Novo agendamento</SelectItem>
                    <SelectItem value="24h_antes">24h antes do procedimento</SelectItem>
                    <SelectItem value="2h_antes">2h antes do procedimento</SelectItem>
                    <SelectItem value="nao_compareceu">Cliente não compareceu</SelectItem>
                    <SelectItem value="procedimento_concluido">Procedimento concluído</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="action">Ação</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a ação" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="whatsapp">Enviar WhatsApp</SelectItem>
                    <SelectItem value="email">Enviar E-mail</SelectItem>
                    <SelectItem value="tarefa">Criar Tarefa</SelectItem>
                    <SelectItem value="mover_lead">Mover Lead no CRM</SelectItem>
                    <SelectItem value="agendar_followup">Agendar Follow-up</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Mensagem</Label>
                <Textarea 
                  id="message" 
                  placeholder="Digite a mensagem que será enviada..."
                  rows={3}
                />
              </div>

              <Button 
                className="w-full bg-gradient-primary hover:bg-gradient-primary/90"
                onClick={() => setIsCreateDialogOpen(false)}
              >
                <Zap className="w-4 h-4 mr-2" />
                Criar Automação
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-0 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Automações Ativas</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeAutomations}</div>
            <p className="text-xs text-muted-foreground">de {automations.length} total</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Execuções</CardTitle>
            <Play className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalExecutions}</div>
            <p className="text-xs text-muted-foreground">este mês</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Sucesso</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgSuccessRate}%</div>
            <p className="text-xs text-muted-foreground">média geral</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tempo Economizado</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">32h</div>
            <p className="text-xs text-muted-foreground">este mês</p>
          </CardContent>
        </Card>
      </div>

      {/* Automations List */}
      <div className="grid gap-6 md:grid-cols-2">
        {automations.map((automation) => {
          const StatusIcon = statusIcons[automation.status];
          return (
            <Card key={automation.id} className="border-0 shadow-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <StatusIcon className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <CardTitle className="text-lg">{automation.name}</CardTitle>
                      <CardDescription>{automation.description}</CardDescription>
                    </div>
                  </div>
                  <Badge className={statusColors[automation.status]}>
                    {automation.status === "active" ? "Ativa" : 
                     automation.status === "paused" ? "Pausada" : "Inativa"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-muted-foreground">Gatilho</div>
                    <div className="font-medium">{automation.trigger}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Ação</div>
                    <div className="font-medium">{automation.action}</div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <div className="text-muted-foreground">Execuções</div>
                    <div className="font-medium">{automation.executions}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Sucesso</div>
                    <div className="font-medium">{automation.successRate}%</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Última execução</div>
                    <div className="font-medium">{automation.lastRun}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm">
                      <Edit className="w-4 h-4 mr-1" />
                      Editar
                    </Button>
                    <Button variant="outline" size="sm">
                      <Settings className="w-4 h-4 mr-1" />
                      Config
                    </Button>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={automation.status === "active"}
                      onCheckedChange={() => toggleAutomation(automation.id)}
                    />
                    <Button variant="ghost" size="sm" className="text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Templates */}
      <Card className="border-0 shadow-card">
        <CardHeader>
          <CardTitle>Templates de Automação</CardTitle>
          <CardDescription>
            Use templates pré-configurados para começar rapidamente
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-primary">
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <MessageSquare className="w-5 h-5 text-primary" />
                  <h3 className="font-medium">Sequência de Boas-vindas</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Série de mensagens para novos leads com apresentação da clínica
                </p>
                <Button variant="outline" className="w-full">
                  Usar Template
                </Button>
              </div>
            </Card>

            <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-accent">
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-5 h-5 text-accent" />
                  <h3 className="font-medium">Confirmação de Consulta</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Lembretes automáticos e solicitação de confirmação
                </p>
                <Button variant="outline" className="w-full">
                  Usar Template
                </Button>
              </div>
            </Card>

            <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer border-l-4 border-l-success">
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <User className="w-5 h-5 text-success" />
                  <h3 className="font-medium">Recuperação de Clientes</h3>
                </div>
                <p className="text-sm text-muted-foreground">
                  Reativar clientes inativos com ofertas especiais
                </p>
                <Button variant="outline" className="w-full">
                  Usar Template
                </Button>
              </div>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}