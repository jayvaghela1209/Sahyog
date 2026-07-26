#----------Stage 1-----------
FROM node:22 AS builder  

WORKDIR /app

COPY package.*json ./

RUN npm install

COPY . .

EXPOSE 5173


#-----------Stage 2-------------
FROM node:22-slim

WORKDIR /app

COPY --from=builder /usr/local /usr/local

COPY . .

CMD ["npm", "run", "dev"]

