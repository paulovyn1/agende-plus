import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Calendar, Users, MessageSquare, BarChart3, Zap, Shield, Check } from 'lucide-react';

export default function LandingPage() {
  const features = [
    {
      icon: Calendar,
      title: 'Gestão de Agenda',
      description: 'Organize seus compromissos e nunca perca um agendamento importante'
    },
    {
      icon: Users,
      title: 'CRM Completo',
      description: 'Gerencie seus clientes e leads de forma eficiente e profissional'
    },
    {
      icon: MessageSquare,
      title: 'WhatsApp Integrado',
      description: 'Comunique-se diretamente com seus clientes através do WhatsApp'
    },
    {
      icon: BarChart3,
      title: 'Relatórios Detalhados',
      description: 'Acompanhe métricas e tome decisões baseadas em dados reais'
    },
    {
      icon: Zap,
      title: 'Automações',
      description: 'Automatize tarefas repetitivas e economize tempo valioso'
    },
    {
      icon: Shield,
      title: 'Seguro e Confiável',
      description: 'Seus dados protegidos com as melhores práticas de segurança'
    }
  ];

  const plans = [
    {
      name: 'Básico',
      price: 'Grátis',
      description: 'Perfeito para começar',
      features: [
        'Até 50 agendamentos/mês',
        'Gestão de clientes',
        'Suporte por email',
        '1 usuário'
      ]
    },
    {
      name: 'Profissional',
      price: 'R$ 49',
      period: '/mês',
      description: 'Para profissionais em crescimento',
      features: [
        'Agendamentos ilimitados',
        'CRM completo',
        'WhatsApp integrado',
        'Relatórios avançados',
        'Até 5 usuários',
        'Suporte prioritário'
      ],
      popular: true
    },
    {
      name: 'Empresarial',
      price: 'R$ 149',
      period: '/mês',
      description: 'Para equipes maiores',
      features: [
        'Tudo do Profissional',
        'Usuários ilimitados',
        'Automações avançadas',
        'API personalizada',
        'Suporte 24/7',
        'Treinamento incluído'
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50 safe-area-inset-top">
        <div className="container mx-auto px-4 sm:px-6 py-3 sm:py-4 flex justify-between items-center">
          <h1 className="text-responsive-xl sm:text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            agende +
          </h1>
          <div className="flex gap-2 sm:gap-4">
            <Link to="/login">
              <Button variant="ghost" className="text-responsive-sm touch-target">Entrar</Button>
            </Link>
            <Link to="/cadastro">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white text-responsive-sm touch-target">
                Começar Grátis
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/10" />
        <div className="container mx-auto relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-responsive-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 leading-tight">
              Organize sua agenda e{' '}
              <span className="bg-gradient-primary bg-clip-text text-transparent">
                impulsione seu negócio
              </span>
            </h2>
            <p className="text-responsive-lg sm:text-xl text-muted-foreground mb-6 sm:mb-8 px-2">
              A plataforma completa para gerenciar agendamentos, clientes e automatizar seu atendimento
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center">
              <Link to="/cadastro" className="w-full sm:w-auto">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white text-responsive-lg px-6 sm:px-8 h-12 sm:h-14 w-full sm:w-auto touch-target">
                  Começar Agora - É Grátis
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="text-responsive-lg px-6 sm:px-8 h-12 sm:h-14 w-full sm:w-auto touch-target">
                Ver Demo
              </Button>
            </div>
            <p className="mt-3 sm:mt-4 text-responsive-xs text-muted-foreground px-4">
              Sem cartão de crédito necessário • Configuração em minutos
            </p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-responsive-xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4">Tudo que você precisa em um só lugar</h2>
            <p className="text-responsive-lg sm:text-xl text-muted-foreground px-4">
              Ferramentas poderosas para transformar sua gestão
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="border-mobile shadow-mobile hover:shadow-card transition-shadow">
                <CardContent className="p-4 sm:p-6">
                  <feature.icon className="h-10 w-10 sm:h-12 sm:w-12 text-primary mb-3 sm:mb-4" />
                  <h3 className="text-responsive-lg sm:text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-responsive-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6">
        <div className="container mx-auto">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-responsive-xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4">Planos para todos os tamanhos</h2>
            <p className="text-responsive-lg sm:text-xl text-muted-foreground px-4">
              Comece grátis e escale conforme cresce
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-6xl mx-auto">
            {plans.map((plan, index) => (
              <Card 
                key={index} 
                className={`border-2 border-mobile shadow-mobile ${plan.popular ? 'border-primary shadow-primary' : 'border-border'} relative`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 sm:-top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-3 sm:px-4 py-1 rounded-full text-responsive-xs font-medium">
                    Mais Popular
                  </div>
                )}
                <CardContent className="p-6 sm:p-8">
                  <h3 className="text-responsive-lg sm:text-2xl font-bold mb-2">{plan.name}</h3>
                  <p className="text-responsive-sm text-muted-foreground mb-4">{plan.description}</p>
                  <div className="mb-6">
                    <span className="text-responsive-xl sm:text-4xl font-bold">{plan.price}</span>
                    {plan.period && <span className="text-responsive-sm text-muted-foreground">{plan.period}</span>}
                  </div>
                  <Button 
                    className={`w-full mb-6 touch-target ${plan.popular ? 'bg-blue-600 hover:bg-blue-700 text-white' : ''}`}
                    variant={plan.popular ? 'default' : 'outline'}
                  >
                    {plan.price === 'Grátis' ? 'Começar Grátis' : 'Assinar Agora'}
                  </Button>
                  <ul className="space-y-3">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="h-4 w-4 sm:h-5 sm:w-5 text-success shrink-0 mt-0.5" />
                        <span className="text-responsive-xs sm:text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 bg-gradient-primary relative overflow-hidden">
        <div className="container mx-auto relative z-10">
          <div className="max-w-3xl mx-auto text-center text-primary-foreground">
            <h2 className="text-responsive-xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6">
              Pronto para transformar sua gestão?
            </h2>
            <p className="text-responsive-lg sm:text-xl mb-6 sm:mb-8 opacity-90 px-4">
              Junte-se a milhares de profissionais que já organizam melhor seu tempo
            </p>
            <Link to="/cadastro">
              <Button size="lg" variant="secondary" className="text-responsive-lg px-6 sm:px-8 h-12 sm:h-14 touch-target">
                Criar Conta Grátis
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 sm:py-12 px-4 sm:px-6 border-t border-border bg-card/50 safe-area-inset-bottom">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
            <div className="col-span-1 sm:col-span-2 md:col-span-1">
              <h3 className="text-responsive-lg sm:text-xl font-bold mb-3 sm:mb-4 bg-gradient-primary bg-clip-text text-transparent">
                agende +
              </h3>
              <p className="text-responsive-xs sm:text-sm text-muted-foreground">
                A solução completa para gestão de agendamentos e clientes
              </p>
            </div>
            <div>
              <h4 className="text-responsive-sm font-semibold mb-3 sm:mb-4">Produto</h4>
              <ul className="space-y-2 text-responsive-xs sm:text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground touch-target">Funcionalidades</a></li>
                <li><a href="#" className="hover:text-foreground touch-target">Preços</a></li>
                <li><a href="#" className="hover:text-foreground touch-target">Integrações</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-responsive-sm font-semibold mb-3 sm:mb-4">Empresa</h4>
              <ul className="space-y-2 text-responsive-xs sm:text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground touch-target">Sobre</a></li>
                <li><a href="#" className="hover:text-foreground touch-target">Blog</a></li>
                <li><a href="#" className="hover:text-foreground touch-target">Contato</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-responsive-sm font-semibold mb-3 sm:mb-4">Suporte</h4>
              <ul className="space-y-2 text-responsive-xs sm:text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground touch-target">Central de Ajuda</a></li>
                <li><a href="#" className="hover:text-foreground touch-target">Termos de Uso</a></li>
                <li><a href="#" className="hover:text-foreground touch-target">Privacidade</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-border text-center text-responsive-xs sm:text-sm text-muted-foreground">
            <p>© 2025 agende+. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
