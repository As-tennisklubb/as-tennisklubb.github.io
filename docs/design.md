# Design og komponenter

Ås Tennisklubb bruker et Aksel-inspirert system i Astro og Tailwind. Sidene skal være enkle å kjenne igjen og bruke. La lesbarhet og tilgjengelighet styre når plassen er knapp.

## Bygg videre på komponentene

1. Se i [src/components](../src/components) først. Bruk komponenten som dekker behovet.
2. Bruk deretter semantiske hjelpeklasser fra [global.css](../src/styles/global.css), som `text-heading`, `text-body` og `text-muted`.
3. Gjenbruk et etablert sidemønster. Skriv bare den minimale Tailwind-koden som fortsatt mangler.

### Side og innhold

[Layout](../src/layouts/Layout.astro) eier den ytre `Page`, navigasjon, hovedområde og bunntekst. Se [bordtennissiden](../src/pages/baner/bordtennis.astro) for bruk av `heroLayout` med `PageHeader` (`compact` eller `hero`), seksjoner og knapper. Nyheter og arrangementer deler `DetailPageLayout` i [layout](../src/components/layout).

[ui](../src/components/ui) styrer egen stil og innhold, fra `Heading`, `BodyLong` og `Prose` til `Button`, `Link`, `Callout`, `InfoCard` og `DataTable`. Bruk `List` med `ListItem` og `Process` med `ProcessEvent`. [content](../src/components/content) setter sammen innhold som `NewsCard`, `EventCard`, `LinkCard` og `LazyMap`.

### Plassering og avstand

Bruk [primitivene](../src/components/primitives) til layout. Nye primitiver krever en tungtveiende grunn.

- `PageBlock` sentrerer innhold og styrer bredde og sidemarger. Bruk for eksempel `width="lg" gutters` for detaljsider.
- `VStack` gir vertikal rytme. `HStack` samler for eksempel knapper på en rad. Til kolonner og kort bruker vi `HGrid` med `columns`. I det responsive objektet gjelder `sm` fra minste bredde.
- `Box` gir en flate med innvendig luft, bakgrunn og kant. Bruk semantiske elementer som `section` for å beskrive strukturen.

La forelderen styre avstand mellom elementer med `gap`. Ikke bruk ekstra omslag, marger eller padding på barna for å skape avstand mellom dem. Ikke gjeninnfør `Container`, `PageSection`, `CardGrid` eller `CTASection`.

Bruk `class` kun til små justeringer av plassering, bredde og avstand i forelderen. Bevar komponentens farger, innvendig luft, hjørner, typografi og skygger. Utvid komponenten med en egenskap eller variant hvis samme behov går igjen. Rett felles layoutproblemer i primitivene.

## Visuell utforming og manuell kontroll

- Start på mobil ved 375 px. Vurder deretter 480, 768, 1024, 1280 og 1440 px. Bruk et tenkt tolvkolonners rutenett på store skjermer. Følg avstandsskalaen på 4, 8, 16, 24, 32, 48, 64 og 96 px. Sjekk hvilke trinn [klassekartene](../src/lib/ui/classMaps.ts) støtter. Oppgi hele klassenavn der, slik at Tailwind finner dem.
- Legg hovedbudskapet høyt og til venstre, synlig før rulling. Følg opp med detaljer og en tydelig handling. Bruk luft, kontrast, nærhet og lik utforming til å gruppere det som hører sammen. Tenk F-mønster på tekstsider og Z-mønster på landingssider. Se [skriverådene](../README.md#slik-skriver-vi-på-nettstedet).
- Hold navigasjonen synlig og forutsigbar. Sikt mot fem hovedvalg, maks sju. Bruk én H1 for sidetittel, H2 for seksjoner og H3 for underseksjoner. Brødtekst skal ha 45–75 tegn per linje og linjehøyde 1,4–1,6.
- Følg WCAG 2.2. Bruk semantisk HTML, test med tastatur og sjekk synlig fokus. Gi bilder alternativ tekst og bruk `alt=""` for rene dekorbilder. Prosjektet krever minst 44 × 44 px trefflate og minst 4,5:1 tekstkontrast.
- Gi alle farger en lys og mørk variant via CSS-variabler og `prefers-color-scheme` i `global.css`. Sjekk begge. [SportBadge](../src/components/ui/SportBadge.astro) bruker grønn for tennis, blå for bordtennis og oransje for padel. Kontroller både kort og detaljsider ved endret grenmerking. Nyheter bruker kategorier, arrangementer bruker `grenSlug` med tennis som reserve ved manglende verdi.
- Målet er lastetid under to sekunder. Begrens JavaScript, unngå blokkerende skript og bruk optimaliserte WebP- eller AVIF-bilder. Utsett lasting av bilder utenfor første skjermbilde. Bevar prioriteringen av toppbildet i `PageHeader`.
