# --- Estágio de Desenvolvimento ---
FROM node:18-alpine AS development

# Define o diretório de trabalho
WORKDIR /usr/src/app

# Copia o package.json e package-lock.json
COPY package*.json ./

# Instala as dependências
RUN npm install

# Copia o código da aplicação
COPY . .

# Gera o cliente Prisma
RUN npx prisma generate

# Expõe a porta que a aplicação vai rodar
EXPOSE 3244

# Comando para iniciar a aplicação em modo de desenvolvimento
CMD ["npm", "run", "start:dev"]

# --- Estágio de Build ---
FROM node:18-alpine AS build

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm install

COPY . .

# Gera o cliente Prisma
RUN npx prisma generate

# Executa o build da aplicação
RUN npm run build

# --- Estágio de Produção ---
FROM node:18-alpine AS production

WORKDIR /usr/src/app

COPY package*.json ./
RUN npm install --only=production

COPY . .
COPY --from=build /usr/src/app/dist ./dist

# Gera o cliente Prisma para produção
RUN npx prisma generate

EXPOSE 3244

CMD ["node", "dist/main"] 