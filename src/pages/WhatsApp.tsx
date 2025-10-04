import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  MessageSquare,
  Bot,
  Settings,
  Send,
  Clock,
  Zap,
  CheckCircle,
  AlertCircle,
  Play,
  Pause,
  Key,
  Cpu,
  X,
} from "lucide-react";

interface Conversation {
  id: string;
  client: string;
  phone: string;
  lastMessage: string;
  timestamp: string;
  status: "active" | "pending" | "resolved";
  unread: number;
  avatar?: string;
}

const mockConversations: Conversation[] = [
  {
    id: "1",
    client: "Ana Costa",
    phone: "(11) 99999-1111",
    lastMessage: "Gostaria de agendar um horário para botox",
    timestamp: "14:30",
    status: "active",
    unread: 2,
  },
  {
    id: "2",
    client: "Carlos Silva",
    phone: "(11) 99999-2222",
    lastMessage: "Obrigado! Confirmado para amanhã às 14h",
    timestamp: "13:45",
    status: "resolved",
    unread: 0,
  },
  {
    id: "3",
    client: "Mariana Santos",
    phone: "(11) 99999-3333",
    lastMessage: "Qual é o valor do preenchimento labial?",
    timestamp: "12:20",
    status: "pending",
    unread: 1,
  },
  {
    id: "4",
    client: "Jessica Lima",
    phone: "(11) 99999-4444",
    lastMessage: "Preciso remarcar meu horário",
    timestamp: "11:15",
    status: "active",
    unread: 1,
  },
];

const statusColors = {
  active: "bg-green-100 text-green-800",
  pending: "bg-yellow-100 text-yellow-800",
  resolved: "bg-blue-100 text-blue-800",
};

