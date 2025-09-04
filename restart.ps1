# Script para reiniciar o projeto Closer sem erros
Write-Host "🔄 Parando containers Docker..." -ForegroundColor Yellow
docker-compose down --volumes --remove-orphans

Write-Host "🧹 Limpando cache do Next.js..." -ForegroundColor Yellow
if (Test-Path "frontend\.next") {
    Remove-Item -Recurse -Force "frontend\.next"
    Write-Host "✅ Cache Next.js removido" -ForegroundColor Green
}

Write-Host "🐳 Iniciando containers Docker..." -ForegroundColor Yellow
docker-compose up -d

Write-Host "⏳ Aguardando containers ficarem prontos..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

Write-Host "🚀 Projeto reiniciado com sucesso!" -ForegroundColor Green
Write-Host "Frontend: http://localhost:3007" -ForegroundColor Cyan
Write-Host "Backend: http://localhost:3244" -ForegroundColor Cyan
