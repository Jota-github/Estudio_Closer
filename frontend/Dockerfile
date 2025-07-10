# --- Estágio de Desenvolvimento ---
FROM node:18-alpine AS development

# Define o diretório de trabalho
WORKDIR /app

# Copia o package.json e o package-lock.json
COPY package*.json ./

# Instala as dependências
RUN npm install

# Copia o restante do código da aplicação
COPY . .

# Expõe a porta
EXPOSE 3007

# Comando para desenvolvimento
CMD ["npm", "run", "dev"]

# --- Estágio de Build ---
FROM node:18-alpine AS build

WORKDIR /app

# Copia o package.json e o package-lock.json
COPY package*.json ./

# Instala as dependências
RUN npm install

# Copia o restante do código da aplicação
COPY . .

# Define a variável de ambiente para a URL da API
ARG NEXT_PUBLIC_API_BASE_URL
ENV NEXT_PUBLIC_API_BASE_URL=${NEXT_PUBLIC_API_BASE_URL}

# Executa o build da aplicação
RUN npm run build

# --- Estágio de Produção ---
FROM node:18-alpine AS production

WORKDIR /app

# Copia as dependências de produção
COPY package*.json ./
RUN npm install --only=production

# Copia os arquivos de build do estágio anterior
COPY --from=build /app/.next ./.next
COPY --from=build /app/public ./public

# Expõe a porta
EXPOSE 3007

# Comando para iniciar a aplicação em produção
CMD ["npm", "run", "start"] 