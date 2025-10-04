import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  DollarSign,
  Users,
  Calendar,
  TrendingUp,
  TrendingDown,
  Download,
  Filter,
  Clock,
  Target,
} from "lucide-react";

// Dados base para todos os períodos
const allData = {
  "7days": {
    revenue: [
      { month: "Seg", faturamento: 5200, custos: 1800, leads: 8 },
      { month: "Ter", faturamento: 6100, custos: 2100, leads: 9 },
      { month: "Qua", faturamento: 5800, custos: 2000, leads: 7 },
      { month: "Qui", faturamento: 7200, custos: 2500, leads: 11 },
      { month: "Sex", faturamento: 6800, custos: 2300, leads: 10 },
      { month: "Sáb", faturamento: 8100, custos: 2800, leads: 12 },
      { month: "Dom", faturamento: 4200, custos: 1500, leads: 6 },
    ],
    kpis: { faturamento: 43400, clientes: 63, comparecimento: 89, tempo: "1h 42min" }
  },
  "30days": {
    revenue: [
      { month: "Jan", faturamento: 35000, custos: 12000, leads: 45 },
      { month: "Fev", faturamento: 42000, custos: 15000, leads: 52 },
      { month: "Mar", faturamento: 38000, custos: 13500, leads: 48 },
      { month: "Abr", faturamento: 51000, custos: 18000, leads: 65 },
      { month: "Mai", faturamento: 45000, custos: 16000, leads: 58 },
      { month: "Jun", faturamento: 48000, custos: 17000, leads: 61 },
    ],
    kpis: { faturamento: 259000, clientes: 329, comparecimento: 87, tempo: "1h 45min" }
  },
  "90days": {
    revenue: [
      { month: "Set", faturamento: 48000, custos: 17000, leads: 61 },
      { month: "Out", faturamento: 52000, custos: 18500, leads: 67 },
      { month: "Nov", faturamento: 47000, custos: 16800, leads: 59 },
      { month: "Dez", faturamento: 55000, custos: 19500, leads: 72 },
    ],
    kpis: { faturamento: 202000, clientes: 259, comparecimento: 85, tempo: "1h 50min" }
  },
  "1year": {
    revenue: [
      { month: "Jan", faturamento: 35000, custos: 12000, leads: 45 },
      { month: "Fev", faturamento: 42000, custos: 15000, leads: 52 },
      { month: "Mar", faturamento: 38000, custos: 13500, leads: 48 },
      { month: "Abr", faturamento: 51000, custos: 18000, leads: 65 },
      { month: "Mai", faturamento: 45000, custos: 16000, leads: 58 },
      { month: "Jun", faturamento: 48000, custos: 17000, leads: 61 },
      { month: "Jul", faturamento: 52000, custos: 18500, leads: 67 },
      { month: "Ago", faturamento: 47000, custos: 16800, leads: 59 },
      { month: "Set", faturamento: 49000, custos: 17300, leads: 62 },
      { month: "Out", faturamento: 54000, custos: 19000, leads: 70 },
      { month: "Nov", faturamento: 51000, custos: 18200, leads: 65 },
      { month: "Dez", faturamento: 58000, custos: 20500, leads: 75 },
    ],
    kpis: { faturamento: 570000, clientes: 747, comparecimento: 86, tempo: "1h 47min" }
  }
};

const serviceData = [
  { name: "Botox", value: 35, color: "#8B5CF6" },
  { name: "Preenchimento", value: 25, color: "#06B6D4" },
  { name: "Harmonização", value: 20, color: "#10B981" },
  { name: "Limpeza de Pele", value: 15, color: "#F59E0B" },
  { name: "Outros", value: 5, color: "#EF4444" },
];

const appointmentData = [
  { day: "Seg", agendamentos: 12, compareceu: 10, faltou: 2 },
  { day: "Ter", agendamentos: 15, compareceu: 13, faltou: 2 },
  { day: "Qua", agendamentos: 18, compareceu: 16, faltou: 2 },
  { day: "Qui", agendamentos: 14, compareceu: 12, faltou: 2 },
  { day: "Sex", agendamentos: 20, compareceu: 18, faltou: 2 },
  { day: "Sáb", agendamentos: 16, compareceu: 14, faltou: 2 },
  { day: "Dom", agendamentos: 8, compareceu: 7, faltou: 1 },
];

