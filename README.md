# Smart Expense Tracker

A modern expense tracking web application built with Next.js, React, and TypeScript. It helps users manage transactions, budgets, recurring expenses, categories, imports, and authentication from a unified dashboard.

## Live Application

[Open Smart Expense Tracker](https://smart-expense-tracker-web-app-omega.vercel.app/)

## Features

- Dashboard with financial summaries and cash-flow insights
- Transaction creation, editing, and transaction history
- Category management and category-based spending breakdown
- Monthly budget creation and tracking
- Recurring expense management
- CSV transaction import
- Sign-in and sign-up authentication
- Responsive application shell and navigation
- Recharts-based data visualization

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Drizzle ORM
- PostgreSQL
- Better Auth
- Recharts
- Base UI
- Lucide React
- pnpm

## Project Structure

```text
app/          Next.js routes, API handlers, and server actions
components/   Application and reusable UI components
lib/          Shared utilities and data/configuration modules
public/       Static assets
```

## Getting Started

### Prerequisites

- Node.js 18 or newer
- pnpm
- A PostgreSQL database

### Installation

```bash
pnpm install
```

### Environment Configuration

Create a `.env.local` file in the project root and configure the database and authentication variables required by the application.

### Run Locally

```bash
pnpm dev
```

Open `http://localhost:3000` in your browser.

### Production Build

```bash
pnpm build
pnpm start
```

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Create a production build |
| `pnpm start` | Start the production server |

## Deployment

The application is deployed on Vercel:

https://smart-expense-tracker-web-app-omega.vercel.app/

## Language Composition

- TypeScript: 90,927 bytes
- CSS: 3,308 bytes
- JavaScript: 325 bytes

## Repository

[GitHub Repository](https://github.com/Sakshi-2006/smart-expense-tracker-web-app)
