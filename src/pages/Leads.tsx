import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  Plus,
  Search,
  Filter,
  MessageSquare,
  Calendar,
  Eye,
  Edit,
  MoreHorizontal,
  Star,
  StarOff,
  Loader2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Lead, leadsService } from "@/services/leads";

// Dados mockados para fallback caso ocorra erro na conexão com o Supabase
const fallbackLeads: Lead[] = [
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
  {
    id: "3",
    name: "Mariana Santos",
    phone: "(11) 99999-3333",
    email: "mariana@email.com",
    service: "Preenchimento Labial",
    source: "Indicação",
    status: "reservou",
    value: "R$ 600",
    createdAt: "2024-01-13",
    lastContact: "há 2 dias",
    priority: "medium",
    favorite: true,
    notes: "Cliente fiel, já fez outros procedimentos",
  },
  {
    id: "4",
    name: "Jessica Lima",
    phone: "(11) 99999-4444",
    email: "jessica@email.com",
    service: "Limpeza de Pele",
    source: "WhatsApp",
    status: "lead",
    value: "R$ 150",
    createdAt: "2024-01-12",
    lastContact: "há 3 horas",
    priority: "medium",
    favorite: false,
    notes: "Primeira consulta, interessada em tratamento",
  },
  {
    id: "5",
    name: "Roberto Melo",
    phone: "(11) 99999-5555",
    email: "roberto@email.com",
    service: "Massagem Relaxante",
    source: "Site",
    status: "procedimento",
    value: "R$ 200",
    createdAt: "2024-01-11",
    lastContact: "hoje às 10:00",
    priority: "low",
    favorite: false,
    notes: "Cliente regular, vem mensalmente",
  },
];

const statusColors = {
  lead: "bg-gray-100 text-gray-800",
  anamnese: "bg-blue-100 text-blue-800",
  reservou: "bg-yellow-100 text-yellow-800",
  confirmou: "bg-green-100 text-green-800",
  procedimento: "bg-purple-100 text-purple-800",
};

const priorityColors = {
  high: "text-red-600",
  medium: "text-yellow-600",
  low: "text-green-600",
};

