# Endringslogg

Viktige endringer i Nordly samles her. Formatet bygger på [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), og versjonene følger [semantisk versjonering](https://semver.org/lang/no/).

## [Unreleased]

### Lagt til
- Lite × inne i søkefeltene og nedtrekkslistene i butikken og handlekurven. Det tømmer søket eller setter valget tilbake til start
- «Logg inn» åpner et panel fra siden, som handlekurven. Du logger inn uten å forlate siden, og blir værende der etterpå
- Lite kryss på valgt kategori, Nyheter og Tilbud. Trykk på det for å se alle varer igjen, uten å miste søket

### Endret
- Demostripen øverst er byttet med et lite «Demo»-merke ved logoen, og handlekurven minner om testkortet og ber deg ikke oppgi ekte personopplysninger.
- Innloggingspanelet har fått varebilder, en oversikt over hva du får med konto og «Fortsett å handle» nederst, i samme stil som handlekurven
- Innloggingen står midt i det grønne feltet, både på PC og mobil

### Sikkerhet
- Høyst 5 påmeldinger til nyhetsbrevet per IP-adresse på 15 minutter
- Øktcookien og CSRF-cookien får `Secure` når siden brukes med HTTPS
- Gitleaks leter etter nøkler i git-historikken. Se [sikkerhetsgjennomgangen](docs/SECURITY-REVIEW.md)

## [1.2.0] - 2026-12-10

### Endret
- Nordly kjører på .NET 10, som får sikkerhetsoppdateringer til november 2028
- EF Core, ASP.NET Core-pakkene og Npgsql er løftet til versjon 10

## [1.1.0] - 2026-12-10

### Lagt til
- Fraktkalkulator på siden om levering
- Felles meny på sidene om levering, spørsmål, kundeservice, personvern og vilkår
- Knapp for å kopiere e-postadressen til kundeservice
- «Logg ut» på siden med egne ordre
- «Send ny kode» og «Bruk en annen e-post» ved innlogging

### Endret
- Alle sidene har samme stil, med lysegrønt felt og bilde
- Innlogging viser ett steg om gangen, og siste siffer i koden logger inn
- Egne ordre vises med bilder av varene
- Personvern viser hva som lagres og hvor lenge i en oversikt
- Testene bruker NUnit 5

## [1.0.0] - 2026-12-10

Første versjon med eget versjonsnummer.

### Lagt til
- Nytt design i hvitt og lysegrønt på alle sidene
- Bildefelt for hver kategori på forsiden
- Handlekurv som åpnes fra siden, uten å forlate varene
- Kurvlinje med total, frakt og hvor mye som gjenstår til gratis levering
- «Kjøp nå» på produktsiden
- Nyheter og Tilbud som filtre, også på mobil
- Animasjoner som respekterer innstillingen for mindre bevegelse

### Endret
- Skriften ligger i prosjektet i stedet for å hentes fra Google
- README og dokumentasjonen beskriver det nye designet

### Rettet
- Beløp over tusen vises med norsk tusenskille
- Rabattmerkene regnes ut fra prisene
- Kunden får beskjed når betalingen ikke kan starte
- Raske trykk i handlekurven overskriver ikke hverandre
- Antall i handlekurven kan ikke bli negativt

### Sikkerhet
- Content-Security-Policy og andre sikkerhetshoder er slått på
- CodeQL, Dependabot og kontroll av sårbare pakker

### Drift
- GitHub Actions kjører alle testene og bygger Docker-imaget på hver pull request

[Unreleased]: https://github.com/Khhashi/Nordly/compare/v1.2.0...HEAD
[1.2.0]: https://github.com/Khhashi/Nordly/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/Khhashi/Nordly/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/Khhashi/Nordly/releases/tag/v1.0.0
