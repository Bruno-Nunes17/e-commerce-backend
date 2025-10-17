# Ecommerce Backend

Projeto backend de e-commerce desenvolvido em **Node.js com Fastify**, integrando **Supabase** como banco de dados (PostgreSQL) e **Edge Functions** para automações.

---

## Estrutura do Projeto

```
ecommerce-backend/
 ┣ 📂 src/
 ┃ ┣ routes/       # Rotas do backend (clientes, produtos, pedidos)
 ┃ ┣ services/     # Regras de negócio e integração com Supabase
 ┃ ┗ utils/        # Funções utilitárias (ex: cliente Supabase)
 ┣ 📂 supabase/
 ┃ ┗ setup.sql     # Script de criação de banco, funções e RLS
 ┣ 📄 package.json
 ┗ 📄 README.md
```

> As Edge Functions agora são configuradas e hospedadas diretamente pelo Supabase.
> O código fonte não precisa mais estar presente no backend local.

---

## Tecnologias Utilizadas

* **Node.js + TypeScript**
* **Fastify** (servidor HTTP leve e performático)
* **Supabase** (PostgreSQL + autenticação + Edge Functions)
* **Dotenv** (gerenciamento de variáveis de ambiente)
* **Supabase JS SDK** (`@supabase/supabase-js`)

---

## Funcionalidades do Projeto

O projeto realiza **todas as operações necessárias para gerenciar um e-commerce completo**, incluindo backend, banco de dados e automações via Supabase:

1. **Criação de tabelas** para clientes, produtos e pedidos.
2. **Row-Level Security (RLS)** para acesso seguro aos dados.
3. **Funções SQL e triggers** para automatizar o cálculo do total dos pedidos.
4. **Views** para consultas otimizadas (ex: resumo de pedidos).
5. **Edge Functions** para automações, como envio de e-mails e exportação de relatórios.

---

## Backend (Fastify)

* Rotas RESTful para gerenciar clientes, produtos e pedidos.
* Integração direta com Supabase via SDK.
* Chamadas HTTP para Edge Functions hospedadas no Supabase.
* Rota raiz `/` para health check:

```json
{
  "message": "Server is running 🚀"
}
```

---

##  Edge Functions (Supabase)

* Totalmente gerenciadas pelo Supabase.
* O backend apenas consome suas rotas HTTP.

### Exemplos de Funções:

* `send-confirmation-email` → Envia e-mail de confirmação de pedido.
* `export-orders-csv` → Gera CSV com resumo dos pedidos.
---

## Fluxo de Execução

| Onde está configurada       | O que faz                         | Quem executa        |
| --------------------------- | --------------------------------- | ------------------- |
| **Supabase Edge Functions** | Código e execução da função       | Supabase (na nuvem) |
| **Backend Fastify**         | Faz requisição HTTP para a função | Seu backend local   |

---

##  Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
PORT=3333
SUPABASE_URL=https://<YOUR_PROJECT>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<YOUR_SUPABASE_SERVICE_ROLE_KEY>
```

---

## Deploy e Execução

1. **Instale as dependências**

   ```bash
   npm install
   ```

2. **Rode o backend local**

   ```bash
   npm run dev
   ```

3. **Health check**

   ```
   GET http://localhost:3333/
   Response: { "message": "Server is running 🚀" }
   ```

4. **Gerencie Edge Functions via CLI do Supabase**

   ```bash
   supabase login
   supabase functions list
   supabase functions deploy <function-name>
   ```

---

## Rotas da API


| Método | Endpoint         | Descrição                                                                   |
| ------ | ---------------- | --------------------------------------------------------------------------- |
| `GET`  | `/clients`       | Lista todos os clientes                                                     |
| `POST` | `/clients`       | Cria um novo cliente                                                        |
| `GET`  | `/products`      | Lista todos os produtos                                                     |
| `POST` | `/products`      | Cadastra um novo produto                                                    |
| `GET`  | `/orders`        | Lista pedidos (resumo via `v_order_summary`)                                |
| `POST` | `/orders`        | Cria pedido, insere itens e chama Edge Function                             |
| `GET`  | `/orders/export` | Exporta todas as orders em CSV chamando a Edge Function `export-orders-csv` |


---

### Clientes

```http
POST /clients
Content-Type: application/json

{
  "name": "Bruno Nunes",
  "email": "bruno@email.com"
}
```

---

### Produtos

```http
POST /products
Content-Type: application/json

{
  "name": "Notebook Dell XPS",
  "description": "Notebook de alto desempenho",
  "price": 9999.99,
  "stock": 5
}
```

---

### Pedidos

```http
POST /orders
Content-Type: application/json

{
  "client_id": "uuid-do-cliente",
  "items": [
    { "product_id": "uuid-produto1", "quantity": 2, "price": 99.90 },
    { "product_id": "uuid-produto2", "quantity": 1, "price": 250.00 }
  ]
}
```

**Fluxo da rota:**

1. Cria o pedido (`orders`).
2. Insere itens (`order_items`).
3. Trigger SQL calcula o total automaticamente.
4. Edge Function `send-confirmation-email` é acionada.

**Resposta**

```json
{
  "id": "uuid-do-pedido",
  "client_id": "uuid-do-cliente",
  "status": "pending",
  "total": 449.80,
  "created_at": "2025-10-16T19:10:00Z"
}
```

---

## Fluxo Completo

```
Cliente → POST /orders
       ↓
Fastify (backend) cria pedido e insere itens
       ↓
Supabase executa trigger SQL e atualiza total
       ↓
Edge Function "send-confirmation-email" é chamada
       ↓
Backend retorna resposta JSON
```

