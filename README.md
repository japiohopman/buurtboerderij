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

Pas `APP_ACCESS_PIN` en `APP_SESSION_SECRET` aan in `.env`. Genereer een willekeurige sessiesleutel met:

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
- `VITE_SUPABASE_URL` en `VITE_SUPABASE_PUBLISHABLE_KEY` zijn bedoeld voor de latere browserverbinding; publishable keys zijn niet geheim en moeten met RLS worden afgeschermd.
- Een eventuele `SUPABASE_SECRET_KEY` blijft uitsluitend server-side en mag nooit een `VITE_`-prefix krijgen.
- Er is nog geen Supabase-database aangesloten.

## Bewaarafspraken en voedselveiligheid

Zie [docs/food-safety-records-and-retention.md](docs/food-safety-records-and-retention.md).

- MEP-lijstjes: maximaal 7 dagen.
- Keukenbord: per bullet wissen of het hele bord wissen na bevestiging.
- HACCP: 24 maanden als voorlopige standaard, met langere bewaartermijnen waar nodig. Geen automatische verwijdering totdat de termijn per registratietype is vastgesteld.
- HACCP-correcties worden als extra gebeurtenis vastgelegd; bestaande registraties worden niet stil overschreven.
- De gedeelde pincode identificeert geen medewerker. HACCP-controles moeten daarom ook naam of initialen vastleggen.

## Belangrijk: proefopzet

Voorbeeldtaken en voorraadgegevens zijn geen live keukenregistratie. Er is nog geen gedeelde database, realtime opslag, echte MEP-expiratie of HACCP-registratie aangesloten. Gebruik de proefgegevens niet voor actuele voorraad-, allergenen- of voedselveiligheidsbeslissingen.

## Structuur

- `src/components/`: gedeelde interfacecomponenten.
- `src/data/`: tijdelijke voorbeeldgegevens.
- `server/`: server-side API voor de toegangscode en productiehosting.
- `docs/`: functionele en bewaartermijnafspraken.
- `public/images/`: welkomst- en receptafbeeldingen.
- `public/icons/`: PWA-iconen.
- `supabase/migrations/`: toekomstige databasewijzigingen.
- `tests/`: toekomstige geautomatiseerde tests.
