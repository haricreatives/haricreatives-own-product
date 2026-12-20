# HariCreatives

Turborepo for the HARI CREATIVES portfolio. Each demo site is its own pair of processes: a Next.js app and a Node API microservice. They share PostgreSQL database `haricreatives`, and each site owns a Postgres schema.

```
apps/studio-web     HARI CREATIVES portfolio on port 3000
apps/api            Platform API on port 4000
apps/aurevia-web    Aurevia Estates site on port 3001
apps/aurevia-api    Aurevia media service on port 4010
packages/db         Prisma client. Site tables live in their own schema.
```

The next site is another pair, `apps/<site>-web` and `apps/<site>-api`, with its own ports and schema. It does not go inside Aurevia.

Aurevia images are AES-256-GCM ciphertext in schema `aurevia`. The site loads them only from `aurevia-api`. Uploads use Multer and require the `x-upload-token` header.

## Run

```bash
npm install
npm run db:push
npm run dev
```

`npm run dev` generates the Prisma client, then starts every app together: the HARI CREATIVES portfolio, Aurevia web, the platform API, and the Aurevia media API.

Seed Aurevia images after the database is up:

```bash
npm run media:seed -w @haricreatives/aurevia-api
```

Open http://localhost:3000 for the studio site. The Aurevia real-estate concept is at http://localhost:3001. Health checks:

- http://localhost:4000/health
- http://localhost:4010/health

Connection settings live in `.env`. Copy `.env.example` if you need to recreate it. The database is `haricreatives` on local PostgreSQL 18 (`localhost:5432`).
