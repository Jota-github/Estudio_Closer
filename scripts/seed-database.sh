#!/bin/bash

# Script para executar o seed do banco de dados
# Uso: ./scripts/seed-database.sh

set -e

# Cores para output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

print_message() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_message "🌱 Executando seed do banco de dados..."

# Verificar se os containers estão rodando
if ! docker-compose ps | grep -q "closer_backend"; then
    print_warning "Backend não está rodando. Iniciando containers..."
    docker-compose up -d
fi

# Aguardar um pouco para o backend inicializar
sleep 5

# Executar o seed
print_message "Inserindo dados de exemplo..."
docker-compose exec backend node seed.js

print_message "✅ Seed concluído com sucesso!"
print_message "🎉 A aplicação agora tem dados de exemplo para testar!"
print_message "📊 Acesse: http://localhost:3007" 