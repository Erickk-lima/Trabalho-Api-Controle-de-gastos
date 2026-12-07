# API de Controle de Gastos

API REST desenvolvida em **Node.js**, **Express 5**, **Prisma 7** e **MySQL** para gerenciamento individual de despesas pessoais, com autenticação via **JWT** e senhas armazenadas com hash (**bcryptjs**).



## Pré-requisitos

Antes de iniciar, certifique-se de ter instalado em sua máquina:

- [Node.js](https://nodejs.org/) **22.18 ou superior**
- [MySQL](https://www.mysql.com/) ou MariaDB em execução
- [Postman](https://www.postman.com/)

---

## Criação do banco de dados

- [NoScript] CREATE DATABASE IF NOT EXISTS controle_gastos;


## Instalação e Configuração

No terminal:

- `npm install`
- `cp .env.exemple .env`
- `npx prisma migrate deploy`
- `npx prisma generate`
- `node prisma/seed.js`
- `npm start`

A API ficará disponível em: http://localhost:3000

## Endpoints da API

- O arquivo **postman_collection.json** na raiz do projeto contém todas as requisições prontas, incluindo cenários de sucesso (200, 201, 204) e cenários de erro (400, 401, 404, 409).

- Abra o Postman.

- Clique em **Import** no canto superior esquedo e selecione o arquivo postman_collection.json.

- Execute a requisição Auth - **Login (200)** com o usuário de teste (teste@email.com / 123456).

- Copie o valor do campo token retornado na resposta.

- Abra a aba Variables da collection API de Controle de Gastos, cole o token no campo **value** da variável token e salve (Ctrl + S).

- Execute as demais requisições da collection.

- Confira se as requisições funcionaram no MYSQL rodando os **selects** nos scripts.

