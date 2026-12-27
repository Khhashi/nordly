# Sikkerhetsgjennomgang

**[README](../README.md)** | **[Sikkerhetspolicy](../SECURITY.md)** | **[Arkitektur](ARCHITECTURE.md)**

Gjennomgått 27. desember 2026 ved å lese koden, kjøre tester og søke i git-historikken. Den kjørende nettsiden er ikke angrepet, og dette er ikke en uavhengig sikkerhetstest.

## Funnet og rettet

| Funn | Hva kunne skje | Løsning |
|---|---|---|
| Påmelding til nyhetsbrevet hadde ingen grense | Skjemaet kunne brukes til å sende e-post til fremmede og bruke opp e-postkvoten | Høyst 5 påmeldinger per IP-adresse på 15 minutter |
| Øktcookien og CSRF-cookien manglet `Secure` | Nettleseren kunne sende dem uten kryptering | Cookiene får `Secure` når siden brukes med HTTPS |

Grensen testes i `NewsletterSubscriptionTests.cs`.

## Hva som er sjekket

| Tema | Resultat |
|---|---|
| Tilgang | Kunden ser bare ordre for sin egen bekreftede e-post. Ingen side tar imot en ordre-ID |
| SQL-injeksjon | EF Core sender verdier som parametere, også i den ene spørringen som er skrevet for hånd |
| Skript i tekstfelt (XSS) | Razor viser teksten som tekst. CSP tillater bare Nordlys egne skript |
| Betaling | Serveren regner ut prisen. Webhooken krever gyldig signatur |
| Innlogging | Koden lagres som hash, varer i 10 minutter og kan prøves fem ganger |
| Nøkler i git | Ingen ekte nøkler funnet, bare eksempelverdier. Gitleaks sjekker nå hele historikken i CI |
| KI | Appen bruker ikke KI |

## Gjenstår

- Nyhetsbrevet krever ikke at mottakeren bekrefter adressen. Skjemaet sier også fra hvis en adresse alt er påmeldt.
- Oppstart av betaling har ingen egen grense per IP-adresse.

## Kilder

- [OWASP API Security Top 10](https://owasp.org/API-Security/)
- [PortSwigger Web Security Academy](https://portswigger.net/web-security): gratis øvelser for de fleste angrepene i tabellen
- [OWASP Juice Shop](https://owasp.org/www-project-juice-shop/): en øvingsbutikk det er lov å angripe
- [Gitleaks](https://github.com/gitleaks/gitleaks): leter etter nøkler i git-historikken
- Videoer: «Vibe Coding Has a Security Problem» (Chris Raroque), «Broken Access Control» (Rana Khalil), «SQL Injection» (Computerphile), «XSS Explained» (PwnFunction), «Securing Systems» (Harvard CS50)

Test bare dine egne prosjekter.
