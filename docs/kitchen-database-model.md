# Buurtboerderij – database- en gegevensmodel v1

Dit document beschrijft het gegevensmodel van de keukenassistent en maakt onderscheid tussen de onderdelen die al in Supabase zijn aangemaakt en de onderdelen die nog op de planning staan. Het aparte Buurtboerderij-Supabase-project is actief. De eerste databasefundering bevat 21 tabellen in het `public`-schema, met RLS ingeschakeld en toegang uitsluitend via de server. De toegepaste migraties staan in `supabase/migrations/`.

## Ontwerpprincipes

1. **Eén bron van waarheid.** Een product, bereiding, apparaat of opslagplek wordt één keer beheerd en op meerdere schermen hergebruikt.
2. **Mobile-first bediening.** Schermen voeren eenvoudige bewerkingen uit via de Node-API; databasebeheer blijft buiten de browser.
3. **Geen accounts voor medewerkers in fase 1.** De gedeelde pincode opent de keukenapp. Een pincode is geen persoonsidentiteit.
4. **Geen directe Supabase-toegang vanuit de browser.** Supabase URL en secret key blijven server-side.
5. **HACCP-registraties zijn auditgegevens.** Ze worden niet stil overschreven; correcties worden aanvullend vastgelegd.
6. **Foto's blijven in de repository.** Receptfoto's en instructiebeelden worden voor deze fase in `public/assets/` of `public/images/` opgeslagen. Er is geen Storage-bucket nodig.
7. **Onbekende keukenfeiten blijven onbekend.** Voorraadhoeveelheden, temperatuurgrenzen, bewaartermijnen, allergenen en werkwijzen worden pas ingevuld na controle met de keuken.

## Domeinindeling

| Domein | Beoogde tabellen | Doel |
| --- | --- | --- |
| Ruimtes en apparatuur | `kitchen_areas`, `kitchen_equipment`, `storage_locations` | Keukenruimtes, koelingen, werkbank, magazijn en toekomstige klikbare plattegrond |
| Producten en voorraad | `products`, `product_batches`, `stock_movements` | Productcatalogus, partijen/etiketten en voorraadverplaatsingen |
| Allergenen | `allergens`, `product_allergens`, `recipe_allergens` | Expliciete, controleerbare allergeneninformatie |
| Recepten | `recipes`, `recipe_ingredients`, `recipe_steps` | Gerechten, basisbereidingen, deeg en stapsgewijze werkwijzen |
| Menu en ideeën | `weekly_menu_items`, `soup_suggestions` | Weekplanning en ideeën voor soep van de week |
| Keukenbord | `kitchen_board_items` | Losse taken en signalen zoals 'bijna op' |
| MEP | `mep_templates`, `mep_runs`, `mep_tasks` | Herbruikbare voorbereidingstaken en dag-/weeklijsten |
| Voedselveiligheid | `haccp_records`, `haccp_corrections` | Temperatuur-, schoonmaak-, ontvangst-, koel- en overige controles |
| Bewaarbeleid | `data_retention_policies` | Instellingen per gegevenssoort; verwijderen wordt expliciet geregeld |

## Ruimtes, apparatuur en plattegrond

- `kitchen_areas` bevat ruimtes zoals keuken, bediening, bar en bakkerij. Een ruimte kan een bovenliggende ruimte hebben.
- `kitchen_equipment` bevat fysieke apparaten: koelkast, vriezer, koelwerkbank, oven enzovoort. Elk apparaat krijgt een vaste code zoals K1, V1 of KWB1.
- `storage_locations` beschrijft de inhoudelijke plekken binnen een ruimte of apparaat, bijvoorbeeld 'zuivel bovenin' of 'groentenlade'.
- Apparatuur kan later een `floorplan_asset_path`, `svg_element_id` en genormaliseerde positie/grootte krijgen. Het SVG-bestand blijft een statisch bestand in `public/assets/floorplans/`; de database bewaart alleen de koppeling en klikbare identificatie. Daardoor hoeft de plattegrond niet als databaseblob of Storage-upload te worden beheerd.

## Producten, partijen en voorraad

- `products` is de centrale catalogus met productnaam, categorie, standaard eenheid en actieve status.
- `product_batches` registreert concrete partijen: leverancier/lot waar bekend, ontvangst, openen, bereiden, invriezen/ontdooien, hoeveelheid, locatie en relevante datumlabels.
- `stock_movements` kan later registreren wanneer een hoeveelheid tussen locaties wordt verplaatst of verbruikt.
- Voor de eerste voorraadschermen kan een eenvoudige status (op voorraad, bijna op, op) worden getoond. We vullen geen fictieve hoeveelheden of minimumvoorraden in.

## Recepten en basisbereidingen

Een recept krijgt een type: `dish`, `preparation` of `bakery`.

- `recipes`: titel, categorie, beschrijving, opbrengst/porties, voorbereidingstijd, actieve status en relatief publiek afbeeldingspad.
- `recipe_ingredients`: koppelt een recept aan een product óf aan een ander recept. De tweede mogelijkheid is bedoeld voor hergebruik van basisbereidingen zoals tomatensalsa, pesto en mosterdmayonaise in een verkoopgerecht.
- `recipe_steps`: genummerde instructies, met optionele stapfoto, benodigd gereedschap en aandachtspunten.
- De foto van het broodje oude kaas wordt gekoppeld aan het recept via een pad onder `public/images/recipes/lunch/`.
- Harde-wenerdeeg krijgt een eigen bakkerijrecept, zodat mengverhouding, rusttijd, verwerking, bakstappen en vervolgplanning later kunnen worden vastgelegd.

