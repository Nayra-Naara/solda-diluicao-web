# Imagem base
FROM node:24-slim

# Diretório de trabalho
WORKDIR /app

# Copiar arquivos de dependências
COPY package.json package-lock.json ./

# Instalar dependências
RUN npm ci

# Copiar aplicação
COPY . .

# Porta do frontend
EXPOSE 5173

# Iniciar Vite
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]