export default function Leads() {
  const navigate = useNavigate();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [isNewLeadOpen, setIsNewLeadOpen] = useState(false);
  const [isEditLeadOpen, setIsEditLeadOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [newLead, setNewLead] = useState({
    name: "",
    phone: "",
    email: "",
    service: "",
    source: "",
    value: "",
    priority: "medium" as "high" | "medium" | "low",
    notes: "",
  });
  
  // Carregar leads do Supabase ao iniciar
  useEffect(() => {
    async function loadLeads() {
      setIsLoading(true);
      try {
        const data = await leadsService.getLeads();
        setLeads(data);
      } catch (error) {
        console.error("Erro ao carregar leads:", error);
        toast.error("Erro ao carregar leads. Usando dados locais.");
        setLeads(fallbackLeads);
      } finally {
        setIsLoading(false);
      }
    }

    loadLeads();
  }, []);

  const filteredLeads = leads.filter((lead) => {
    const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lead.phone.includes(searchTerm) ||
                         lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lead.service.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || lead.status === statusFilter;
    const matchesPriority = priorityFilter === "all" || lead.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const toggleFavorite = (leadId: string) => {
    setLeads(leads.map(lead => 
      lead.id === leadId ? { ...lead, favorite: !lead.favorite } : lead
    ));
  };

  const favoriteLeads = filteredLeads.filter(lead => lead.favorite);
  const recentLeads = filteredLeads.slice(0, 10);

  const handleNewLead = async () => {
    try {
      const leadData = {
        ...newLead,
        status: "lead",
        favorite: false,
      };
      
      const newLeadData = await leadsService.createLead(leadData);
      setLeads([newLeadData, ...leads]);
      
      setNewLead({
        name: "",
        phone: "",
        email: "",
        service: "",
        source: "",
        value: "",
        priority: "medium",
        notes: "",
      });
      
      setIsNewLeadOpen(false);
      toast.success("Lead adicionado com sucesso!");
    } catch (error) {
      console.error("Erro ao adicionar lead:", error);
      toast.error("Erro ao adicionar lead. Tente novamente.");
    }
  };

  const handleEditLead = async () => {
    if (!selectedLead) return;
    
    try {
      const updatedLead = await leadsService.updateLead(selectedLead.id!, selectedLead);
      setLeads(leads.map(lead => 
        lead.id === updatedLead.id ? updatedLead : lead
      ));
      setIsEditLeadOpen(false);
      toast.success("Lead atualizado com sucesso!");
    } catch (error) {
      console.error("Erro ao atualizar lead:", error);
      toast.error("Erro ao atualizar lead. Tente novamente.");
    }
  };

  const handleToggleFavorite = async (lead: Lead) => {
    try {
      const updatedLead = await leadsService.toggleFavorite(lead.id!, !lead.favorite);
      setLeads(leads.map(l => l.id === lead.id ? updatedLead : l));
    } catch (error) {
      console.error("Erro ao atualizar favorito:", error);
      toast.error("Erro ao atualizar favorito. Tente novamente.");
    }
  };

  const handleDeleteLead = async (id: string) => {
    try {
      await leadsService.deleteLead(id);
      setLeads(leads.filter(lead => lead.id !== id));
      toast.success("Lead removido com sucesso!");
    } catch (error) {
      console.error("Erro ao remover lead:", error);
      toast.error("Erro ao remover lead. Tente novamente.");
    }
  };
  
  const handleWhatsApp = (lead: Lead) => {
    navigate('/whatsapp', { state: { selectedLead: lead } });
  };

  const handleSchedule = (lead: Lead) => {
    navigate('/agenda', { state: { selectedLead: lead } });
  };

  const openDetails = (lead: Lead) => {
    setSelectedLead(lead);
    setIsDetailsOpen(true);
  };

  const openEdit = (lead: Lead) => {
    setSelectedLead(lead);
    setIsEditLeadOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Leads</h1>
          <p className="text-muted-foreground">
            Gerencie todos os seus leads e contatos
          </p>
        </div>
        <Dialog open={isNewLeadOpen} onOpenChange={setIsNewLeadOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-primary hover:bg-gradient-primary/90 text-sm sm:text-base">
              <Plus className="w-4 h-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Novo Lead</span>
              <span className="sm:hidden">Novo</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto mx-4">
            <DialogHeader>
              <DialogTitle>Adicionar Novo Lead</DialogTitle>
              <DialogDescription>
                Preencha as informações do novo lead.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome</Label>
                  <Input
                    id="name"
                    value={newLead.name}
                    onChange={(e) => setNewLead({...newLead, name: e.target.value})}
                    placeholder="Nome completo"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefone</Label>
                  <Input
                    id="phone"
                    value={newLead.phone}
                    onChange={(e) => setNewLead({...newLead, phone: e.target.value})}
                    placeholder="(11) 99999-9999"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={newLead.email}
                  onChange={(e) => setNewLead({...newLead, email: e.target.value})}
                  placeholder="email@exemplo.com"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="service">Serviço</Label>
                  <Input
                    id="service"
                    value={newLead.service}
                    onChange={(e) => setNewLead({...newLead, service: e.target.value})}
                    placeholder="Serviço de interesse"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="source">Origem</Label>
                  <Select value={newLead.source} onValueChange={(value) => setNewLead({...newLead, source: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a origem" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Instagram">Instagram</SelectItem>
                      <SelectItem value="Google Ads">Google Ads</SelectItem>
                      <SelectItem value="Indicação">Indicação</SelectItem>
                      <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                      <SelectItem value="Site">Site</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="value">Valor</Label>
                  <Input
                    id="value"
                    value={newLead.value}
                    onChange={(e) => setNewLead({...newLead, value: e.target.value})}
                    placeholder="R$ 0,00"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="priority">Prioridade</Label>
                  <Select value={newLead.priority} onValueChange={(value: "high" | "medium" | "low") => setNewLead({...newLead, priority: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">Alta</SelectItem>
                      <SelectItem value="medium">Média</SelectItem>
                      <SelectItem value="low">Baixa</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Observações</Label>
                <Textarea
                  id="notes"
                  value={newLead.notes}
                  onChange={(e) => setNewLead({...newLead, notes: e.target.value})}
                  placeholder="Observações sobre o lead..."
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsNewLeadOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleNewLead} className="bg-gradient-primary hover:bg-gradient-primary/90">
                Adicionar Lead
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 grid-cols-2 sm:grid-cols-2 md:grid-cols-4">
        <Card className="border-0 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Total de Leads</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center space-x-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm">Carregando...</span>
              </div>
            ) : (
              <>
                <div className="text-xl sm:text-2xl font-bold">{leads.length}</div>
                <p className="text-xs text-muted-foreground">+12% este mês</p>
              </>
            )}
          </CardContent>
        </Card>
        
        <Card className="border-0 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Leads Ativos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">
              {leads.filter(l => ["lead", "anamnese", "reservou"].includes(l.status)).length}
            </div>
            <p className="text-xs text-muted-foreground">No funil de vendas</p>
          </CardContent>
        </Card>
        
        <Card className="border-0 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Conversões</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">
              {leads.filter(l => ["confirmou", "procedimento"].includes(l.status)).length}
            </div>
            <p className="text-xs text-muted-foreground">Taxa: 68%</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs sm:text-sm font-medium">Valor Potencial</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl sm:text-2xl font-bold">R$ 3.950</div>
            <p className="text-xs text-muted-foreground">Leads no funil</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-4">
        <div className="relative flex-1 max-w-full sm:max-w-sm">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar leads..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        
        <div className="flex space-x-2 sm:space-x-4">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[120px] sm:w-[150px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="lead">Lead</SelectItem>
              <SelectItem value="anamnese">Anamnese</SelectItem>
              <SelectItem value="reservou">Reservou</SelectItem>
              <SelectItem value="confirmou">Confirmou</SelectItem>
              <SelectItem value="procedimento">Procedimento</SelectItem>
            </SelectContent>
          </Select>

          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-[120px] sm:w-[150px]">
              <SelectValue placeholder="Prioridade" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              <SelectItem value="high">Alta</SelectItem>
              <SelectItem value="medium">Média</SelectItem>
              <SelectItem value="low">Baixa</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">Todos ({filteredLeads.length})</TabsTrigger>
          <TabsTrigger value="favorites">Favoritos ({favoriteLeads.length})</TabsTrigger>
          <TabsTrigger value="recent">Recentes ({recentLeads.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {/* Desktop Table View */}
          <div className="hidden md:block">
            <Card className="border-0 shadow-card">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]"></TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Contato</TableHead>
                    <TableHead>Serviço</TableHead>
                    <TableHead>Origem</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Prioridade</TableHead>
                    <TableHead>Último Contato</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLeads.map((lead) => (
                    <TableRow key={lead.id}>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleFavorite(lead.id)}
                          className="h-6 w-6 p-0"
                        >
                          {lead.favorite ? (
                            <Star className="h-4 w-4 text-yellow-500 fill-current" />
                          ) : (
                            <StarOff className="h-4 w-4 text-muted-foreground" />
                          )}
                        </Button>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-gradient-primary text-primary-foreground text-xs">
                              {lead.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{lead.name}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="text-sm">{lead.phone}</div>
                          <div className="text-xs text-muted-foreground">{lead.email}</div>
                        </div>
                      </TableCell>
                      <TableCell>{lead.service}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{lead.source}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={statusColors[lead.status as keyof typeof statusColors]}>
                          {lead.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{lead.value}</TableCell>
                      <TableCell>
                        <span className={`font-medium ${priorityColors[lead.priority]}`}>
                          {lead.priority === "high" ? "Alta" : lead.priority === "medium" ? "Média" : "Baixa"}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {lead.lastContact}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Ações</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => openDetails(lead)}>
                              <Eye className="mr-2 h-4 w-4" />
                              Ver detalhes
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => openEdit(lead)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onClick={() => handleWhatsApp(lead)}>
                              <MessageSquare className="mr-2 h-4 w-4" />
                              WhatsApp
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleSchedule(lead)}>
                              <Calendar className="mr-2 h-4 w-4" />
                              Agendar
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden space-y-4">
            {filteredLeads.map((lead) => (
              <Card key={lead.id} className="border-0 shadow-card p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-gradient-primary text-primary-foreground">
                        {lead.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">{lead.name}</div>
                      <div className="text-sm text-muted-foreground">{lead.service}</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleFavorite(lead.id)}
                      className="h-6 w-6 p-0"
                    >
                      {lead.favorite ? (
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      ) : (
                        <StarOff className="h-4 w-4 text-muted-foreground" />
                      )}
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Ações</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => openDetails(lead)}>
                          <Eye className="mr-2 h-4 w-4" />
                          Ver detalhes
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openEdit(lead)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleWhatsApp(lead)}>
                          <MessageSquare className="mr-2 h-4 w-4" />
                          WhatsApp
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleSchedule(lead)}>
                          <Calendar className="mr-2 h-4 w-4" />
                          Agendar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Contato:</span>
                    <div className="text-right">
                      <div className="text-sm">{lead.phone}</div>
                      <div className="text-xs text-muted-foreground">{lead.email}</div>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Status:</span>
                    <Badge className={statusColors[lead.status as keyof typeof statusColors]}>
                      {lead.status}
                    </Badge>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Origem:</span>
                    <Badge variant="outline">{lead.source}</Badge>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Valor:</span>
                    <span className="text-sm font-medium">{lead.value}</span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Prioridade:</span>
                    <span className={`text-sm font-medium ${priorityColors[lead.priority]}`}>
                      {lead.priority === "high" ? "Alta" : lead.priority === "medium" ? "Média" : "Baixa"}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Último contato:</span>
                    <span className="text-sm text-muted-foreground">{lead.lastContact}</span>
                  </div>
                </div>

                <div className="flex space-x-2 mt-4">
                  <Button onClick={() => handleWhatsApp(lead)} size="sm" className="flex-1">
                    <MessageSquare className="w-3 h-3 mr-1" />
                    WhatsApp
                  </Button>
                  <Button onClick={() => handleSchedule(lead)} variant="outline" size="sm" className="flex-1">
                    <Calendar className="w-3 h-3 mr-1" />
                    Agendar
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="favorites">
          <Card className="border-0 shadow-card">
            <CardHeader>
              <CardTitle>Leads Favoritos</CardTitle>
              <CardDescription>Seus leads marcados como favoritos</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {favoriteLeads.map((lead) => (
                  <Card key={lead.id} className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-gradient-primary text-primary-foreground">
                            {lead.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{lead.name}</div>
                          <div className="text-sm text-muted-foreground">{lead.service}</div>
                        </div>
                      </div>
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Status:</span>
                        <Badge className={statusColors[lead.status as keyof typeof statusColors]}>
                          {lead.status}
                        </Badge>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Valor:</span>
                        <span className="font-medium">{lead.value}</span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recent">
          <Card className="border-0 shadow-card">
            <CardHeader>
              <CardTitle>Leads Recentes</CardTitle>
              <CardDescription>Últimos leads adicionados ao sistema</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentLeads.map((lead) => (
                  <div key={lead.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-gradient-primary text-primary-foreground">
                          {lead.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{lead.name}</div>
                        <div className="text-sm text-muted-foreground">{lead.service} • {lead.source}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">{lead.value}</div>
                      <div className="text-sm text-muted-foreground">{lead.createdAt}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Modal de Detalhes do Lead */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto mx-4">{/* Mobile optimized modal */}
          <DialogHeader>
            <DialogTitle>Detalhes do Lead</DialogTitle>
            <DialogDescription>
              Informações completas do lead
            </DialogDescription>
          </DialogHeader>
          {selectedLead && (
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <Avatar className="h-16 w-16">
                  <AvatarFallback className="bg-gradient-primary text-primary-foreground text-xl">
                    {selectedLead.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-semibold">{selectedLead.name}</h3>
                  <p className="text-muted-foreground">{selectedLead.service}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleFavorite(selectedLead.id)}
                  className="ml-auto"
                >
                  {selectedLead.favorite ? (
                    <Star className="h-5 w-5 text-yellow-500 fill-current" />
                  ) : (
                    <StarOff className="h-5 w-5 text-muted-foreground" />
                  )}
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Telefone</Label>
                  <p className="text-sm text-muted-foreground">{selectedLead.phone}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Email</Label>
                  <p className="text-sm text-muted-foreground">{selectedLead.email}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Origem</Label>
                  <Badge variant="outline">{selectedLead.source}</Badge>
                </div>
                <div>
                  <Label className="text-sm font-medium">Status</Label>
                  <Badge className={statusColors[selectedLead.status as keyof typeof statusColors]}>
                    {selectedLead.status}
                  </Badge>
                </div>
                <div>
                  <Label className="text-sm font-medium">Valor</Label>
                  <p className="text-sm font-semibold">{selectedLead.value}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Prioridade</Label>
                  <span className={`text-sm font-medium ${priorityColors[selectedLead.priority]}`}>
                    {selectedLead.priority === "high" ? "Alta" : selectedLead.priority === "medium" ? "Média" : "Baixa"}
                  </span>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium">Observações</Label>
                <p className="text-sm text-muted-foreground mt-1">{selectedLead.notes}</p>
              </div>

              <div>
                <Label className="text-sm font-medium">Histórico</Label>
                <div className="mt-2 space-y-2">
                  <div className="text-sm">
                    <span className="text-muted-foreground">Criado em:</span> {selectedLead.createdAt}
                  </div>
                  <div className="text-sm">
                    <span className="text-muted-foreground">Último contato:</span> {selectedLead.lastContact}
                  </div>
                </div>
              </div>

              <div className="flex space-x-2">
                <Button onClick={() => handleWhatsApp(selectedLead)} className="flex-1">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  WhatsApp
                </Button>
                <Button onClick={() => handleSchedule(selectedLead)} variant="outline" className="flex-1">
                  <Calendar className="w-4 h-4 mr-2" />
                  Agendar
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Modal de Edição do Lead */}
      <Dialog open={isEditLeadOpen} onOpenChange={setIsEditLeadOpen}>
        <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto mx-4">{/* Mobile optimized modal */}
          <DialogHeader>
            <DialogTitle>Editar Lead</DialogTitle>
            <DialogDescription>
              Atualize as informações do lead.
            </DialogDescription>
          </DialogHeader>
          {selectedLead && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name">Nome</Label>
                  <Input
                    id="edit-name"
                    value={selectedLead.name}
                    onChange={(e) => setSelectedLead({...selectedLead, name: e.target.value})}
                    placeholder="Nome completo"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-phone">Telefone</Label>
                  <Input
                    id="edit-phone"
                    value={selectedLead.phone}
                    onChange={(e) => setSelectedLead({...selectedLead, phone: e.target.value})}
                    placeholder="(11) 99999-9999"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={selectedLead.email}
                  onChange={(e) => setSelectedLead({...selectedLead, email: e.target.value})}
                  placeholder="email@exemplo.com"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-service">Serviço</Label>
                  <Input
                    id="edit-service"
                    value={selectedLead.service}
                    onChange={(e) => setSelectedLead({...selectedLead, service: e.target.value})}
                    placeholder="Serviço de interesse"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-source">Origem</Label>
                  <Select value={selectedLead.source} onValueChange={(value) => setSelectedLead({...selectedLead, source: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Instagram">Instagram</SelectItem>
                      <SelectItem value="Google Ads">Google Ads</SelectItem>
                      <SelectItem value="Indicação">Indicação</SelectItem>
                      <SelectItem value="WhatsApp">WhatsApp</SelectItem>
                      <SelectItem value="Site">Site</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-value">Valor</Label>
                  <Input
                    id="edit-value"
                    value={selectedLead.value}
                    onChange={(e) => setSelectedLead({...selectedLead, value: e.target.value})}
                    placeholder="R$ 0,00"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-priority">Prioridade</Label>
                  <Select value={selectedLead.priority} onValueChange={(value: "high" | "medium" | "low") => setSelectedLead({...selectedLead, priority: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">Alta</SelectItem>
                      <SelectItem value="medium">Média</SelectItem>
                      <SelectItem value="low">Baixa</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-notes">Observações</Label>
                <Textarea
                  id="edit-notes"
                  value={selectedLead.notes}
                  onChange={(e) => setSelectedLead({...selectedLead, notes: e.target.value})}
                  placeholder="Observações sobre o lead..."
                  rows={3}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditLeadOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleEditLead} className="bg-gradient-primary hover:bg-gradient-primary/90">
              Salvar Alterações
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}