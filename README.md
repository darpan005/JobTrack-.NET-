# JobTrack

JobTrack is a job application tracker with a React frontend and an ASP.NET Core API. Users can create an account, sign in, add applications, change application status, search and filter their pipeline, and delete records. Each application is scoped to its signed-in owner.

## Requirements

- .NET 10 SDK
- Node.js and npm
- SQL Server Express at `localhost\SQLEXPRESS`, or update the API connection string for your SQL Server instance

## Run locally

1. Create the database by applying the existing EF Core migration:

   ```powershell
   dotnet ef database update --project JobTrackerApi
   ```

2. Start the API from the repository root:

   ```powershell
   dotnet run --project JobTrackerApi --launch-profile http
   ```

   The API listens on `http://localhost:5293`.

3. In another terminal, start the frontend:

   ```powershell
   cd job-tracker-client
   Copy-Item .env.example .env.local
   npm install
   npm run dev
   ```

   Open the Vite URL printed in the terminal (normally `http://localhost:5173`). Set `VITE_API_URL` in `.env.local` if the API uses a different address.

## Checks

```powershell
dotnet build JobTrackerApi/JobTrackerApi.csproj
cd job-tracker-client
npm run build
npm run lint
```

Local development uses SQL Server Express from `JobTrackerApi/appsettings.json`; Render can use PostgreSQL through `ConnectionStrings__Postgres`. Set a private JWT signing key through `Jwt__Key` when deploying; do not use a development key in production.

## Deploy

The Vercel frontend and Render API should use this repository (`darpan005/JobTrack-.NET-`) as separate services.

### Render API

Create a Docker Web Service from the repository. Use the repository root and `Dockerfile`, then configure:

- `ASPNETCORE_ENVIRONMENT=Production`
- `ASPNETCORE_HTTP_PORTS=10000`
- `ConnectionStrings__Postgres` linked to the existing PostgreSQL database
- `Jwt__Key` as a generated secret
- `Jwt__Issuer=JobTrackerApi`
- `Jwt__Audience=JobTrackerClient`
- `Cors__AllowedOrigins__0` as the deployed Vercel site origin

The API creates its own `jobtrack_users` and `jobtrack_applications` tables, keeping older tracker tables untouched. The API also accepts a PostgreSQL URL in `DATABASE_URL` when `ConnectionStrings__Postgres` is empty. Keep credentials in the hosting environment. Use the existing database to retain saved accounts and jobs.

Use `/live` for process liveness and `/health` for database readiness. The first health or API request initializes the tables. If setup fails, the API returns HTTP 503 and retries on the next request after five seconds.

### Vercel frontend

Import the repository as a new project, set Root Directory to `job-tracker-client`, and add `VITE_API_URL` with the Render API URL ending in `/api`. Vercel detects the Vite build settings from the client package.