## Allergenen

De 14 wettelijk aangewezen allergenen worden als vaste referentielijst opgenomen. Product- en receptrelaties moeten een bron/verificatiestatus, controledatum en naam/initialen van de controleur kunnen opslaan.

De applicatie mag allergenen niet stilzwijgend afleiden en als definitief presenteren. Receptwijzigingen, leverancierswissels en kruisbesmettingsrisico's vragen om hercontrole door een verantwoordelijke medewerker. De uiteindelijke allergenenweergave wordt pas als gecontroleerd getoond wanneer die controle is vastgelegd.

## Keukenbord en MEP

- `kitchen_board_items` bevat afzonderlijke items van soort `task` of `low_stock`. Een bijna-op-melding kan optioneel naar een product verwijzen.
- Een losse regel verwijderen is een afzonderlijke actie. 'Wis het hele bord' is een batchactie met expliciete bevestiging in de interface.
- `mep_templates` bevat herbruikbare taken; `mep_runs` is een concrete lijst voor een dag of dienst; `mep_tasks` bevat de af te vinken uitvoerstappen.
- Iedere MEP-run heeft een `expires_at` die maximaal zeven dagen na aanmaak ligt. De databasejob `buurtboerderij-expire-mep` controleert elke 15 minuten en verwijdert verlopen runs; bijbehorende taken verdwijnen via cascade.
- Afvinken van een MEP-taak mag niet automatisch een HACCP-registratie worden. Een voedselveiligheidscontrole vereist eigen gegevens en een eigen bevestiging.

## HACCP en audittrail

`haccp_records` is een append-only registratielog voor onder meer:

- Koelkast-, vriezer- en koelwerkbanktemperaturen.
- Ontvangstcontroles en product-/partijcontroles.
- Afkoelen, bewaren en andere relevante procescontroles.
- Schoonmaak en desinfectie.
- Afwijkingen en corrigerende acties.

Een registratie bevat minimaal type, tijdstip, naam/initialen van de uitvoerder, resultaat en relevante meetwaarden of details. Voor apparatuurmetingen wordt een apparaat gekoppeld. Kritische grenzen en controlefrequenties worden niet in code verzonnen; ze worden vastgesteld met de toepasselijke hygiënecode en verantwoordelijke keukenmedewerker.

Een correctie wordt toegevoegd in `haccp_corrections` met verwijzing naar de oorspronkelijke registratie, reden, correctietijd en naam/initialen. De oorspronkelijke invoer blijft zichtbaar. De gewone app heeft geen verwijder- of overschrijfknop voor HACCP-registraties.

## Bewaarbeleid

- MEP-runs en de bijbehorende taken: maximaal 7 dagen.
- Keukenbord: handmatig wissen per item of in één bevestigde actie; geen HACCP-archief.
- HACCP: voorlopig minimaal 24 maanden als ontwerpinstelling. De exacte termijn wordt per registratietype vastgesteld op basis van toepasselijke hygiënecode, producthoudbaarheid, traceerbaarheid en officiële controlebehoefte.
- Automatische verwijdering van HACCP-gegevens blijft uitgeschakeld totdat de bewaartermijnen formeel zijn vastgesteld. Een langere termijn moet per registratietype mogelijk blijven.

## Toegangsmodel zonder individuele accounts

De eerste versie gebruikt een Node-server met de gedeelde PIN-sessie.

1. De browser stuurt verzoeken uitsluitend naar de eigen Node-API.
2. De Node-server controleert de ondertekende HttpOnly-sessiecookie voor iedere data-endpoint.
3. De Node-server gebruikt `SUPABASE_URL` en `SUPABASE_SECRET_KEY` server-side.
4. De browser ontvangt nooit een Supabase-secret of databasecredential.
5. RLS wordt op alle tabellen in het blootgestelde `public`-schema ingeschakeld. Directe privileges voor `anon` en `authenticated` worden ingetrokken; de backend gebruikt alleen server-side rechten.
6. Alle muterende API-endpoints krijgen validatie en expliciete toegestane bewerkingen.

Omdat de PIN gedeeld is, kan hij niet aantonen welke medewerker iets heeft uitgevoerd. Bij HACCP-registraties is daarom een afzonderlijk veld met naam of initialen verplicht. Dit is een geregistreerde verklaring, geen geverifieerde accountidentiteit.

## Implementatievolgorde

1. Het aparte Buurtboerderij-project in de werkorganisatie aanmaken; dit is uitgevoerd.
2. De eerste drie migraties voor keukenbasis, weekmenu/soepideeën en MEP-opruiming toepassen en in Git vastleggen; dit is uitgevoerd.
3. RLS en SQL-privileges controleren: anon/authenticated hebben geen schema- of tabeltoegang; de backend gebruikt de serverrol.
4. De Node-API verbinden met Supabase via uitsluitend server-side `SUPABASE_URL` en `SUPABASE_SECRET_KEY`.
5. De resterende datastromen bouwen: keukenbord, MEP, opslaglocaties, recepten, productpartijen en gecontroleerde allergenen.
6. HACCP-invoerschermen en bewaarschema's pas activeren nadat procedures en termijnen met de keuken zijn gevalideerd.

## Belangrijke Supabase-platformnotitie

Supabase heeft in 2026 de standaard voor nieuwe tabellen in `public` gewijzigd: nieuwe tabellen worden niet meer automatisch aan de Data API blootgesteld. We vertrouwen niet alleen op die standaard. Elke tabel krijgt expliciete RLS en privileges, en de applicatie gebruikt de server als enige toegangspoort.
