import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Plus,
  Search,
  Filter,
  Phone,
  MessageSquare,
  Calendar,
  DollarSign,
  Clock,
  User,
  Mail,
  MapPin,
  Star,
  X,
} from "lucide-react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  DragOverEvent,
} from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { leadsService, Lead as ServiceLead } from "@/services/leads";
import { toast } from "sonner";

// Definindo os status possíveis para os leads no pipeline
type LeadStatus = "lead" | "anamnese" | "reservou" | "confirmou" | "procedimento" | "compareceu" | "nao_compareceu" | "remarcou";

// Interface para o Lead no contexto do CRM, estendendo a interface do serviço
interface Lead extends Omit<ServiceLead, 'status'> {
  status: LeadStatus;
  avatar?: string;
  address?: string;
  age?: number;
  history: Array<{
    date: string;
    action: string;
    description: string;
  }>;
}

const statusConfig = {
  lead: { label: "Lead", color: "bg-gray-100 text-gray-800", count: 0 },
  anamnese: { label: "Anamnese", color: "bg-blue-100 text-blue-800", count: 0 },
  reservou: { label: "Reservou", color: "bg-yellow-100 text-yellow-800", count: 0 },
  confirmou: { label: "Confirmou", color: "bg-green-100 text-green-800", count: 0 },
  procedimento: { label: "Procedimento", color: "bg-purple-100 text-purple-800", count: 0 },
  compareceu: { label: "Compareceu", color: "bg-emerald-100 text-emerald-800", count: 0 },
  nao_compareceu: { label: "Não Compareceu", color: "bg-red-100 text-red-800", count: 0 },
  remarcou: { label: "Remarcou", color: "bg-orange-100 text-orange-800", count: 0 },
};

// Componente do Card Draggable
interface DraggableLeadCardProps {
  lead: Lead;
  onClick: () => void;
}

