import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
  DialogFooter,
} from "@/components/ui/dialog";
import { Calendar, ChevronLeft, ChevronRight, Clock, Plus, User, Eye, CalendarDays } from "lucide-react";
import { toast } from "sonner";

interface Appointment {
  id: string;
  client: string;
  service: string;
  time: string;
  duration: string;
  status: "confirmado" | "pendente" | "cancelado" | "concluido";
  value: string;
  phone: string;
  email?: string;
  notes?: string;
}

interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  service: string;
  source: string;
  status: string;
  value: string;
  createdAt: string;
  lastContact: string;
  priority: "high" | "medium" | "low";
  favorite: boolean;
  notes: string;
}

const mockAppointments: Appointment[] = [
  {
    id: "1",
    client: "Ana Costa",
    service: "Botox",
    time: "09:00",
    duration: "1h",
    status: "confirmado",
    value: "R$ 800",
    phone: "(11) 99999-1111",
  },
  {
    id: "2",
    client: "Carlos Silva",
    service: "Harmonização Facial",
    time: "10:30",
    duration: "2h",
    status: "confirmado",
    value: "R$ 1.200",
    phone: "(11) 99999-2222",
  },
  {
    id: "3",
    client: "Mariana Santos",
    service: "Preenchimento Labial",
    time: "14:00",
    duration: "1h 30min",
    status: "pendente",
    value: "R$ 600",
    phone: "(11) 99999-3333",
  },
  {
    id: "4",
    client: "Jessica Lima",
    service: "Limpeza de Pele",
    time: "15:30",
    duration: "1h",
    status: "confirmado",
    value: "R$ 150",
    phone: "(11) 99999-4444",
  },
  {
    id: "5",
    client: "Roberto Melo",
    service: "Massagem Relaxante",
    time: "17:00",
    duration: "1h 30min",
    status: "confirmado",
    value: "R$ 200",
    phone: "(11) 99999-5555",
  },
];

// Mock clients data
const mockClients: Client[] = [
  {
    id: "1",
    name: "Ana Costa",
    phone: "(11) 99999-1111",
    email: "ana@email.com",
    service: "Botox",
    source: "Instagram",
    status: "confirmou",
    value: "R$ 800",
    createdAt: "2024-01-15",
    lastContact: "hoje às 14:30",
    priority: "high",
    favorite: true,
    notes: "Cliente interessada em tratamento completo",
  },
  {
    id: "2",
    name: "Carlos Silva",
    phone: "(11) 99999-2222",
    email: "carlos@email.com",
    service: "Harmonização Facial",
    source: "Google Ads",
    status: "anamnese",
    value: "R$ 1.200",
    createdAt: "2024-01-14",
    lastContact: "ontem às 16:45",
    priority: "high",
    favorite: false,
    notes: "Tem evento em 2 semanas, quer resultado natural",
  },
];

const timeSlots = Array.from({ length: 10 }, (_, i) => {
  const hour = 9 + i;
  return `${hour.toString().padStart(2, "0")}:00`;
});

const statusColors = {
  confirmado: "bg-green-100 text-green-800",
  pendente: "bg-yellow-100 text-yellow-800",
  cancelado: "bg-red-100 text-red-800",
  concluido: "bg-blue-100 text-blue-800",
};

const priorityColors = {
  high: "text-red-600",
  medium: "text-yellow-600",
  low: "text-green-600",
};

