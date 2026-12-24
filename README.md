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

The API uses SQL Server and JWT settings from `JobTrackerApi/appsettings.json` and environment-specific configuration. Set a private JWT signing key through `Jwt__Key` when deploying; do not use a development key in production.
