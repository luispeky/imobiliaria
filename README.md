# Sistema Imobiliária

Sistema completo de gestão para imobiliárias — cadastro de imóveis, proprietários, clientes/leads, agendamento de visitas, dashboard com indicadores e relatórios.

## Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript**
- **Prisma** + **SQLite** (banco local em arquivo)
- **Tailwind CSS** (tema escuro)
- Autenticação por **cookie httpOnly + JWT** (`jose`) com middleware de proteção de rotas

## Funcionalidades

- **Dashboard**: total de imóveis, disponíveis/reservados, valor da carteira à venda, negócios fechados, próximas visitas, distribuição por tipo e destaques.
- **Imóveis**: CRUD completo com código, tipo (casa, apartamento, terreno, comercial, rural), finalidade (venda/aluguel), status, preço, condomínio, IPTU, quartos/suítes/banheiros/vagas, área, endereço, proprietário e destaque. Busca e filtros por tipo, finalidade e status.
- **Proprietários**: CRUD com contato e documento; contagem de imóveis vinculados.
- **Clientes / Leads**: CRUD com interesse (comprar/alugar), orçamento, status do funil (ativo, em negociação, fechado, perdido) e observações.
- **Visitas**: agendamento vinculando imóvel + cliente + data/hora; marcação rápida de realizada/cancelada.

## Como rodar

```bash
npm install
npm run setup   # gera o client, cria o banco e popula com dados de exemplo
npm run dev     # inicia em http://localhost:3014
```

### Acesso padrão

- **E-mail:** admin@imobiliaria.com
- **Senha:** admin123

## Scripts úteis

- `npm run dev` — desenvolvimento (porta 3014)
- `npm run build` / `npm start` — produção
- `npm run db:studio` — Prisma Studio
- `npm run db:reset` — recria o banco e roda o seed
- `npm run db:seed` — apenas popula os dados de exemplo

## Variáveis de ambiente

Veja `.env.example`. As principais:

- `DATABASE_URL` — caminho do SQLite (padrão `file:./dev.db`)
- `AUTH_SECRET` — segredo do JWT (troque em produção)
- `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` — credenciais do admin criado no seed
