#!/bin/bash

# Script para gerenciar containers do Estudio Closer
# Uso: ./scripts/docker-manager.sh [comando]

set -e

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Função para imprimir mensagens coloridas
print_message() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_header() {
    echo -e "${BLUE}================================${NC}"
    echo -e "${BLUE}  Estudio Closer - Docker Manager${NC}"
    echo -e "${BLUE}================================${NC}"
}

# Função para verificar se o Docker está rodando
check_docker() {
    if ! docker info > /dev/null 2>&1; then
        print_error "Docker não está rodando. Por favor, inicie o Docker e tente novamente."
        exit 1
    fi
}

# Função para verificar se o docker-compose está disponível
check_docker_compose() {
    if ! command -v docker-compose &> /dev/null; then
        print_error "docker-compose não está instalado. Por favor, instale o docker-compose."
        exit 1
    fi
}

# Função para iniciar os serviços
start_services() {
    print_message "Iniciando serviços do Estudio Closer..."
    docker-compose up -d
    print_message "Serviços iniciados com sucesso!"
    print_message "Frontend: http://localhost:3007"
    print_message "Backend: http://localhost:3244"
    print_message "Database: localhost:5433"
}

# Função para parar os serviços
stop_services() {
    print_message "Parando serviços do Estudio Closer..."
    docker-compose down
    print_message "Serviços parados com sucesso!"
}

# Função para reiniciar os serviços
restart_services() {
    print_message "Reiniciando serviços do Estudio Closer..."
    docker-compose restart
    print_message "Serviços reiniciados com sucesso!"
}

# Função para mostrar logs
show_logs() {
    local service=${1:-""}
    if [ -z "$service" ]; then
        print_message "Mostrando logs de todos os serviços..."
        docker-compose logs -f
    else
        print_message "Mostrando logs do serviço: $service"
        docker-compose logs -f "$service"
    fi
}

# Função para reconstruir as imagens
rebuild_images() {
    print_message "Reconstruindo imagens Docker..."
    docker-compose build --no-cache
    print_message "Imagens reconstruídas com sucesso!"
}

# Função para limpar containers e volumes
cleanup() {
    print_warning "Esta ação irá parar todos os containers e remover volumes (dados do banco serão perdidos)."
    read -p "Tem certeza que deseja continuar? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        print_message "Limpando containers e volumes..."
        docker-compose down -v
        docker system prune -f
        print_message "Limpeza concluída!"
    else
        print_message "Operação cancelada."
    fi
}

# Função para mostrar status dos serviços
show_status() {
    print_message "Status dos serviços:"
    docker-compose ps
}

# Função para executar comandos dentro dos containers
exec_command() {
    local service=$1
    local command=$2
    
    if [ -z "$service" ] || [ -z "$command" ]; then
        print_error "Uso: $0 exec [service] [command]"
        print_message "Serviços disponíveis: frontend, backend, database"
        exit 1
    fi
    
    print_message "Executando comando no serviço $service: $command"
    docker-compose exec "$service" "$command"
}

# Função para mostrar ajuda
show_help() {
    print_header
    echo "Uso: $0 [comando]"
    echo ""
    echo "Comandos disponíveis:"
    echo "  start           - Inicia todos os serviços"
    echo "  stop            - Para todos os serviços"
    echo "  restart         - Reinicia todos os serviços"
    echo "  logs [service]  - Mostra logs (opcional: especificar serviço)"
    echo "  status          - Mostra status dos serviços"
    echo "  rebuild         - Reconstrói as imagens Docker"
    echo "  cleanup         - Para serviços e remove volumes"
    echo "  exec [service] [command] - Executa comando dentro do container"
    echo "  help            - Mostra esta ajuda"
    echo ""
    echo "Exemplos:"
    echo "  $0 start"
    echo "  $0 logs frontend"
    echo "  $0 exec backend npm run start:dev"
    echo "  $0 exec database psql -U closer -d closerdb"
}

# Função principal
main() {
    check_docker
    check_docker_compose
    
    case "${1:-help}" in
        start)
            start_services
            ;;
        stop)
            stop_services
            ;;
        restart)
            restart_services
            ;;
        logs)
            show_logs "$2"
            ;;
        status)
            show_status
            ;;
        rebuild)
            rebuild_images
            ;;
        cleanup)
            cleanup
            ;;
        exec)
            exec_command "$2" "$3"
            ;;
        help|--help|-h)
            show_help
            ;;
        *)
            print_error "Comando inválido: $1"
            show_help
            exit 1
            ;;
    esac
}

# Executar função principal
main "$@" 