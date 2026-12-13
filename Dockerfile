FROM node:22-slim

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npx hardhat compile

CMD ["npx", "hardhat", "test"]