export default function Agenda() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<"day" | "week" | "month">("day");
  const [appointments, setAppointments] = useState<Appointment[]>(mockAppointments);
  const [isNewAppointmentOpen, setIsNewAppointmentOpen] = useState(false);
  const [isClientDetailsOpen, setIsClientDetailsOpen] = useState(false);
  const [isAvailableSlotsOpen, setIsAvailableSlotsOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>("");
  const [newAppointment, setNewAppointment] = useState({
    client: "",
    service: "",
    date: "",
    time: "",
    duration: "",
    value: "",
    notes: "",
  });

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("pt-BR", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const goToPreviousDay = () => {
    const newDate = new Date(currentDate);
    if (viewMode === "day") {
      newDate.setDate(newDate.getDate() - 1);
    } else if (viewMode === "week") {
      newDate.setDate(newDate.getDate() - 7);
    } else if (viewMode === "month") {
      newDate.setMonth(newDate.getMonth() - 1);
    }
    setCurrentDate(newDate);
  };

  const goToNextDay = () => {
    const newDate = new Date(currentDate);
    if (viewMode === "day") {
      newDate.setDate(newDate.getDate() + 1);
    } else if (viewMode === "week") {
      newDate.setDate(newDate.getDate() + 7);
    } else if (viewMode === "month") {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const getAppointmentAtTime = (time: string) => {
    return appointments.find(apt => apt.time === time);
  };

  const getClientByName = (name: string) => {
    return mockClients.find(client => client.name === name);
  };

  const openClientDetails = (clientName: string) => {
    const client = getClientByName(clientName);
    if (client) {
      setSelectedClient(client);
      setIsClientDetailsOpen(true);
    }
  };

  const handleNewAppointment = () => {
    const id = (appointments.length + 1).toString();
    const appointment: Appointment = {
      id,
      client: newAppointment.client,
      service: newAppointment.service,
      time: newAppointment.time,
      duration: newAppointment.duration,
      status: "pendente",
      value: newAppointment.value,
      phone: "",
      notes: newAppointment.notes,
    };
    setAppointments([...appointments, appointment]);
    setNewAppointment({
      client: "",
      service: "",
      date: "",
      time: "",
      duration: "",
      value: "",
      notes: "",
    });
    setIsNewAppointmentOpen(false);
    toast.success("Agendamento criado com sucesso!");
  };

  const scheduleAtTime = (time: string) => {
    setSelectedTimeSlot(time);
    setNewAppointment({...newAppointment, time});
    setIsNewAppointmentOpen(true);
  };

  const getAvailableSlots = () => {
    return timeSlots.filter(time => !getAppointmentAtTime(time));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Agenda</h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Gerencie seus agendamentos e horários
          </p>
        </div>
        <Dialog open={isNewAppointmentOpen} onOpenChange={setIsNewAppointmentOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-primary hover:bg-gradient-primary/90 text-sm sm:text-base">
              <Plus className="w-4 h-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Novo Agendamento</span>
              <span className="sm:hidden">Novo</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto mx-4">
            <DialogHeader>
              <DialogTitle>Novo Agendamento</DialogTitle>
              <DialogDescription>
                Preencha as informações do agendamento.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="client">Cliente</Label>
                <Input
                  id="client"
                  value={newAppointment.client}
                  onChange={(e) => setNewAppointment({...newAppointment, client: e.target.value})}
                  placeholder="Nome do cliente"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="service">Serviço</Label>
                  <Input
                    id="service"
                    value={newAppointment.service}
                    onChange={(e) => setNewAppointment({...newAppointment, service: e.target.value})}
                    placeholder="Serviço"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duration">Duração</Label>
                  <Select value={newAppointment.duration} onValueChange={(value) => setNewAppointment({...newAppointment, duration: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Duração" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30min">30 minutos</SelectItem>
                      <SelectItem value="1h">1 hora</SelectItem>
                      <SelectItem value="1h 30min">1h 30min</SelectItem>
                      <SelectItem value="2h">2 horas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="time">Horário</Label>
                  <Select value={newAppointment.time} onValueChange={(value) => setNewAppointment({...newAppointment, time: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Horário" />
                    </SelectTrigger>
                    <SelectContent>
                      {timeSlots.map((time) => (
                        <SelectItem key={time} value={time}>{time}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="value">Valor</Label>
                  <Input
                    id="value"
                    value={newAppointment.value}
                    onChange={(e) => setNewAppointment({...newAppointment, value: e.target.value})}
                    placeholder="R$ 0,00"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Observações</Label>
                <Textarea
                  id="notes"
                  value={newAppointment.notes}
                  onChange={(e) => setNewAppointment({...newAppointment, notes: e.target.value})}
                  placeholder="Observações sobre o agendamento..."
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsNewAppointmentOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleNewAppointment} className="bg-gradient-primary hover:bg-gradient-primary/90">
                Criar Agendamento
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Controls */}
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-4">
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={goToPreviousDay}>
              <ChevronLeft className="w-4 h-4" />
              <span className="sr-only">Anterior</span>
            </Button>
            <Button variant="outline" size="sm" onClick={goToToday}>
              Hoje
            </Button>
            <Button variant="outline" size="sm" onClick={goToNextDay}>
              <ChevronRight className="w-4 h-4" />
              <span className="sr-only">Próximo</span>
            </Button>
          </div>
          <div className="text-base sm:text-lg font-semibold text-center sm:text-left">
            {formatDate(currentDate)}
          </div>
        </div>

        <Select value={viewMode} onValueChange={(value) => setViewMode(value as "day" | "week" | "month")}>
          <SelectTrigger className="w-full sm:w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="day">Dia</SelectItem>
            <SelectItem value="week">Semana</SelectItem>
            <SelectItem value="month">Mês</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Stats */}
      <div className="grid gap-4 grid-cols-2 sm:grid-cols-2 md:grid-cols-4">
        <Card className="border-0 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Agendamentos Hoje</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">{appointments.length}</div>
            <p className="text-xs text-muted-foreground">+2 vs. ontem</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Confirmados</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {appointments.filter(a => a.status === "confirmado").length}
            </div>
            <p className="text-xs text-muted-foreground">Taxa: 80%</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Faturamento Previsto</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R$ 2.950</div>
            <p className="text-xs text-muted-foreground">Para hoje</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Ocupação</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">75%</div>
            <p className="text-xs text-muted-foreground">8h disponíveis</p>
          </CardContent>
        </Card>
      </div>

      {/* Calendar View */}
      <div className="grid gap-6 lg:grid-cols-4">
        {/* Time Schedule */}
        <div className="lg:col-span-3">
          <Card className="border-0 shadow-card">
            <CardHeader>
              <CardTitle>Horários do Dia</CardTitle>
              <CardDescription>
                Visualização detalhada dos agendamentos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {timeSlots.map((time) => {
                  const appointment = getAppointmentAtTime(time);
                  return (
                    <div
                      key={time}
                      className={`flex items-center p-3 sm:p-4 border rounded-lg transition-colors cursor-pointer ${
                        appointment ? "hover:bg-muted/30" : "hover:bg-primary/5"
                      }`}
                      onClick={() => appointment ? openClientDetails(appointment.client) : scheduleAtTime(time)}
                    >
                      <div className="w-12 sm:w-16 text-xs sm:text-sm font-medium text-muted-foreground">
                        {time}
                      </div>
                      {appointment ? (
                        <div className="flex-1 flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
                          <div className="flex items-center space-x-3">
                            <Avatar className="h-6 w-6 sm:h-8 sm:w-8">
                              <AvatarFallback className="bg-gradient-primary text-primary-foreground text-xs">
                                {appointment.client.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium text-sm sm:text-base">{appointment.client}</div>
                              <div className="text-xs sm:text-sm text-muted-foreground">
                                {appointment.service} • {appointment.duration}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2 sm:space-x-3">
                            <Badge className={statusColors[appointment.status]}>
                              {appointment.status}
                            </Badge>
                            <div className="text-xs sm:text-sm font-medium">{appointment.value}</div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex-1 text-xs sm:text-sm text-muted-foreground">
                          Horário disponível - Clique para agendar
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          <Card className="border-0 shadow-card">
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">Ações Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                className="w-full bg-gradient-primary hover:bg-gradient-primary/90"
                onClick={() => setIsNewAppointmentOpen(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                Novo Agendamento
              </Button>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => setViewMode("week")}
              >
                <CalendarDays className="w-4 h-4 mr-2" />
                Ver Semana
              </Button>
              <Dialog open={isAvailableSlotsOpen} onOpenChange={setIsAvailableSlotsOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full">
                    <Clock className="w-4 h-4 mr-2" />
                    Horários Livres
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[400px] mx-4">
                  <DialogHeader>
                    <DialogTitle>Horários Livres</DialogTitle>
                    <DialogDescription>
                      Horários disponíveis para hoje
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {getAvailableSlots().map((time) => (
                      <Button
                        key={time}
                        variant="outline"
                        className="w-full justify-start"
                        onClick={() => {
                          scheduleAtTime(time);
                          setIsAvailableSlotsOpen(false);
                        }}
                      >
                        <Clock className="w-4 h-4 mr-2" />
                        {time}
                      </Button>
                    ))}
                  </div>
                </DialogContent>
              </Dialog>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card">
            <CardHeader>
              <CardTitle className="text-base sm:text-lg">Próximos Agendamentos</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {appointments.slice(0, 3).map((appointment) => (
                <div 
                  key={appointment.id} 
                  className="space-y-2 p-2 rounded-lg hover:bg-muted/30 cursor-pointer transition-colors"
                  onClick={() => openClientDetails(appointment.client)}
                >
                  <div className="flex items-center justify-between">
                    <div className="font-medium text-sm">{appointment.client}</div>
                    <div className="text-xs text-muted-foreground">{appointment.time}</div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {appointment.service}
                  </div>
                  <Badge className={statusColors[appointment.status]}>
                    {appointment.status}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modal de Detalhes do Cliente */}
      <Dialog open={isClientDetailsOpen} onOpenChange={setIsClientDetailsOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto mx-4">
          <DialogHeader>
            <DialogTitle>Detalhes do Cliente</DialogTitle>
            <DialogDescription>
              Informações completas do cliente
            </DialogDescription>
          </DialogHeader>
          {selectedClient && (
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="bg-gradient-primary text-primary-foreground text-xl">
                    {selectedClient.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-semibold">{selectedClient.name}</h3>
                  <p className="text-muted-foreground">{selectedClient.service}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Telefone</Label>
                  <p className="text-sm text-muted-foreground">{selectedClient.phone}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Email</Label>
                  <p className="text-sm text-muted-foreground">{selectedClient.email}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Origem</Label>
                  <Badge variant="outline">{selectedClient.source}</Badge>
                </div>
                <div>
                  <Label className="text-sm font-medium">Status</Label>
                  <Badge>{selectedClient.status}</Badge>
                </div>
                <div>
                  <Label className="text-sm font-medium">Valor</Label>
                  <p className="text-sm font-semibold">{selectedClient.value}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Prioridade</Label>
                  <span className={`text-sm font-medium ${priorityColors[selectedClient.priority]}`}>
                    {selectedClient.priority === "high" ? "Alta" : selectedClient.priority === "medium" ? "Média" : "Baixa"}
                  </span>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Observações</Label>
                <p className="text-sm text-muted-foreground mt-1">{selectedClient.notes}</p>
              </div>

              <div>
                <Label className="text-sm font-medium">Histórico</Label>
                <div className="mt-2 space-y-2">
                  <div className="text-sm">
                    <span className="text-muted-foreground">Criado em:</span> {selectedClient.createdAt}
                  </div>
                  <div className="text-sm">
                    <span className="text-muted-foreground">Último contato:</span> {selectedClient.lastContact}
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}