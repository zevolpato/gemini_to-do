# gemini_to-do

Este projeto é uma pequena aplicação To-Do. Foi atualizada para usar um backend Node.js com SQLite para persistência.

Como executar:

1. Instale dependências:

```bash
npm install
```

2. Inicie o servidor:

```bash
npm start
```

3. Abra no navegador:

http://localhost:3000

Os dados são persistidos em `data.db` na raíz do projeto.

Rodando com Docker

1. Buildar a imagem:

```bash
docker build -t gemini-todo:latest .
```

2. Rodar com Docker Compose (persiste `data.db` localmente):

```bash
docker compose up --build
```

Ou rodar diretamente:

```bash
docker run -p 3000:3000 -v "$PWD/data.db":/usr/src/app/data.db gemini-todo:latest
```

