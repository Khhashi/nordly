# Funksjoner og sikkerhet

**[README](../README.md)** | **[Kom i gang](DEVELOPMENT.md)** | **[Arkitektur](ARCHITECTURE.md)**

## Dette kan du gjøre

**Uten innlogging**
- Se, søke etter, filtrere og sortere varer. Trykk på × for å fjerne et valgt filter, tømme søket eller sette sorteringen tilbake.
- Åpne handlekurven fra siden og endre antall.
- Søke og filtrere hele vareutvalget i handlekurven.
- Se pris, frakt og hvor mye som mangler for å få fri frakt.
- Gå rett til betaling fra en vare eller handlekurven.
- Bruke fraktkalkulatoren og lese vanlige spørsmål.
- Få ordrebekreftelse på e-post.
- Melde deg på eller av nyhetsbrevet.

**Med innlogging**
- Logge inn med en engangskode på e-post. Du trenger ikke passord.
- Logge inn i et panel fra siden, uten å forlate varene ([se panelet](screenshots/readme/login-panel.jpg)). Uten JavaScript brukes [innloggingssiden](screenshots/readme/login.jpg).
- Se dine egne ordre, med bilder, status og totalpris.

## Sikkerhet

- Stripe godtar bare testbetalinger.
- Stripe sender en signert bekreftelse. En unik ID hindrer at samme betaling lager flere ordre.
- Innlogging skjer med en kode som lagres som hash. Koden varer i 10 minutter, og antall forsøk er begrenset.
- Kunden kan bare se ordre som hører til den bekreftede e-postadressen.
- Nettleseren får bare laste inn butikkens egne skript. Andre nettsteder kan ikke vise butikken i en ramme.
- Antall påmeldinger til nyhetsbrevet er begrenset, så skjemaet ikke kan brukes til å sende uønsket e-post.
- Kontoer, ordre og nyhetsbrevdata slettes etter 30 dager.
- CodeQL ser etter sikkerhetsfeil. CI stopper hvis den finner sårbare pakker.

Les [sikkerhetsgjennomgangen](SECURITY-REVIEW.md) for å se hva som er funnet og rettet. Se [sikkerhetspolicyen](../SECURITY.md) for hvordan du melder fra om sikkerhetsfeil.
