# 🚀 Setup do Oral Prime Flow Backend

Guia passo a passo para configurar e executar o backend do sistema odontológico.

## 📋 Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Node.js** versão 18 ou superior
- **MySQL** versão 8.0 ou superior
- **Git**
- **npm** ou **yarn**

## 🔧 Configuração do Ambiente

### 1. Clone o Repositório

```bash
git clone <URL_DO_REPOSITORIO>
cd oral-prime-flow-backend
```

### 2. Instale as Dependências

```bash
npm install
```

### 3. Configure o MySQL

#### Opção A: MySQL Local

1. **Instale o MySQL** (se não estiver instalado)
   ```bash
   # Ubuntu/Debian
   sudo apt update
   sudo apt install mysql-server
   
   # macOS (usando Homebrew)
   brew install mysql
   
   # Windows: Baixe do site oficial do MySQL
   ```

2. **Inicie o MySQL**
   ```bash
   # Linux
   sudo systemctl start mysql
   
   # macOS
   brew services start mysql
   ```

3. **Configure o usuário root** (se necessário)
   ```bash
   sudo mysql_secure_installation
   ```

#### Opção B: Docker (Recomendado)

```bash
# Execute MySQL em container
docker run --name oral-prime-mysql \
  -e MYSQL_ROOT_PASSWORD=rootpassword \
  -e MYSQL_DATABASE=oral_prime_flow \
  -p 3306:3306 \
  -d mysql:8.0

# Aguarde alguns segundos para o MySQL inicializar
sleep 30
```

### 4. Configure as Variáveis de Ambiente

```bash
# Copie o arquivo de exemplo
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:

```env
# Configurações do Servidor
NODE_ENV=development
PORT=3001
API_PREFIX=/api/v1

# Configurações do Banco de Dados
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=rootpassword  # Use sua senha do MySQL
DB_NAME=oral_prime_flow

# Pool de Conexões
DB_CONNECTION_LIMIT=10
DB_QUEUE_LIMIT=0
DB_ACQUIRE_TIMEOUT=60000
DB_TIMEOUT=60000

# JWT Configuration (IMPORTANTE: Altere em produção!)
JWT_SECRET=sua_chave_jwt_super_secreta_com_pelo_menos_32_caracteres_aqui
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=sua_chave_refresh_tambem_muito_secreta_e_diferente
JWT_REFRESH_EXPIRES_IN=30d

# Bcrypt Configuration
BCRYPT_SALT_ROUNDS=12

# CORS Configuration
CORS_ORIGIN=http://localhost:5173,http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100

# Timezone
TZ=America/Sao_Paulo
```

### 5. Configure o Banco de Dados

#### Execute o Schema SQL

```bash
# Via linha de comando MySQL
mysql -u root -p oral_prime_flow < database/schema.sql

# Ou usando Docker
docker exec -i oral-prime-mysql mysql -u root -prootpassword oral_prime_flow < database/schema.sql
```

#### Execute os Dados Iniciais

```bash
# Via linha de comando MySQL
mysql -u root -p oral_prime_flow < database/seed.sql

# Ou usando Docker
docker exec -i oral-prime-mysql mysql -u root -prootpassword oral_prime_flow < database/seed.sql
```

### 6. Verifique a Instalação

```bash
# Teste a conexão com o banco
mysql -u root -p -e "USE oral_prime_flow; SHOW TABLES;"
```

Você deve ver as seguintes tabelas:
- users
- dentists
- services
- appointments
- dentist_availability
- schedule_exceptions
- refresh_tokens
- audit_logs
- system_settings

## 🚀 Executando o Projeto

### Modo Desenvolvimento

```bash
npm run dev
```

O servidor será iniciado em `http://localhost:3001`

### Modo Produção

```bash
# Compile o TypeScript
npm run build

# Execute a versão compilada
npm start
```

## ✅ Verificação da Instalação

### 1. Teste o Health Check

```bash
curl http://localhost:3001/health
```

Resposta esperada:
```json
{
  "status": "OK",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "service": "Oral Prime Flow API",
  "version": "1.0.0",
  "environment": "development"
}
```

### 2. Teste o Ping da API

```bash
curl http://localhost:3001/api/v1/ping
```

### 3. Teste o Login

