# Budmate Accounting SaaS

GST Compliance Accounting Software for Indian MSMEs

## Project Structure

```
bud-mate-accounting/
├── apps/
│   ├── api/          # NestJS backend API
│   └── web/          # Next.js frontend
├── packages/
│   ├── shared/       # Shared types and utilities
│   └── ts-config/    # Shared TypeScript configurations
├── package.json      # Root package configuration
└── turbo.json        # Turborepo pipeline configuration
```

## Prerequisites

- Node.js >= 20.0.0
- npm >= 10.0.0
- PostgreSQL (for local development)
- Redis (for queue processing)

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp apps/api/.env.example apps/api/.env
   cp apps/web/.env.example apps/web/.env
   ```

3. **Start development:**
   ```bash
   npm run dev
   ```

This will start:
- API server at http://localhost:3001
- Web app at http://localhost:3000

## Available Scripts

- `npm run dev` - Start all apps in development mode
- `npm run build` - Build all apps
- `npm run lint` - Lint all apps
- `npm run test` - Run all tests
- `npm run format` - Format code with Prettier

## Architecture

- **Monorepo**: Turborepo for efficient task running
- **Backend**: NestJS with TypeORM, PostgreSQL, Redis
- **Frontend**: Next.js 15 with shadcn/ui, Tailwind CSS
- **Authentication**: JWT with Passport.js
- **Multi-tenancy**: PostgreSQL RLS with tenant_id

## License

MIT
