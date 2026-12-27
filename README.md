<img src="docs/screenshots/readme/logo.svg" width="72" alt="Nordly-logo med en flettet veske på lys grønn bakgrunn" />

# Nordly

[![Release](https://img.shields.io/github/v/release/Khhashi/Nordly)](https://github.com/Khhashi/Nordly/releases)
[![CI](https://github.com/Khhashi/Nordly/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Khhashi/Nordly/actions/workflows/ci.yml)
[![CodeQL](https://github.com/Khhashi/Nordly/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/Khhashi/Nordly/actions/workflows/codeql.yml)

En nettbutikkdemo der du finner varer, fyller handlekurven og betaler med Stripe i testmodus. Laget med .NET 10, Razor Pages og PostgreSQL.

**[Live demo ↗](https://ordermanager-8ym2.onrender.com)** | **[Funksjoner](docs/FEATURES.md)** | **[Kom i gang](docs/DEVELOPMENT.md)** | **[Arkitektur](docs/ARCHITECTURE.md)**

Dette er bare en demo. Ingen varer selges eller sendes. Ikke bruk ekte person- eller kortopplysninger.

<table>
  <tr><th width="50%">Nett</th><th width="50%">Mobil</th></tr>
  <tr>
    <td align="center"><a href="https://github.com/Khhashi/Nordly/raw/refs/heads/main/docs/screenshots/readme/nett-omvisning.mp4"><img src="docs/screenshots/readme/nett-omvisning-preview.gif" alt="Nordly vist på en stor skjerm" width="100%" /></a></td>
    <td align="center"><a href="https://github.com/Khhashi/Nordly/raw/refs/heads/main/docs/screenshots/readme/mobil-omvisning.mp4"><img src="docs/screenshots/readme/mobil-omvisning.gif" alt="Nordly vist på mobil" width="240" /></a></td>
  </tr>
</table>

Klikk på en forhåndsvisning for å se hele videoen. Demoen kan bruke litt tid på å starte.

## Hvorfor jeg laget Nordly

Jeg ville forstå hva som skjer bak kulissene i en ekte nettbutikk, særlig ved betaling, der én feil kan gi to ordre for samme kjøp. Samtidig ville jeg bli god på .NET og en lagdelt arkitektur slik mange norske virksomheter bruker. Derfor bygde jeg en hel butikk selv, fra handlekurv og innlogging uten passord til signerte Stripe-webhooks.

## Høydepunkter

- Én betaling gir alltid bare én ordre, også om Stripe sender bekreftelsen flere ganger.
- Innlogging med engangskode på e-post, uten passord.
- Handlekurv i sidepanel, fraktkalkulator, ordrehistorikk og ordrebekreftelse på e-post.
- Koden er delt i domene, infrastruktur og web, med tester i NUnit og Playwright.
- [Sikkerhetsgjennomgang](docs/SECURITY-REVIEW.md): fant og rettet to svakheter, i nyhetsbrevet og i cookiene.

**Teknologi:** C#, .NET 10, Razor Pages · PostgreSQL, EF Core · Stripe · NUnit, Playwright · Docker, Render

## Dokumentasjon

- [Funksjoner og sikkerhet](docs/FEATURES.md)
- [Kjør Nordly på din maskin](docs/DEVELOPMENT.md)
- [Arkitektur](docs/ARCHITECTURE.md) · [Testguide](docs/TESTING.md) · [Utrulling](docs/DEPLOYMENT.md)
- [Bidra](CONTRIBUTING.md) · [Sikkerhetspolicy](SECURITY.md) · [Sikkerhetsgjennomgang](docs/SECURITY-REVIEW.md) · [Endringslogg](CHANGELOG.md) · [Bildekilder](docs/IMAGE-SOURCES.md)

[MIT-lisens](LICENSE) ([engelsk original](LICENSE.en.md))
