FROM node:18-bullseye-slim

# Installation de Java 17 (nécessaire pour Minecraft >= 1.18 et ATM7)
RUN apt-get update && \
    apt-get install -y openjdk-17-jre-headless && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copie des dépendances Node et installation
COPY package.json .
RUN npm install

# Copie du code source
COPY . .

# Ports pour l'IHM et Minecraft
EXPOSE 3000 25565

CMD ["node", "server.js"]