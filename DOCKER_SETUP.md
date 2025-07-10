# 🐳 Configuração Docker - Estudio Closer

## 📋 Resumo das Configurações Implementadas

### ✅ Arquivos Criados/Atualizados

1. **docker-compose.yml** - Configuração principal dos serviços
2. **docker-compose.prod.yml** - Configuração para produção
3. **frontend/Dockerfile** - Multi-stage build para Next.js
4. **backend/Dockerfile** - Multi-stage build para NestJS
5. **frontend/.dockerignore** - Otimização do build do frontend
6. **backend/.dockerignore** - Otimização do build do backend
7. **env.example** - Variáveis de ambiente de exemplo
8. **scripts/docker-manager.sh** - Script de gerenciamento
9. **QUICKSTART.md** - Guia de início rápido
10. **README.md** - Documentação atualizada

### 🏗️ Estrutura dos Containers

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │    Backend      │    │   Database      │
│   (Next.js)     │    │   (NestJS)      │    │ (PostgreSQL)    │
│   Port: 3007    │    │   Port: 3244    │    │   Port: 5433    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │  Docker Network │
                    │ closer_network  │
                    └─────────────────┘
```

### 🔧 Configurações dos Serviços

#### Frontend (Next.js)
- **Porta:** 3007
- **Hot Reload:** ✅ Configurado
- **Volumes:** Código fonte + node_modules
- **Health Check:** ✅ Implementado

#### Backend (NestJS)
- **Porta:** 3244
- **Hot Reload:** ✅ Configurado
- **Volumes:** Código fonte + node_modules
- **Health Check:** ✅ Implementado
- **Database:** Dependência configurada

#### Database (PostgreSQL)
- **Porta:** 5433
- **Persistência:** Volume Docker
- **Health Check:** ✅ Implementado
- **Restart Policy:** unless-stopped

### 🚀 Comandos de Execução

#### Desenvolvimento
```bash
# Iniciar todos os serviços
docker-compose up -d

# Ver logs
docker-compose logs -f

# Parar serviços
docker-compose down
```

#### Produção
```bash
# Deploy em produção
docker-compose -f docker-compose.prod.yml up -d
```

#### Script de Gerenciamento
```bash
# Usar o script de gerenciamento
./scripts/docker-manager.sh start
./scripts/docker-manager.sh stop
./scripts/docker-manager.sh logs
./scripts/docker-manager.sh status
```

### 🔍 Health Checks Implementados

#### Backend Health Check
- **Endpoint:** `/health`
- **Método:** GET
- **Resposta:**
```json
{
  "status": "ok",
  "timestamp": "2025-01-XX...",
  "service": "closer-backend"
}
```

#### Frontend Health Check
- **URL:** `http://localhost:3007`
- **Método:** GET
- **Status:** 200 OK

#### Database Health Check
- **Comando:** `pg_isready -U closer -d closerdb`
- **Intervalo:** 10s
- **Timeout:** 5s
- **Retries:** 5

### 📊 Variáveis de Ambiente

```env
# Database
POSTGRES_USER=closer
POSTGRES_PASSWORD=closer123
POSTGRES_DB=closerdb
DB_PORT=5433

# Backend
BACKEND_PORT=3244
DATABASE_URL=postgresql://closer:closer123@database:5432/closerdb

# Frontend
FRONTEND_PORT=3007
NEXT_PUBLIC_API_BASE_URL=http://localhost:3244
```

### 🛠️ Recursos Implementados

#### Multi-stage Builds
- **Desenvolvimento:** Hot reload e volumes
- **Produção:** Build otimizado e estático

#### Volumes Persistentes
- **Database:** `closer_db_data`
- **Frontend:** Código fonte + `.next`
- **Backend:** Código fonte + `node_modules`

#### Networks
- **Desenvolvimento:** `closer_network`
- **Produção:** `closer_network_prod`

#### Health Checks
- **Backend:** Endpoint `/health`
- **Frontend:** Verificação de disponibilidade
- **Database:** `pg_isready`

#### Restart Policies
- **Todos os serviços:** `unless-stopped`

### 🔧 Otimizações Implementadas

#### .dockerignore
- Exclusão de arquivos desnecessários
- Redução do contexto de build
- Melhoria na performance

#### Multi-stage Dockerfiles
- Separação de dependências de dev/prod
- Redução do tamanho das imagens
- Otimização para produção

#### Health Checks
- Monitoramento automático de saúde
- Dependências entre serviços
- Recuperação automática

### 📝 Próximos Passos

1. **Testar a configuração:**
   ```bash
   docker-compose up -d
   ```

2. **Verificar logs:**
   ```bash
   docker-compose logs -f
   ```

3. **Acessar a aplicação:**
   - Frontend: http://localhost:3007
   - Backend: http://localhost:3244

4. **Usar o script de gerenciamento:**
   ```bash
   ./scripts/docker-manager.sh help
   ```

### 🎯 Benefícios da Configuração

- ✅ **Isolamento:** Cada serviço em seu próprio container
- ✅ **Portabilidade:** Funciona em qualquer ambiente com Docker
- ✅ **Escalabilidade:** Fácil replicação e load balancing
- ✅ **Desenvolvimento:** Hot reload e volumes para desenvolvimento
- ✅ **Produção:** Builds otimizados para produção
- ✅ **Monitoramento:** Health checks e logs centralizados
- ✅ **Gerenciamento:** Scripts automatizados para operações comuns

---

**🎉 Configuração Docker completa implementada com sucesso!** 