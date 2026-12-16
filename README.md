# Ås Tennisklubb – nettside

Dette repoet inneholder klubbens offentlige nettside. Nettsiden viser informasjon om klubben, nyheter, arrangementer, baner, medlemskap og kontakt.

---

## Kort forklart

- **Nettsiden** – klubbens offentlige nettside. Kildekoden ligger i dette repoet.
- **Banebooking** – et eget system for banereservasjon og arrangementer. Nettsiden henter arrangementdata derfra.
- **Pages CMS** – et redigeringsverktøy der redaktører kan skrive og oppdatere nyhetsartikler uten å jobbe i kode.
- **Cloudflare** – domenet (aastk.no) går via Cloudflare, som håndterer publisering og levering av nettsiden.

---

## Hvordan løsningene henger sammen

Nettsiden bygges fra innholdet i dette GitHub-repoet. Ulike typer innhold kommer fra ulike steder:

- **Nyheter** skrives i Pages CMS, som lagrer artiklene tilbake til GitHub-repoet.
- **Arrangementer** opprettes i Banebooking og hentes inn når nettsiden bygges.
- **Fast innhold** (sider som baner, medlemskap, om klubben osv.) redigeres direkte i GitHub-repoet.

Når noe endres – enten en nyhet publiseres via Pages CMS eller en fil oppdateres i repoet – bygger Cloudflare Pages nettsiden på nytt og publiserer den til aastk.no.

I tillegg kjøres det en automatisk nattlig oppdatering som bygger nettsiden på nytt. Det gjør at nye arrangementer fra Banebooking kommer med selv om ingenting annet er endret.

```mermaid
flowchart TD
    redaktør["Redaktør"]
    pagescms["Pages CMS"]
    utvikler["Utvikler"]
    repo["GitHub-repoet"]
    banebooking["Banebooking"]
    bygg["Nettsiden bygges"]
    cloudflare["Cloudflare Pages"]
    nettside["aastk.no"]

    redaktør -- skriver nyheter --> pagescms
    pagescms -- lagrer til --> repo
    utvikler -- redigerer innhold --> repo
    repo -- trigger --> bygg
    banebooking -- arrangementer --> bygg
    bygg --> cloudflare
    cloudflare -- publiserer --> nettside
```

---

## Innhold og redigering

### Nyheter

Nyhetsartikler redigeres via [Pages CMS](https://pagescms.org). Der kan man skrive nye artikler, laste opp bilder og velge kategorier – uten å jobbe direkte i kode. Når en artikkel lagres, havner den som en fil i GitHub-repoet, og nettsiden bygges automatisk på nytt.

Velg «Lagre som utkast» for å holde artikkelen utenfor nettstedet og RSS. Utkastet ligger fortsatt i GitHub-repoet. Fjern avkrysningen og lagre for å publisere ved neste bygg.

### Arrangementer

Arrangementer opprettes og redigeres i Banebooking – ikke på nettsiden. Når nettsiden bygges, henter den inn arrangementene og viser dem på forsiden og arrangementssiden. Nye arrangementer dukker opp ved neste bygg, som skjer automatisk hver natt eller når noe annet endres i repoet.

### Fast innhold

Sider som baner, medlemskap, om klubben og kontakt redigeres direkte i filene i dette GitHub-repoet. Dette krever tilgang til repoet og kjennskap til kodebasen.

### Slik skriver vi på nettstedet

- Start med det leseren trenger å vite. Forklar så hvordan tilbudet fungerer, gi praktiske detaljer og vis neste steg.
- Skriv vennlig, direkte og aktivt. Bruk enkle ord, korte setninger og forklar forkortelser første gang. Unngå byråkratspråk.
- Begrens avsnitt til tre–fem linjer. Bruk mellomtitler, punktlister og utheving for å gjøre viktig informasjon lett å finne.
- La lenketeksten beskrive målet. Start knappetekster med verb, som «Book bane» eller «Kontakt klubben». Gi korte, konkrete feilmeldinger som hjelper leseren videre.

---

## Tilgang og roller

Avhengig av hva du skal gjøre, trenger du ulik tilgang:

| Oppgave                               | Hva du trenger                                                            |
| :------------------------------------ | :------------------------------------------------------------------------ |
| Opprette eller redigere arrangementer | Administrasjonstilgang i Banebooking                                      |
| Publisere nyheter                     | Tilgang til Pages CMS (krever GitHub-bruker med tilgang til dette repoet) |
| Endre nettsiden ellers                | Skrivetilgang til dette GitHub-repoet                                     |

---

## Utvikling

<details>
<summary><strong>Lokalt oppsett, kontroller og datakilder</strong></summary>

Se [package.json](package.json) for Node- og npm-krav og tilgjengelige skript.

```sh
npm install     # Installer avhengigheter
npm run dev     # Start lokal utviklingsserver (localhost:4321)
npm run check   # Astro, ESLint, Prettier og designkontroll
npm run build   # Bygg nettsiden for produksjon
```

`npm run format` skriver til filer. [GitHub-arbeidsflyten](.github/workflows/deploy.yml) utløser et nytt bygg hos Cloudflare og kjører ingen av kontrollene selv.

[Designkontrollen](scripts/design-lint.js) sjekker utvalgte mønstre i `src/pages/`. Feil stopper kontrollen, advarsler gjør det ikke. Sjekk komponenter, layout og [visuelle krav](docs/design.md) manuelt.

Tailwind leser også Markdown i repoet. Et ord som `visible` i dokumentasjonen kan derfor endre generert CSS uten at noen side bruker klassen.

### Innhold og data i Astro

- **Fast innhold** ligger i [src/pages](src/pages), med felles navigasjon og bunntekst i [Layout.astro](src/layouts/Layout.astro).
- **Nyheter** ligger i [src/content/news](src/content/news), med opplastinger i [public/uploads](public/uploads). Sammenhold [feltene i Pages CMS](.pages.yml) med [Astro-skjemaet](src/content.config.ts) ved feltendringer. Forsiden, [nyhetslisten og artikkelsidene](src/pages/nyheter) og [RSS](src/pages/rss.xml.js) bruker [getPublishedNews](src/lib/getPublishedNews.ts). Bare `draft: true` utelates. Test publiseringsregelen med `node --test scripts/news.test.mjs`.
- **Arrangementer** hentes ved bygg. [fetchEvents.ts](src/lib/events/fetchEvents.ts) bruker [mapPublicEvent.ts](src/lib/events/mapPublicEvent.ts), utelater passerte arrangementer og sorterer etter startdato. Ved hentefeil får sidene en tom liste. Da utelater [forsiden](src/pages/index.astro) seksjonen, [oversikten](src/pages/arrangementer.astro) viser «Ingen kommende arrangementer» og [detaljsidene](src/pages/arrangementer) uteblir. Et vellykket bygg bekrefter derfor ikke datatilgang.

### Flergrensarbeidet

[Flergrensplanen](docs/flergrens-implementasjon.md) er historikk. Dagens meny lenker direkte til [idrettssidene](src/pages/baner), og [den gamle baneadressen](src/pages/baner.astro) videresender til tennis. Planens padelstatus er utdatert.

Planen lar varigheten av bordtennissamarbeidet stå åpen. Filtrering, idrettsikoner i menyen og egne landingssider var valgfrie forslag. Et mulig testtillegg for gren i det offentlige svaret hører til i Banebooking.

</details>
