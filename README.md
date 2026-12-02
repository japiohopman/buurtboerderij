# Buurtboerderij – Keukenassistent

Een mobile-first keukenapp voor de Buurtboerderij. De app is ontworpen voor telefoons, tablets en computers.

## Eerste basis

- React + TypeScript + Vite.
- PWA-manifest en service-worker via `vite-plugin-pwa`.
- Mobiele hoofdnavigatie: Vandaag, Keukenbord, MEP, Recepten en Voorraad.
- Eerste voorbeelden van de keuken, koelwerkbank, MEP, recepten en opslaglocaties.
- De welkomstillustratie staat in `public/images/welkom.webp`.
- Een gedeelde viercijferige toegangscode wordt server-side gecontroleerd.

## Vereisten

- Node.js 22.12 of hoger.
- npm.

## Lokaal starten

Maak eerst een lokale omgevingsconfiguratie:

```powershell
Copy-Item .env.example .env
```

Pas `APP_ACCESS_PIN`, `APP_SESSION_SECRET` en `SUPABASE_SECRET_KEY` aan in `.env`. Haal de secret key uit Supabase → Project Settings → API Keys. Gebruik alleen de `sb_secret_...`-sleutel en commit `.env` nooit. Genereer een willekeurige sessiesleutel met:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

Installeer daarna de dependencies en start de app:

```powershell
npm install
npm run dev
```

De ontwikkelserver serveert zowel de API voor de pincode als Vite. Voor een productiebuild:

```powershell
npm run build
npm start
```

## Toegangscode

- De standaard lokale voorbeeldcode in `.env.example` is `1122`.
- De code wordt alleen door de Node-server gelezen en staat niet in de browserbundle.
- De server maakt een HttpOnly, SameSite-cookie voor de sessie en begrenst mislukte pogingen.
- De code is gedeeld en is alleen een eenvoudige toegangsdrempel; geen individuele gebruikerslogin of sterke beveiliging voor vertrouwelijke gegevens.
- Stel de code en sessiesleutel ook in als server-side environment variables bij de hostingprovider. Commit nooit het echte `.env`-bestand.

## Omgevingsvariabelen en database

- `APP_ACCESS_PIN` en `APP_SESSION_SECRET` zijn servergeheimen.
- `SUPABASE_URL` en `SUPABASE_SECRET_KEY` zijn uitsluitend voor de Node-server. De URL is voor het Buurtboerderij-project ingevuld; vul zelf de `sb_secret_...`-sleutel in.
- Er komen geen Supabase-sleutels of directe databaseverbindingen in de browser.
- De server controleert de PIN-sessie en voert daarna toegestane databasebewerkingen uit.
- Het aparte Supabase-project voor Buurtboerderij is actief in `eu-west-1` (Ierland).
- De databasefundering is vastgelegd in vier Supabase-migraties.
- De Node-API haalt ruimtes, apparaten en opslaglocaties op uit Supabase via een PIN-beveiligde serverroute.
- Het keukenbord is gedeeld: taken en bijna-op-meldingen worden opgeslagen in Supabase en andere telefoons halen wijzigingen iedere 10 seconden op.
- Gebruik nooit een database van een ander project voor deze keukenapp.

## Bewaarafspraken en voedselveiligheid

Zie [docs/food-safety-records-and-retention.md](docs/food-safety-records-and-retention.md) en [docs/kitchen-database-model.md](docs/kitchen-database-model.md).

- MEP-lijstjes: maximaal 7 dagen.
- Keukenbord: per bullet wissen of het hele bord wissen na bevestiging.
- HACCP: 24 maanden als voorlopige standaard, met langere bewaartermijnen waar nodig. Geen automatische verwijdering totdat de termijn per registratietype is vastgesteld.
- HACCP-correcties worden als extra gebeurtenis vastgelegd; bestaande registraties worden niet stil overschreven.
- De gedeelde pincode identificeert geen medewerker. HACCP-controles moeten daarom ook naam of initialen vastleggen.

## Belangrijk: proefopzet

Voorbeeldtaken en voorraadgegevens zijn geen live keukenregistratie. De opslaginventaris is gekoppeld aan Supabase. MEP, recepten, voorraadpartijen en HACCP-invoerschermen gebruiken nog geen live opslag. MEP-expiratie is wel op databaseniveau ingepland. Gebruik de proefgegevens niet voor actuele voorraad-, allergenen- of voedselveiligheidsbeslissingen.

## Structuur

- `src/components/`: gedeelde interfacecomponenten.
- `src/data/`: tijdelijke voorbeeldgegevens.
- `server/`: server-side API voor de toegangscode en productiehosting.
- `docs/`: functionele en bewaartermijnafspraken.
- `public/images/`: welkomst- en receptafbeeldingen.
- `public/icons/`: PWA-iconen.
- `supabase/migrations/`: toegepaste databasewijzigingen in versiebeheer.
- `src/lib/supabase/database.types.ts`: automatisch gegenereerde TypeScript-types voor het actuele schema.
- `tests/`: toekomstige geautomatiseerde tests.