export default function WhatsApp() {
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [autoResponse, setAutoResponse] = useState(true);
  const [message, setMessage] = useState("");
  const [showApiDialog, setShowApiDialog] = useState(false);
  const [showAiDialog, setShowAiDialog] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [aiPrompt, setAiPrompt] = useState("");
  const { toast } = useToast();

  const selectedChat = mockConversations.find(c => c.id === selectedConversation);

  const handleSendMessage = () => {
    if (!message.trim()) return;
    toast({
      title: "Mensagem enviada",
      description: "Sua mensagem foi enviada com sucesso!"
    });
    setMessage("");
  };

  const handleQuickMessage = (messageText: string) => {
    setMessage(messageText);
  };

  const handleConfigureApi = () => {
    setApiKey("");
    setShowApiDialog(true);
  };

  const handleConfigureAi = () => {
    setAiPrompt("");
    setShowAiDialog(true);
  };

  const handleSaveApi = () => {
    toast({
      title: "API Configurada",
      description: "As configurações da API foram salvas com sucesso!"
    });
    setShowApiDialog(false);
  };

  const handleSaveAi = () => {
    toast({
      title: "IA Configurada", 
      description: "As configurações da IA foram salvas com sucesso!"
    });
    setShowAiDialog(false);
  };

  return (
    <div className="space-y-4 md:space-y-6 p-4 md:p-0">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">WhatsApp Business</h1>
          <p className="text-muted-foreground">
            Gerencie conversas e configure automações
          </p>
        </div>
        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
          <Dialog open={showApiDialog} onOpenChange={setShowApiDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" onClick={handleConfigureApi} className="w-full sm:w-auto">
                <Key className="w-4 h-4 mr-2" />
                Configurar API
              </Button>
            </DialogTrigger>
            <DialogContent className="w-[95vw] max-w-md">
              <DialogHeader>
                <DialogTitle>Configurar API WhatsApp</DialogTitle>
                <DialogDescription>
                  Configure sua chave de API do WhatsApp Business
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="api-key">Chave da API</Label>
                  <Input
                    id="api-key"
                    type="password"
                    placeholder="Insira sua chave de API"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                  />
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button variant="outline" onClick={() => setShowApiDialog(false)} className="flex-1">
                    Cancelar
                  </Button>
                  <Button onClick={handleSaveApi} className="flex-1 bg-gradient-primary hover:bg-gradient-primary/90">
                    Salvar
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          
          <Dialog open={showAiDialog} onOpenChange={setShowAiDialog}>
            <DialogTrigger asChild>
              <Button onClick={handleConfigureAi} className="bg-gradient-primary hover:bg-gradient-primary/90 w-full sm:w-auto">
                <Cpu className="w-4 h-4 mr-2" />
                Configurar IA
              </Button>
            </DialogTrigger>
            <DialogContent className="w-[95vw] max-w-md">
              <DialogHeader>
                <DialogTitle>Configurar IA</DialogTitle>
                <DialogDescription>
                  Configure o comportamento da IA para conversas automáticas
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="ai-prompt">Prompt da IA</Label>
                  <Textarea
                    id="ai-prompt"
                    placeholder="Descreva como a IA deve responder aos clientes..."
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    rows={4}
                  />
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button variant="outline" onClick={() => setShowAiDialog(false)} className="flex-1">
                    Cancelar
                  </Button>
                  <Button onClick={handleSaveAi} className="flex-1 bg-gradient-primary hover:bg-gradient-primary/90">
                    Salvar
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="border-0 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversas Ativas</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {mockConversations.filter(c => c.status === "active").length}
            </div>
            <p className="text-xs text-muted-foreground">+3 hoje</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mensagens Não Lidas</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {mockConversations.reduce((acc, c) => acc + c.unread, 0)}
            </div>
            <p className="text-xs text-muted-foreground">Requer atenção</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tempo Médio Resposta</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2min</div>
            <p className="text-xs text-muted-foreground">-30% vs. ontem</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">IA Ativa</CardTitle>
            <Bot className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold flex items-center">
              {aiEnabled ? <CheckCircle className="w-6 h-6 text-success" /> : <Pause className="w-6 h-6 text-muted-foreground" />}
            </div>
            <p className="text-xs text-muted-foreground">85% das conversas automatizadas</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:gap-6 grid-cols-1 lg:grid-cols-4">
        {/* Conversations List */}
        <div className="lg:col-span-1 order-2 lg:order-1">
          <Card className="border-0 shadow-card h-[400px] lg:h-[600px]">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Conversas</CardTitle>
                <Badge variant="secondary">
                  {mockConversations.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-1">
                {mockConversations.map((conversation) => (
                  <div
                    key={conversation.id}
                    className={`p-4 cursor-pointer hover:bg-muted/50 transition-colors border-l-4 ${
                      selectedConversation === conversation.id
                        ? "bg-muted border-l-primary"
                        : "border-l-transparent"
                    }`}
                    onClick={() => setSelectedConversation(conversation.id)}
                  >
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={conversation.avatar} />
                        <AvatarFallback className="bg-gradient-primary text-primary-foreground">
                          {conversation.client.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-sm truncate">
                            {conversation.client}
                          </p>
                          <div className="flex items-center space-x-1">
                            {conversation.unread > 0 && (
                              <Badge className="bg-primary text-primary-foreground text-xs px-2 py-1">
                                {conversation.unread}
                              </Badge>
                            )}
                            <span className="text-xs text-muted-foreground">
                              {conversation.timestamp}
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground truncate mt-1">
                          {conversation.lastMessage}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <Badge className={statusColors[conversation.status]}>
                            {conversation.status}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {conversation.phone}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Chat Interface */}
        <div className="lg:col-span-2 order-1 lg:order-2">
          <Card className="border-0 shadow-card h-[400px] lg:h-[600px] flex flex-col">
            {selectedChat ? (
              <>
                <CardHeader className="border-b">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-gradient-primary text-primary-foreground">
                          {selectedChat.client.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{selectedChat.client}</div>
                        <div className="text-sm text-muted-foreground">{selectedChat.phone}</div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        <Settings className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="flex-1 p-4 overflow-y-auto">
                  <div className="space-y-4">
                    <div className="flex justify-start">
                      <div className="bg-muted rounded-lg p-3 max-w-xs">
                        <p className="text-sm">{selectedChat.lastMessage}</p>
                        <span className="text-xs text-muted-foreground">{selectedChat.timestamp}</span>
                      </div>
                    </div>
                    
                    <div className="flex justify-end">
                      <div className="bg-gradient-primary text-primary-foreground rounded-lg p-3 max-w-xs">
                        <p className="text-sm">Olá! Claro, temos horários disponíveis. Qual sua preferência de dia e horário?</p>
                        <span className="text-xs opacity-80">14:35</span>
                      </div>
                    </div>

                    <div className="flex justify-start">
                      <div className="bg-muted rounded-lg p-3 max-w-xs">
                        <p className="text-sm">Prefiro na sexta-feira de manhã, se possível</p>
                        <span className="text-xs text-muted-foreground">14:37</span>
                      </div>
                    </div>
                  </div>
                </CardContent>

                <div className="border-t p-4">
                  <div className="flex space-x-2">
                    <Input
                      placeholder="Digite sua mensagem..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      className="flex-1"
                    />
                    <Button 
                      onClick={handleSendMessage}
                      className="bg-gradient-primary hover:bg-gradient-primary/90 px-3"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Selecione uma conversa para começar</p>
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* AI Configuration */}
        <div className="space-y-4 lg:space-y-6 order-3">
          <Card className="border-0 shadow-card">
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Bot className="w-5 h-5 mr-2" />
                Configurações IA
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="ai-enabled">IA Ativa</Label>
                <Switch
                  id="ai-enabled"
                  checked={aiEnabled}
                  onCheckedChange={setAiEnabled}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="auto-response">Resposta Automática</Label>
                <Switch
                  id="auto-response"
                  checked={autoResponse}
                  onCheckedChange={setAutoResponse}
                />
              </div>

              <div className="space-y-2">
                <Label>Tom de Voz</Label>
                <Select defaultValue="friendly">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="friendly">Amigável</SelectItem>
                    <SelectItem value="professional">Profissional</SelectItem>
                    <SelectItem value="casual">Casual</SelectItem>
                    <SelectItem value="formal">Formal</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Horário de Funcionamento</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Select defaultValue="09:00">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 12 }, (_, i) => i + 8).map((hour) => (
                        <SelectItem key={hour} value={`${hour.toString().padStart(2, "0")}:00`}>
                          {hour.toString().padStart(2, "0")}:00
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select defaultValue="18:00">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 12 }, (_, i) => i + 8).map((hour) => (
                        <SelectItem key={hour} value={`${hour.toString().padStart(2, "0")}:00`}>
                          {hour.toString().padStart(2, "0")}:00
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button className="w-full bg-gradient-primary hover:bg-gradient-primary/90">
                <Zap className="w-4 h-4 mr-2" />
                Configurar IA
              </Button>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card">
            <CardHeader>
              <CardTitle className="text-lg">Mensagens Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button 
                variant="outline" 
                className="w-full justify-start text-sm"
                onClick={() => handleQuickMessage("Olá! Como posso ajudar?")}
              >
                Olá! Como posso ajudar?
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start text-sm"
                onClick={() => handleQuickMessage("Temos horários disponíveis para esta semana. Qual seria sua preferência?")}
              >
                Temos horários disponíveis...
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start text-sm"
                onClick={() => handleQuickMessage("Obrigada pelo contato! Estaremos sempre à disposição.")}
              >
                Obrigada pelo contato!
              </Button>
              <Button 
                variant="outline" 
                className="w-full text-sm"
                onClick={() => {
                  toast({
                    title: "Em breve",
                    description: "Funcionalidade de adicionar mensagens personalizadas em desenvolvimento!"
                  });
                }}
              >
                + Adicionar Mensagem
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}