# Estudio Closer - Sistema de Gerenciamento

Sistema completo de gerenciamento para estúdio fotográfico, incluindo controle de clientes, sessões, pagamentos e entrega de fotos.

## 🚀 Executando com Docker

### Pré-requisitos

- Docker
- Docker Compose

### Configuração Inicial

1. **Clone o repositório:**
   ```bash
   git clone <repository-url>
   cd Closer
   ```

2. **Configure as variáveis de ambiente:**
   ```bash
   # Criar .env na raiz do projeto
   cp env.example .env
   
   # Criar .env no backend
   cd backend
   cp env.example .env
   cd ..
   ```

3. **Execute a aplicação:**
   ```bash
   docker-compose up -d
   ```

### Acessando a Aplicação

- **Frontend:** http://localhost:3007
- **Backend API:** http://localhost:3244
- **Banco de Dados:** localhost:5433

### Comandos Úteis

```bash
# Iniciar todos os serviços
docker-compose up -d

# Ver logs de todos os serviços
docker-compose logs -f

# Ver logs de um serviço específico
docker-compose logs -f frontend
docker-compose logs -f backend
docker-compose logs -f database

# Parar todos os serviços
docker-compose down

# Parar e remover volumes (cuidado: isso apaga o banco de dados)
docker-compose down -v

# Reconstruir as imagens
docker-compose build --no-cache

# Executar comandos dentro dos containers
docker-compose exec backend npm run start:dev
docker-compose exec frontend npm run dev

# Inserir dados de exemplo no banco
./scripts/seed-database.sh
```

## 🏗️ Estrutura do Projeto

```
Closer/
├── frontend/          # Aplicação Next.js
├── backend/           # API NestJS
├── docker-compose.yml # Configuração Docker
├── env.example        # Variáveis de ambiente
└── README.md
```

## 🔧 Desenvolvimento

### Frontend (Next.js)
- **Porta:** 3007
- **Tecnologias:** Next.js, TypeScript, Tailwind CSS, Radix UI
- **Hot Reload:** Disponível em desenvolvimento

### Backend (NestJS)
- **Porta:** 3244
- **Tecnologias:** NestJS, TypeScript, Prisma, PostgreSQL
- **Hot Reload:** Disponível em desenvolvimento

### Banco de Dados
- **PostgreSQL:** Porta 5433
- **Persistência:** Volume Docker para dados

## 📊 Funcionalidades

- ✅ Controle de Clientes
- ✅ Gerenciamento de Sessões
- ✅ Controle de Pagamentos
- ✅ Status de Entrega de Fotos
- ✅ Filtros e Busca
- ✅ Interface Responsiva

## 🔍 Troubleshooting

### Problemas Comuns

1. **Porta já em uso:**
   ```bash
   # Verificar portas em uso
   lsof -i :3007
   lsof -i :3244
   lsof -i :5433
   ```

2. **Container não inicia:**
   ```bash
   # Verificar logs
   docker-compose logs [service-name]
   ```

3. **Banco de dados não conecta:**
   ```bash
   # Verificar se o PostgreSQL está rodando
   docker-compose exec database psql -U closer -d closerdb
   ```

4. **Reconstruir containers:**
   ```bash
   docker-compose down
   docker-compose build --no-cache
   docker-compose up -d
   ```

## 🚀 Produção

Para deploy em produção, use os estágios de produção dos Dockerfiles:

```bash
# Build para produção
docker-compose -f docker-compose.prod.yml up -d
```

## 📝 Licença

Este projeto é privado e de uso exclusivo do Estudio Closer.