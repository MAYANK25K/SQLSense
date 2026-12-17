<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white" alt="Prisma" />
  <img src="https://img.shields.io/badge/PostgreSQL-supported-4169E1?logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Gemini-2.5%20Flash-8E75B2?logo=googlegemini&logoColor=white" alt="Gemini" />
  <img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="MIT License" />
</p>

# SQLSense

**Query your database in plain English.** SQLSense connects to your PostgreSQL database, reads its schema, and uses Google's Gemini AI to turn natural-language questions into safe, read-only SQL — then shows the results as a table or chart.

> Stop writing SQL by hand. Ask questions naturally, get accurate queries, and see results in seconds.

## 🔴 LIVE TERMINAL

> **[ENTER THE PLATFORM ➔](https://sql-sense-cyan.vercel.app/)**

## Features

- **Schema-aware AI** — Introspects your actual database (tables, columns, types, keys) before generating any SQL, so queries match your real schema.
- **Read-only by design** — Every generated query is validated and capped with a safety `LIMIT`. No `INSERT`, `UPDATE`, `DELETE`, or `DROP` is ever executed.
- **Auto visualization** — Results render as a table or an auto-selected chart (bar / line / pie).
- **Full SQL transparency** — The exact generated SQL is always shown and editable before you run it.
- **Query history** — Every question and query is logged, searchable, and re-runnable.
- **Saved queries** — Bookmark useful queries from your history for one-click reuse.
- **Multi-connection support** — Manage and switch between multiple PostgreSQL connections, with schema caching on connect.
- **Google sign-in** — Authentication via NextAuth (Auth.js) v5 with the Google provider.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router) |
| UI | React 19, Tailwind CSS 4, Monaco Editor, Recharts |
| Auth | [NextAuth.js v5](https://authjs.dev) (Google OAuth) |
| ORM / DB | [Prisma](https://www.prisma.io) + PostgreSQL |
| AI | [Google Gemini](https://ai.google.dev) (`@google/generative-ai`) |
| DB driver | [`pg`](https://node-postgres.com) for user-connected databases |

## How It Works

1. **Connect your database** — Add PostgreSQL connection details. SQLSense introspects and caches the schema automatically.
2. **Ask your question** — Type what you want to know in plain English. No SQL knowledge required.
3. **Get SQL + results** — Gemini writes the query against your real schema, SQLSense executes it in a read-only transaction, and shows the results as a table or chart.

## Example Prompts

These prompts are written for the **demo store** in [`demo/sample_store.sql`](demo/sample_store.sql): an online shop with `customers`, `products`, `orders` and `order_items`. Load it first (see [Try it with the demo database](#5-optional-try-it-with-the-demo-database)), then ask any of the questions below. On your own database, use your own table names. SQLSense reads your schema, so plain questions work.

The five prompts shown as buttons on the Query page are the first five below.

### Start here
- Show the 10 most recent orders with customer names
- What are the top 5 products by revenue?
- How many orders were placed each month?
- List customers who have never placed an order
- What is the average order value by city?

### Simple lookups
- Show all products in the Books category
- List the 5 most expensive products
- Which products are out of stock?
- How many customers do we have in each city?

### Filters and dates
- Show customers who signed up in the last 30 days
- How many orders were placed this month?
- How many orders are in each status?
- Show all cancelled orders from Mumbai customers

### Revenue and totals
- What is the total revenue from delivered orders?
- What is the total revenue per category?
- Show each order with its total amount
- Which city brings in the most revenue?

### Customers and products
- Who are the top 10 customers by total spending?
- Which customers have placed more than 3 orders?
- Which product has been ordered the most times?
- Show each customer's first and latest order date

### Trends over time
- Show monthly revenue for the last 6 months
- How many new customers signed up each month?
- On which day of the week do we get the most orders?
- Show the running total of revenue by day

### Advanced
- Rank products by revenue within each category
- What share of total revenue does each category bring?
- Which customers ordered in every one of the last 3 months?

### These are refused, on purpose
SQLSense only reads. A request to change data is turned into SQL, but it never runs:
- Delete all cancelled orders
- Change the price of the Wireless Mouse to 999

> Every read prompt above was checked by running a matching SQL query against the demo store; each returns rows. Gemini may write the SQL a little differently each time, and you can always edit it before you run it. Results are capped at 100 rows.

## Screenshots

### Landing page
Marketing page pitching the "query your database in plain English" flow, with a live example (natural-language question → generated SQL) and a three-step "connect → ask → get results" overview.

<img src="public/Welcome_page.jpeg" width="700" alt="SQLSense landing page" />

### Sign in
Google OAuth sign-in screen, powered by NextAuth (Auth.js) v5.

<img src="public/Login.jpeg" width="500" alt="Sign-in page with Continue with Google" />

### Ask a question
The Query page in its empty state, with the active database connection shown at the top and example prompts to get started.

<img src="public/Home_page.jpeg" width="700" alt="Query page empty state with example prompts" />

### Generated SQL
After asking "Show me the 10 most recent orders," Gemini generates the SQL against the real schema, along with a plain-English explanation of what the query does.

<img src="public/Query.jpeg" width="700" alt="Generated SQL with explanation" />

### Results — table view
Query results rendered as a sortable table, with execution time and row count.

<img src="public/Table.jpeg" width="700" alt="Query results in table view" />

### Results — chart view
The same results auto-visualized as a bar chart, with quick toggles for bar, line, and pie chart types.

<img src="public/Charts.png" width="700" alt="Query results in chart view" />

### Connections
Manage saved PostgreSQL connections — test connectivity, re-sync the cached schema, or set a default database.

<img src="public/Connections.jpeg" width="700" alt="Connections management page" />

### Query history
Every question is logged with its status, row count, execution time, and timestamp, and can be filtered by database or success/error state.

<img src="public/Query_history.jpeg" width="700" alt="Query history list" />

### Saved queries
Bookmark useful queries from History for instant reuse later (shown here in its empty state).

<img src="public/Saved.jpeg" width="700" alt="Saved queries empty state" />

## Getting Started

### Prerequisites

- Node.js 18+
- A PostgreSQL database for the app's own data (users, connections, history)
- A [Google Gemini API key](https://ai.google.dev/)
- A [Google OAuth Client ID/Secret](https://console.cloud.google.com/apis/credentials) for sign-in

### 1. Clone and install

```bash
git clone https://github.com/<your-username>/sqlsense.git
cd sqlsense
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```bash
# App database (stores users, connections, query history)
DATABASE_URL="postgresql://user:password@localhost:5432/sqlsense"

# NextAuth (Auth.js v5)
AUTH_SECRET="generate-with-npx-auth-secret"
AUTH_GOOGLE_ID="your-google-oauth-client-id"
AUTH_GOOGLE_SECRET="your-google-oauth-client-secret"

# Google Gemini API key for natural-language-to-SQL generation
GEMINI_API_KEY="your-gemini-api-key"
```

> Generate `AUTH_SECRET` with `npx auth secret`.

### 3. Set up the database

```bash
npx prisma migrate deploy
npx prisma generate
```

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. (Optional) Try it with the demo database

`demo/sample_store.sql` creates a small online store (60 customers, 15 products, about 230 orders) in an **empty** PostgreSQL database, for example a free [Neon](https://neon.tech) or [Supabase](https://supabase.com) project. Load it with a user that can create tables:

```bash
psql "postgresql://USER:PASSWORD@HOST/DBNAME" -f demo/sample_store.sql
```

It drops and recreates its four tables, so run it only on a database meant for the demo. Then add the database under **Connections** and try the [example prompts](#example-prompts).

## Project Structure

```
app/
  (dashboard)/         # Authenticated dashboard routes (query, connections, history, saved)
  api/                 # Route handlers (auth, connections, query, history, saved, dashboard)
  login/                # Sign-in page
components/
  query/                # Query input, SQL editor, results table/chart
  connections/          # Connection management + schema viewer
  history/, saved/       # History and saved-query lists
lib/
  db.js                 # Pool creation, connection testing, schema introspection
  sqlParser.js           # Safety checks (one SELECT only, LIMIT cap)
  prisma.js              # Prisma client singleton
demo/
  sample_store.sql       # Demo store for the example prompts
prisma/
  schema.prisma          # App data model
  migrations/             # SQL migrations
```

## Security Notes

- User-provided database credentials are only ever used to open short-lived connections (max pool size 3, 5s connection timeout) — never persisted in plaintext logs.
- Only one `SELECT` (or `WITH ... SELECT`) statement is accepted. Anything else is rejected before it reaches your database.
- Every query runs inside a `READ ONLY` transaction with a 10-second timeout, so PostgreSQL itself refuses any write, even one hidden inside a `WITH` query.
- Generated SQL is capped with `LIMIT 100` when it has no limit of its own.
- All API routes are gated behind an authenticated session.

**Recommended: connect with a read-only database user.** Then even a bug in SQLSense cannot change your data:

```sql
CREATE USER sqlsense_reader WITH PASSWORD 'choose-a-strong-password';
GRANT CONNECT ON DATABASE your_database TO sqlsense_reader;
GRANT USAGE ON SCHEMA public TO sqlsense_reader;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO sqlsense_reader;
```

## License

Licensed under the [MIT License](LICENSE).