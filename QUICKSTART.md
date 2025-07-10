# 🚀 Quick Start - Estudio Closer

## Execução Rápida com Docker

### 1. Pré-requisitos
- Docker instalado
- Docker Compose instalado

### 2. Configuração Inicial
```bash
# Clone o repositório (se ainda não fez)
git clone <repository-url>
cd Closer

# Configure as variáveis de ambiente
# Criar .env na raiz do projeto
cp env.example .env

# Criar .env no backend
cd backend
cp env.example .env
cd ..
```

### 3. Executar a Aplicação
```bash
# Iniciar todos os serviços
docker-compose up -d

# Ou usar o script de gerenciamento
./scripts/docker-manager.sh start
```

### 4. Acessar a Aplicação
- **Frontend:** http://localhost:3007
- **Backend API:** http://localhost:3244
- **Banco de Dados:** localhost:5433

### 5. Comandos Úteis

```bash
# Ver logs
docker-compose logs -f

# Parar serviços
docker-compose down

# Reconstruir imagens
docker-compose build --no-cache

# Usar o script de gerenciamento
./scripts/docker-manager.sh help
```

### 6. Troubleshooting

**Problema:** Porta já em uso
```bash
# Verificar portas
lsof -i :3007
lsof -i :3244
lsof -i :5433
```

**Problema:** Container não inicia
```bash
# Verificar logs
docker-compose logs [service-name]
```

**Problema:** Banco não conecta
```bash
# Verificar se PostgreSQL está rodando
docker-compose exec database psql -U closer -d closerdb
```

### 7. Desenvolvimento

Para desenvolvimento com hot reload:
```bash
# Os volumes já estão configurados para hot reload
# Qualquer alteração no código será refletida automaticamente
```

### 8. Produção

Para deploy em produção:
```bash
docker-compose -f docker-compose.prod.yml up -d
```

---

**🎉 Pronto!** Sua aplicação está rodando em containers Docker. 