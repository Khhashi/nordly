# Kjør Nordly på din maskin

**[README](../README.md)** | **[Testguide](TESTING.md)** | **[Utrulling](DEPLOYMENT.md)**

Du trenger .NET 10 SDK og Docker.

## Start butikken

Start databasen og lagre tilkoblingen:

```bash
docker compose up -d
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=nordly;Username=postgres;Password=postgres" --project Nordly.Web
```

Lag databasetabellene:

```bash
dotnet tool install --global dotnet-ef --version 10.0.16
ConnectionStrings__DefaultConnection="Host=localhost;Port=5432;Database=nordly;Username=postgres;Password=postgres" dotnet ef database update --project Nordly.Infrastructure --startup-project Nordly.Web
```

Start appen:

```bash
dotnet run --project Nordly.Web
```

## Betaling og e-post

Appen starter også uten disse verdiene, men da virker ikke betaling, innlogging eller nyhetsbrev. Lagre dem i User Secrets eller miljøvariabler. Ikke legg dem i GitHub-repoet.

| Verdi | Bruk |
|---|---|
| `Stripe:SecretKey` | Betaling. Bruk bare en testnøkkel som starter med `sk_test_`. |
| `Stripe:WebhookSecret` | Sjekker at betalingsbekreftelsen kommer fra Stripe. |
| `Email:BrevoApiKey` og `Email:FromAddress` | Sender innloggingskoder, nyhetsbrev og ordrebekreftelser. |

I produksjon må begge Stripe-verdiene være satt.

## Kjør testene

```bash
dotnet test
```

Tester som trenger database eller nettleser, kjøres bare når du har satt opp en egen testdatabase. Se [testguiden](TESTING.md). GitHub Actions kjører testene på hver pull request.
