# --- Estágio de Desenvolvimento ---
FROM node:20-alpine AS development

# Define o diretório de trabalho
WORKDIR /usr/src/app

# Copia o package.json e package-lock.json
COPY package*.json ./

# Instala as dependências (dev) de forma reprodutível
RUN npm ci

# Copia o código da aplicação
COPY . .

# Gera o cliente Prisma
RUN npx prisma generate

# Expõe a porta que a aplicação vai rodar
EXPOSE 3244

# Comando para iniciar a aplicação em modo de desenvolvimento
CMD ["npm", "run", "start:dev"]

# --- Estágio de Build ---
FROM node:20-alpine AS build

WORKDIR /usr/src/app

COPY package*.json ./
# Instala todas as dependências (inclui dev para build)
RUN npm ci

COPY . .

# Gera o cliente Prisma
RUN npx prisma generate

# Executa o build da aplicação
RUN npm run build

# Remove dependências de desenvolvimento, deixando apenas produção
RUN npm prune --omit=dev

# --- Estágio de Produção ---
FROM node:20-alpine AS production

WORKDIR /usr/src/app

# Define ambiente somente produção
ENV NODE_ENV=production

# Copia apenas artefatos necessários do build
COPY package*.json ./
COPY --from=build /usr/src/app/node_modules ./node_modules
COPY --from=build /usr/src/app/dist ./dist

EXPOSE 3244

# Executa como usuário não-root (presente na imagem oficial do Node)
USER node

CMD ["node", "dist/main"]