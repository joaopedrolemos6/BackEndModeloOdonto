# 🦷 Oral Prime Flow - Backend

Sistema de agendamento odontológico completo desenvolvido em Node.js com TypeScript.

## 📋 Índice

- [Características](#características)
- [Tecnologias](#tecnologias)
- [Pré-requisitos](#pré-requisitos)
- [Instalação](#instalação)
- [Configuração](#configuração)
- [Uso](#uso)
- [API Endpoints](#api-endpoints)
- [Banco de Dados](#banco-de-dados)
- [Autenticação](#autenticação)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Scripts Disponíveis](#scripts-disponíveis)
- [Deployment](#deployment)
- [Contribuição](#contribuição)

## ✨ Características

### 🔐 Autenticação e Autorização
- Sistema JWT com refresh tokens
- Controle de acesso baseado em roles (Admin/Paciente)
- Hash de senhas com bcrypt
- Middleware de autenticação robusto

### 👥 Gerenciamento de Usuários
- Cadastro e login de pacientes
- Área administrativa para gestão
- Perfis de usuário completos
- Validação de CPF e dados

### 🦷 Gestão Odontológica
- Cadastro de dentistas com CRO
- Catálogo de serviços odontológicos
- Preços e duração de procedimentos
- Especialidades dos profissionais

### 📅 Sistema de Agendamentos
- Agendamento online de consultas
- Validação de disponibilidade
- Status de agendamento (pendente, confirmado, cancelado)
- Histórico completo de consultas

### 📊 Área Administrativa
- Dashboard com estatísticas
- Calendário FullCalendar integrado
- Gerenciamento de agendamentos
- Relatórios e métricas

### 🛡️ Segurança e Performance
- Rate limiting para prevenir abuso
- Validação rigorosa com Zod
- Pool de conexões MySQL otimizado
- Logs de auditoria detalhados
- Tratamento centralizado de erros

## 🚀 Tecnologias

### Backend Core
- **Node.js** - Runtime JavaScript
- **TypeScript** - Tipagem estática
- **Express.js** - Framework web

### Banco de Dados
- **MySQL** - Banco relacional principal
- **mysql2** - Driver MySQL com promises

### Autenticação
- **JWT (jsonwebtoken)** - Tokens de acesso
- **bcrypt** - Hash de senhas

### Validação e Segurança
- **Zod** - Validação de esquemas
- **Helmet** - Headers de segurança
- **CORS** - Cross-Origin Resource Sharing
- **express-rate-limit** - Rate limiting

### Desenvolvimento
- **tsx** - Execução TypeScript
- **Jest** - Testes unitários

## 📋 Pré-requisitos

- **Node.js** >= 18.0.0
- **npm** ou **yarn**
- **MySQL** >= 8.0
- **Git**

## 🛠️ Instalação

### 1. Clone o Repositório

```bash
git clone <URL_DO_REPOSITORIO>
cd oral-prime-flow-backend
```

### 2. Instale as Dependências

```bash
npm install
# ou
yarn install
```

### 3. Configure o Banco de Dados

```bash
# Execute o schema SQL
mysql -u root -p < database/schema.sql

# Execute os dados iniciais
mysql -u root -p < database/seed.sql
```

### 4. Configure as Variáveis de Ambiente

```bash
# Copie o arquivo de exemplo
cp .env.example .env

# Edite as configurações
nano .env
```

### 5. Execute o Projeto

```bash
# Desenvolvimento
npm run dev

# Produção
npm run build
npm start
```

## ⚙️ Configuração

### Variáveis de Ambiente (.env)

```env
# Servidor
NODE_ENV=development
PORT=3001

# Banco de Dados
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=sua_senha
DB_NAME=oral_prime_flow

# JWT
JWT_SECRET=sua_chave_secreta_muito_segura
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=sua_chave_refresh_secreta
JWT_REFRESH_EXPIRES_IN=30d

# Bcrypt
BCRYPT_SALT_ROUNDS=12

# CORS
CORS_ORIGIN=http://localhost:5173,http://localhost:3000
```

## 🚀 Uso

### Iniciar o Servidor

```bash
npm run dev
```

O servidor estará disponível em `http://localhost:3001`

### Acessar a Documentação

- **API Docs**: `http://localhost:3001/api/v1/docs`
- **Health Check**: `http://localhost:3001/health`
- **Ping**: `http://localhost:3001/api/v1/ping`

### Usuários Padrão

Após executar o seed do banco:

**Administrador:**
- Email: `admin@oralprime.com`
- Senha: `admin123`

**Pacientes:**
- Email: `joao.silva@email.com`
- Senha: `patient123`

## 📡 API Endpoints

### Autenticação
```
POST   /api/v1/auth/login           # Login
POST   /api/v1/auth/register        # Registro
POST   /api/v1/auth/refresh         # Renovar token
POST   /api/v1/auth/logout          # Logout
GET    /api/v1/auth/me              # Dados do usuário
PUT    /api/v1/auth/change-password # Alterar senha
```

### Usuários
```
GET    /api/v1/users                # Listar usuários
POST   /api/v1/users                # Criar usuário
GET    /api/v1/users/:id            # Obter usuário
PUT    /api/v1/users/:id            # Atualizar usuário
DELETE /api/v1/users/:id            # Excluir usuário
```

### Dentistas
```
GET    /api/v1/dentists             # Listar dentistas
POST   /api/v1/dentists             # Criar dentista
GET    /api/v1/dentists/:id         # Obter dentista
PUT    /api/v1/dentists/:id         # Atualizar dentista
GET    /api/v1/dentists/:id/availability # Disponibilidade
```

### Serviços
```
GET    /api/v1/services             # Listar serviços
POST   /api/v1/services             # Criar serviço
GET    /api/v1/services/:id         # Obter serviço
PUT    /api/v1/services/:id         # Atualizar serviço
```

### Agendamentos
```
GET    /api/v1/appointments         # Listar agendamentos
POST   /api/v1/appointments         # Criar agendamento
GET    /api/v1/appointments/:id     # Obter agendamento
PUT    /api/v1/appointments/:id     # Atualizar agendamento
POST   /api/v1/appointments/:id/confirm # Confirmar
POST   /api/v1/appointments/:id/cancel  # Cancelar
```

### Administração
```
GET    /api/v1/admin/dashboard      # Dashboard
GET    /api/v1/admin/appointments   # Gerenciar agendamentos
GET    /api/v1/admin/calendar       # Dados do calendário
GET    /api/v1/admin/stats          # Estatísticas
```

## 🗄️ Banco de Dados

### Estrutura Principal

- **users** - Usuários do sistema (pacientes e admins)
- **dentists** - Dentistas cadastrados
- **services** - Serviços odontológicos oferecidos
- **appointments** - Agendamentos de consultas
- **dentist_availability** - Horários de trabalho
- **schedule_exceptions** - Exceções de horário
- **refresh_tokens** - Tokens de refresh JWT
- **audit_logs** - Logs de auditoria
- **system_settings** - Configurações do sistema

### Relacionamentos

```sql
users 1:N appointments (paciente)
dentists 1:N appointments
services 1:N appointments
dentists 1:N dentist_availability
dentists 1:N schedule_exceptions
users 1:N refresh_tokens
```

## 🔐 Autenticação

### JWT Access Token
- **Duração**: 7 dias (configurável)
- **Payload**: userId, email, role
- **Header**: `Authorization: Bearer <token>`

### Refresh Token
- **Duração**: 30 dias (configurável)
- **Armazenado**: Banco de dados
- **Usado para**: Renovar access tokens

### Exemplo de Autenticação

```javascript
// Login
const response = await fetch('/api/v1/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'admin@oralprime.com',
    password: 'admin123'
  })
});

const { data } = await response.json();
const { accessToken } = data;

// Usar token em requisições
fetch('/api/v1/appointments', {
  headers: { 'Authorization': `Bearer ${accessToken}` }
});
```

## 📁 Estrutura do Projeto

```
src/
├── controllers/         # Controladores da aplicação
│   ├── AuthController.ts
│   ├── UserController.ts
│   └── ...
├── middlewares/         # Middlewares customizados
│   ├── auth.ts
│   ├── errorHandler.ts
│   └── requestLogger.ts
├── models/              #