function DraggableLeadCard({ lead, onClick }: DraggableLeadCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: lead.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1000 : 1,
  };

  return (
    <Card 
      ref={setNodeRef} 
      style={style} 
      {...attributes} 
      {...listeners}
      className="cursor-grab active:cursor-grabbing bg-white border border-gray-200 hover:shadow-md transition-all duration-200 touch-target"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <CardContent className="p-3 sm:p-4">
        <div className="flex items-start justify-between mb-2 sm:mb-3">
          <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
            <Avatar className="h-8 w-8 sm:h-10 sm:w-10 flex-shrink-0">
              <AvatarImage src={lead.avatar} />
              <AvatarFallback className="text-xs sm:text-sm">
                {lead.name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <h4 className="font-medium text-sm sm:text-base truncate">{lead.name}</h4>
              <p className="text-xs sm:text-sm text-muted-foreground truncate">{lead.phone}</p>
            </div>
          </div>
          <Badge variant="secondary" className="text-xs flex-shrink-0 ml-2">
            R$ {lead.value?.toLocaleString() || '0'}
          </Badge>
        </div>
        
        <div className="space-y-1 sm:space-y-2">
          <p className="text-xs sm:text-sm font-medium text-gray-900 truncate">{lead.service}</p>
          {lead.notes && (
            <p className="text-xs text-muted-foreground line-clamp-2">{lead.notes}</p>
          )}
        </div>
        
        <div className="flex items-center justify-between mt-2 sm:mt-3 pt-2 sm:pt-3 border-t border-gray-100">
          <div className="flex space-x-1 sm:space-x-2">
            <Button size="sm" variant="ghost" className="h-7 w-7 sm:h-8 sm:w-8 p-0 touch-target">
              <Phone className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
            <Button size="sm" variant="ghost" className="h-7 w-7 sm:h-8 sm:w-8 p-0 touch-target">
              <MessageSquare className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
            <Button size="sm" variant="ghost" className="h-7 w-7 sm:h-8 sm:w-8 p-0 touch-target">
              <Calendar className="h-3 w-3 sm:h-4 sm:w-4" />
            </Button>
          </div>
          <div className="flex items-center text-xs text-muted-foreground">
            <Clock className="h-3 w-3 mr-1" />
            <span className="hidden sm:inline">
              {new Date(lead.createdAt || '').toLocaleDateString()}
            </span>
            <span className="sm:hidden">
              {new Date(lead.createdAt || '').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Componente da Coluna
interface KanbanColumnProps {
  status: LeadStatus;
  config: typeof statusConfig[LeadStatus];
  leads: Lead[];
  onLeadClick: (lead: Lead) => void;
}

function KanbanColumn({ status, config, leads, onLeadClick }: KanbanColumnProps) {
  const { setNodeRef } = useDroppable({
    id: status,
  });

  return (
    <div className="flex-shrink-0 w-72 sm:w-80 md:w-96">
      <div className="bg-gray-50 rounded-lg p-3 sm:p-4 h-full">
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <div className="flex items-center space-x-2">
            <Badge className={`${config.color} text-xs sm:text-sm px-2 py-1`}>
              {config.label}
            </Badge>
            <span className="text-xs sm:text-sm text-muted-foreground">
              {leads.length}
            </span>
          </div>
        </div>
        
        <div 
          ref={setNodeRef}
          className="space-y-2 sm:space-y-3 min-h-[400px] sm:min-h-[500px]"
        >
          <SortableContext items={leads.map(lead => lead.id)} strategy={verticalListSortingStrategy}>
            {leads.map((lead) => (
              <DraggableLeadCard
                key={lead.id}
                lead={lead}
                onClick={() => onLeadClick(lead)}
              />
            ))}
          </SortableContext>
        </div>
      </div>
    </div>
  );
}

// Modal de detalhes do Lead
interface LeadDetailsModalProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
}

function LeadDetailsModal({ lead, isOpen, onClose }: LeadDetailsModalProps) {
  if (!lead) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Avatar className="h-12 w-12">
                <AvatarImage src={lead.avatar} />
                <AvatarFallback className="bg-gradient-primary text-primary-foreground">
                  {lead.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div>
                <DialogTitle className="text-xl">{lead.name}</DialogTitle>
                <DialogDescription className="text-base">
                  {lead.service} • {lead.value}
                </DialogDescription>
              </div>
            </div>
            <Badge className={statusConfig[lead.status].color}>
              {statusConfig[lead.status].label}
            </Badge>
          </div>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          {/* Informações de Contato */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Informações de Contato</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm">{lead.phone}</span>
              </div>
              {lead.email && (
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">{lead.email}</span>
                </div>
              )}
              {lead.address && (
                <div className="flex items-center space-x-2 col-span-full">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">{lead.address}</span>
                </div>
              )}
              {lead.age && (
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">{lead.age} anos</span>
                </div>
              )}
            </div>
          </div>

          {/* Notas */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Observações</h3>
            <p className="text-sm text-muted-foreground bg-muted p-3 rounded-lg">
              {lead.notes}
            </p>
          </div>

          {/* Histórico */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Histórico</h3>
            <div className="space-y-3">
              {lead.history.map((item, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 bg-muted rounded-lg">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">{item.action}</p>
                      <span className="text-xs text-muted-foreground">{item.date}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Ações Rápidas */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Ações Rápidas</h3>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" className="w-full">
                <Phone className="w-4 h-4 mr-2" />
                Ligar Agora
              </Button>
              <Button variant="outline" className="w-full">
                <MessageSquare className="w-4 h-4 mr-2" />
                WhatsApp
              </Button>
              <Button variant="outline" className="w-full">
                <Calendar className="w-4 h-4 mr-2" />
                Agendar
              </Button>
              <Button variant="outline" className="w-full">
                <Star className="w-4 h-4 mr-2" />
                Favoritar
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function CRM() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Carregar leads do Supabase
  useEffect(() => {
    async function loadLeads() {
      try {
        setIsLoading(true);
        const serviceLeads = await leadsService.getLeads();
        
        // Converter os leads do serviço para o formato do CRM
        const formattedLeads = serviceLeads.map(lead => ({
          ...lead,
          // Garantir que o status seja um dos valores válidos para LeadStatus
          status: (lead.status as LeadStatus) || "lead",
          // Adicionar campos específicos do CRM que não existem no serviço
          history: [
            { 
              date: lead.createdAt || new Date().toISOString().split('T')[0], 
              action: "Lead criado", 
              description: `Origem: ${lead.source || "Não especificada"}` 
            }
          ]
        }));
        
        setLeads(formattedLeads);
      } catch (error) {
        console.error("Erro ao carregar leads:", error);
        toast.error("Não foi possível carregar os leads. Tente novamente mais tarde.");
      } finally {
        setIsLoading(false);
      }
    }
    
    loadLeads();
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // Mínimo de 8px de movimento para ativar o drag
      },
    })
  );

  const filteredLeads = leads.filter((lead) => {
    const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lead.phone.includes(searchTerm) ||
                         lead.service.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === "all" || lead.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const groupedLeads = Object.keys(statusConfig).reduce((acc, statusKey) => {
    const status = statusKey as LeadStatus;
    acc[status] = filteredLeads.filter(lead => lead.status === status);
    return acc;
  }, {} as Record<LeadStatus, Lead[]>);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { over } = event;
    
    if (over) {
      // Verificar se o over é uma coluna (status)
      const overStatus = over.id as LeadStatus;
      if (Object.keys(statusConfig).includes(overStatus)) {
        // Adicionar feedback visual se necessário
      }
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    
    setActiveId(null);
    
    if (!over) return;
    
    const activeId = active.id as string;
    const overId = over.id as string;
    
    // Verificar se o drop foi numa coluna (status)
    let targetStatus: LeadStatus | null = null;
    
    // Primeiro, verificar se foi dropado diretamente numa coluna
    if (Object.keys(statusConfig).includes(overId)) {
      targetStatus = overId as LeadStatus;
    } else {
      // Se não, verificar se foi dropado em outro lead e pegar o status da coluna
      const targetLead = leads.find(lead => lead.id === overId);
      if (targetLead) {
        targetStatus = targetLead.status;
      }
    }
    
    const currentLead = leads.find(lead => lead.id === activeId);
    
    if (targetStatus && currentLead && targetStatus !== currentLead.status) {
      try {
        // Atualizar localmente primeiro para feedback imediato
        setLeads(prevLeads => 
          prevLeads.map(lead => 
            lead.id === activeId 
              ? { ...lead, status: targetStatus! }
              : lead
          )
        );
        
        // Atualizar no Supabase
        await leadsService.updateLead(activeId, { status: targetStatus });
        toast.success(`Lead movido para ${statusConfig[targetStatus].label}`);
      } catch (error) {
        console.error("Erro ao atualizar status do lead:", error);
        toast.error("Não foi possível atualizar o status do lead. Tente novamente.");
        
        // Reverter a mudança local em caso de erro
        const originalLeads = await leadsService.getLeads();
        const formattedLeads = originalLeads.map(lead => ({
          ...lead,
          status: (lead.status as LeadStatus) || "lead",
          history: [{
            date: new Date().toISOString(),
            action: "Criado",
            description: "Lead criado no sistema"
          }]
        }));
        setLeads(formattedLeads);
      }
    }
  };

  const handleLeadClick = (lead: Lead) => {
    setSelectedLead(lead);
    setIsModalOpen(true);
  };

  const activeLead = leads.find(lead => lead.id === activeId);

  return (
    <div className="space-y-4 md:space-y-6 p-safe">
      {/* Header */}
      <div className="flex flex-col space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
        <div>
          <h1 className="text-responsive-xl font-bold tracking-tight">CRM Pipeline</h1>
          <p className="text-muted-foreground text-responsive-sm">
            Gerencie o funil de vendas e acompanhe seus leads
          </p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="bg-gradient-primary hover:bg-gradient-primary/90 w-full sm:w-auto touch-target">
              <Plus className="w-4 h-4 mr-2" />
              Novo Lead
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] mx-4 sm:mx-0">
            <DialogHeader>
              <DialogTitle className="text-responsive-lg">Adicionar Novo Lead</DialogTitle>
              <DialogDescription className="text-responsive-sm">
                Preencha as informações do novo lead para adicionar ao pipeline.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
                <Label htmlFor="name" className="sm:text-right text-responsive-sm">Nome</Label>
                <Input id="name" className="sm:col-span-3 touch-target" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
                <Label htmlFor="phone" className="sm:text-right text-responsive-sm">Telefone</Label>
                <Input id="phone" className="sm:col-span-3 touch-target" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
                <Label htmlFor="service" className="sm:text-right text-responsive-sm">Serviço</Label>
                <Input id="service" className="sm:col-span-3 touch-target" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
                <Label htmlFor="value" className="sm:text-right text-responsive-sm">Valor</Label>
                <Input id="value" className="sm:col-span-3 touch-target" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
                <Label htmlFor="notes" className="sm:text-right text-responsive-sm">Observações</Label>
                <Textarea id="notes" className="sm:col-span-3 touch-target min-h-[80px]" />
              </div>
            </div>
            <Button className="bg-gradient-primary hover:bg-gradient-primary/90 touch-target">
              Adicionar Lead
            </Button>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-4">
        <div className="relative flex-1 max-w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar leads..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 touch-target"
          />
        </div>
        <Select value={selectedStatus} onValueChange={setSelectedStatus}>
          <SelectTrigger className="w-full sm:w-[180px] touch-target">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Filtrar por status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os status</SelectItem>
            {Object.entries(statusConfig).map(([key, config]) => (
              <SelectItem key={key} value={key} className="touch-target">
                {config.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Kanban Board - Layout Horizontal */}
      <div className="w-full">
        <DndContext 
          sensors={sensors} 
          onDragStart={handleDragStart} 
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-3 sm:gap-4 overflow-x-auto pb-4 scrollbar-hide min-h-[500px] sm:min-h-[600px]">
            {Object.entries(statusConfig).map(([statusKey, config]) => {
              const status = statusKey as LeadStatus;
              const statusLeads = groupedLeads[status] || [];
              
              return (
                <KanbanColumn
                  key={statusKey}
                  status={status}
                  config={config}
                  leads={statusLeads}
                  onLeadClick={handleLeadClick}
                />
              );
            })}
          </div>
          
          <DragOverlay>
            {activeLead ? (
              <DraggableLeadCard
                lead={activeLead}
                onClick={() => {}}
              />
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Modal de Detalhes */}
      <LeadDetailsModal
        lead={selectedLead}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedLead(null);
        }}
      />
    </div>
  );
}