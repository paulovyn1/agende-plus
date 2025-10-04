# Agende+ 📅

Sistema completo de agendamento e gestão de compromissos desenvolvido com React, TypeScript e Supabase.

## 🚀 Funcionalidades

- **Dashboard Intuitivo**: Visão geral dos agendamentos e métricas
- **Gestão de Clientes (CRM)**: Cadastro e gerenciamento completo de clientes
- **Sistema de Agendamentos**: Criação e controle de compromissos
- **Configurações Personalizáveis**: Ajustes do sistema e preferências
- **PWA (Progressive Web App)**: Instalável em dispositivos móveis
- **Design Responsivo**: Otimizado para desktop e mobile
- **Integração com Supabase**: Backend completo e seguro

## 🛠️ Tecnologias Utilizadas

- **Frontend**: React 18, TypeScript, Vite
- **UI/UX**: Tailwind CSS, Shadcn/ui, Lucide Icons
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Roteamento**: React Router DOM
- **Formulários**: React Hook Form + Zod
- **Gráficos**: Recharts
- **Animações**: Framer Motion (via Tailwind)

## 📋 Pré-requisitos

- Node.js 18+ 
- npm ou yarn
- Conta no Supabase

## 🔧 Instalação e Configuração

### 1. Clone o repositório
```bash
git clone https://github.com/seu-usuario/agende-plus.git
cd agende-plus
```

### 2. Instale as dependências
```bash
npm install
```

### 3. Configure as variáveis de ambiente
```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:

```env
# OBRIGATÓRIO - Configurações do Supabase
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima

# Configurações da aplicação
VITE_APP_NAME=Agende+
VITE_APP_VERSION=1.0.0
VITE_ENVIRONMENT=development
```

### 4. Configure o Supabase

Execute os scripts SQL na pasta `supabase/` no seu projeto Supabase:

1. `supabase-setup.sql` - Estrutura básica do banco
2. `app-assets-storage.sql` - Configuração de storage
3. `storage-setup.sql` - Políticas de storage

### 5. Execute o projeto
```bash
npm run dev
```

O projeto estará disponível em `http://localhost:5173`

## 🚀 Deploy no Vercel

### 1. Prepare o projeto para produção
```bash
npm run build
```

### 2. Faça o deploy
1. Conecte seu repositório GitHub ao Vercel
2. Configure as variáveis de ambiente no painel do Vercel
3. O deploy será automático a cada push na branch main

### Variáveis de ambiente necessárias no Vercel:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_APP_NAME`
- `VITE_ENVIRONMENT=production`

## 📱 PWA (Progressive Web App)

O projeto está configurado como PWA e pode ser instalado em dispositivos móveis:

- **Manifest**: Configurado em `public/manifest.json`
- **Service Worker**: Disponível em `public/sw.js`
- **Ícones**: Otimizados para diferentes tamanhos
- **Offline**: Funcionalidade básica offline

## 🗂️ Estrutura do Projeto

```
src/
├── components/          # Componentes reutilizáveis
├── contexts/           # Contextos React
├── hooks/              # Hooks customizados
├── integrations/       # Integrações (Supabase)
├── lib/                # Utilitários e configurações
├── pages/              # Páginas da aplicação
├── services/           # Serviços e APIs
└── utils/              # Funções utilitárias
```

## 🔐 Segurança

- **RLS (Row Level Security)**: Implementado no Supabase
- **Autenticação**: Sistema completo de auth
- **Variáveis de Ambiente**: Secrets protegidos
- **HTTPS**: Obrigatório em produção

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 📞 Suporte

Para suporte, entre em contato através do email: suporte@agendeplus.com

---

Desenvolvido com ❤️ por [Seu Nome](https://github.com/seu-usuario)