```bash
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@oralprime.com",
    "password": "admin123"
  }'
```

### 4. Acesse a Documentação

Abra no navegador: `http://localhost:3001/api/v1/docs`

## 🔐 Usuários Padrão

Após executar o seed, você terá os seguintes usuários disponíveis:

### Administradores
- **Email**: `admin@oralprime.com`
- **Senha**: `admin123`
- **Role**: `admin`

- **Email**: `admin2@oralprime.com`
- **Senha**: `admin123`
- **Role**: `admin`

### Pacientes
- **Email**: `joao.silva@email.com`
- **Senha**: `patient123`
- **Role**: `patient`

- **Email**: `maria.santos@email.com`
- **Senha**: `patient123`
- **Role**: `patient`

## 🐛 Solução de Problemas

### Erro: "ECONNREFUSED" ao conectar com MySQL

**Problema**: Não consegue conectar com o banco de dados.

**Soluções**:
1. Verifique se o MySQL está rodando:
   ```bash
   sudo systemctl status mysql
   ```

2. Teste a conexão manualmente:
   ```bash
   mysql -u root -p
   ```

3. Verifique as credenciais no arquivo `.env`

4. Se usando Docker, verifique se o container está rodando:
   ```bash
   docker ps | grep mysql
   ```

### Erro: "Access denied for user"

**Problema**: Credenciais incorretas do MySQL.

**Soluções**:
1. Verifique usuário e senha no `.env`
2. Recrie o usuário MySQL:
   ```sql
   CREATE USER 'root'@'localhost' IDENTIFIED BY 'sua_senha';
   GRANT ALL PRIVILEGES ON oral_prime_flow.* TO 'root'@'localhost';
   FLUSH PRIVILEGES;
   ```

### Erro: "Database 'oral_prime_flow' doesn't exist"

**Problema**: Banco de dados não foi criado.

**Soluções**:
1. Crie o banco manualmente:
   ```sql
   CREATE DATABASE oral_prime_flow;
   ```

2. Execute o schema novamente:
   ```bash
   mysql -u root -p oral_prime_flow < database/schema.sql
   ```

### Erro: "JWT_SECRET is not defined"

**Problema**: Variável de ambiente não configurada.

**Soluções**:
1. Verifique se o arquivo `.env` existe
2. Confirme se `JWT_SECRET` está definido no `.env`
3. Reinicie o servidor após alterar o `.env`

### Erro de Port já em uso

**Problema**: Porta 3001 já está sendo usada.

**Soluções**:
1. Altere a porta no `.env`:
   ```env
   PORT=3002
   ```

2. Ou finalize o processo que está usando a porta:
   ```bash
   lsof -ti:3001 | xargs kill -9
   ```

### Performance lenta

**Problema**: Aplicação rodando lentamente.

**Soluções**:
1. Verifique o pool de conexões MySQL no `.env`
2. Monitore o uso de memória:
   ```bash
   htop
   ```
3. Otimize as queries do banco de dados
4. Considere usar cache (Redis)

## 📊 Monitoramento

### Logs da Aplicação

Os logs são exibidos no console durante o desenvolvimento. Em produção, considere usar um serviço de logging como Winston.

### Métricas do Banco

```sql
-- Verificar conexões ativas
SHOW PROCESSLIST;

-- Ver status do banco
SHOW STATUS LIKE 'Threads_connected';

-- Verificar queries lentas
SHOW VARIABLES LIKE 'slow_query_log';
```

## 🔄 Próximos Passos

1. **Configure o Frontend**: Conecte com o frontend React
2. **SSL/HTTPS**: Configure certificados para produção
3. **Backup**: Configure backup automático do banco
4. **Monitoramento**: Implemente logs e alertas
5. **CI/CD**: Configure deploy automatizado

## 📞 Suporte

Se encontrar problemas durante a configuração:

1. Verifique os logs da aplicação
2. Consulte a seção de troubleshooting
3. Abra uma issue no repositório do projeto
4. Entre em contato com a equipe de desenvolvimento

---

**✅ Configuração concluída com sucesso!**

Seu backend do Oral Prime Flow está pronto para uso. Acesse `http://localhost:3001/api/v1/docs` para ver a documentação completa da API.