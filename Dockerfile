FROM node:18-alpine

WORKDIR /usr/src/app

# Instalar dependências primeiro (cache)
COPY package*.json ./
RUN npm ci --only=production

# Copiar código da aplicação
COPY . .

EXPOSE 3000

CMD ["node", "server.js"]