export default function Relatorios() {
  const [selectedPeriod, setSelectedPeriod] = useState("30days");
  const { toast } = useToast();

  const currentData = allData[selectedPeriod as keyof typeof allData];

  const handleExport = () => {
    const reportData = {
      periodo: selectedPeriod,
      data_geracao: new Date().toLocaleDateString('pt-BR'),
      kpis: currentData.kpis,
      faturamento_detalhado: currentData.revenue,
      servicos: serviceData,
      agendamentos: appointmentData
    };

    const dataStr = JSON.stringify(reportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `relatorio-${selectedPeriod}-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Relatório Exportado",
      description: `Dados do período de ${selectedPeriod} exportados com sucesso!`
    });
  };
  return (
    <div className="space-y-4 md:space-y-6 p-4 md:p-0">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Relatórios</h1>
          <p className="text-muted-foreground">
            Análise completa do desempenho da sua clínica
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-full sm:w-40">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Últimos 7 dias</SelectItem>
              <SelectItem value="30days">Últimos 30 dias</SelectItem>
              <SelectItem value="90days">Últimos 3 meses</SelectItem>
              <SelectItem value="1year">Último ano</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={handleExport} className="w-full sm:w-auto">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-0 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Faturamento Total</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold">
              R$ {currentData.kpis.faturamento.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground flex items-center">
              <TrendingUp className="w-3 h-3 text-success mr-1" />
              <span className="text-success">+18%</span>
              <span className="ml-1">vs. período anterior</span>
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Novos Clientes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold">{currentData.kpis.clientes}</div>
            <p className="text-xs text-muted-foreground flex items-center">
              <TrendingUp className="w-3 h-3 text-success mr-1" />
              <span className="text-success">+23%</span>
              <span className="ml-1">vs. período anterior</span>
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxa de Comparecimento</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold">{currentData.kpis.comparecimento}%</div>
            <p className="text-xs text-muted-foreground flex items-center">
              <TrendingUp className="w-3 h-3 text-success mr-1" />
              <span className="text-success">+5%</span>
              <span className="ml-1">vs. período anterior</span>
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tempo Médio Atendimento</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold">{currentData.kpis.tempo}</div>
            <p className="text-xs text-muted-foreground flex items-center">
              <TrendingDown className="w-3 h-3 text-success mr-1" />
              <span className="text-success">-8%</span>
              <span className="ml-1">melhoria no tempo</span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 md:gap-6 grid-cols-1 lg:grid-cols-2">
        {/* Revenue Chart */}
        <Card className="border-0 shadow-card">
          <CardHeader>
            <CardTitle>Faturamento vs. Custos</CardTitle>
            <CardDescription>
              Comparativo mensal de receitas e despesas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={currentData.revenue}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => [`R$ ${value}`, ""]} />
                <Legend />
                <Bar dataKey="faturamento" fill="#8B5CF6" name="Faturamento" />
                <Bar dataKey="custos" fill="#06B6D4" name="Custos" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Service Distribution */}
        <Card className="border-0 shadow-card">
          <CardHeader>
            <CardTitle>Distribuição por Serviços</CardTitle>
            <CardDescription>
              Participação de cada serviço no faturamento
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={serviceData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {serviceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Charts */}
      <div className="grid gap-4 md:gap-6 grid-cols-1 lg:grid-cols-3">
        {/* Leads Chart */}
        <Card className="border-0 shadow-card">
          <CardHeader>
            <CardTitle>Geração de Leads</CardTitle>
            <CardDescription>Evolução mensal de novos leads</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={currentData.revenue}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="leads" 
                  stroke="#8B5CF6" 
                  strokeWidth={3}
                  dot={{ fill: "#8B5CF6", strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Appointments Chart */}
        <Card className="border-0 shadow-card">
          <CardHeader>
            <CardTitle>Agendamentos da Semana</CardTitle>
            <CardDescription>Comparecimento vs. faltas</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={appointmentData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="compareceu" stackId="a" fill="#10B981" />
                <Bar dataKey="faltou" stackId="a" fill="#EF4444" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Goals Progress */}
        <Card className="border-0 shadow-card">
          <CardHeader>
            <CardTitle>Metas do Mês</CardTitle>
            <CardDescription>Progresso das principais metas</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Faturamento</span>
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
                <span className="text-sm font-medium">Agendamentos</span>
                <span className="text-sm text-muted-foreground">84%</span>
              </div>
              <Progress value={84} className="h-2" />
              <p className="text-xs text-muted-foreground">336 de 400 agendamentos</p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Taxa de Conversão</span>
                <span className="text-sm text-muted-foreground">68%</span>
              </div>
              <Progress value={68} className="h-2" />
              <p className="text-xs text-muted-foreground">Leads para agendamentos</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Summary Tables */}
      <div className="grid gap-4 md:gap-6 grid-cols-1 lg:grid-cols-2">
        <Card className="border-0 shadow-card">
          <CardHeader>
            <CardTitle>Top Serviços por Faturamento</CardTitle>
            <CardDescription>Serviços que mais geram receita</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {serviceData.map((service, index) => (
                <div key={service.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: service.color }}
                    />
                    <span className="font-medium">{service.name}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">R$ {(service.value * 1000).toLocaleString()}</div>
                    <div className="text-sm text-muted-foreground">{service.value}%</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-card">
          <CardHeader>
            <CardTitle>Performance por Período</CardTitle>
            <CardDescription>Métricas comparativas</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <div>
                  <div className="font-medium">Esta Semana</div>
                  <div className="text-sm text-muted-foreground">18-24 Dez</div>
                </div>
                <div className="text-right">
                  <div className="font-medium">R$ 12.450</div>
                  <div className="text-sm text-success">+15%</div>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                <div>
                  <div className="font-medium">Semana Passada</div>
                  <div className="text-sm text-muted-foreground">11-17 Dez</div>
                </div>
                <div className="text-right">
                  <div className="font-medium">R$ 10.820</div>
                  <div className="text-sm text-muted-foreground">-</div>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                <div>
                  <div className="font-medium">Este Mês</div>
                  <div className="text-sm text-muted-foreground">Dezembro</div>
                </div>
                <div className="text-right">
                  <div className="font-medium">R$ 48.890</div>
                  <div className="text-sm text-success">+23%</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}