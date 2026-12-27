# RTA Lab · 27 decembrie 2026

> **27.12.2026 · [Extindere pe 11 platforme](RTA_UPDATE_20261227_EXTINDERE.md)**
> GT One, GTR, KX, KLP, Dvarw CL și FL, Muted+, Prime Minister Freehand și Rhodesian/Standard, Minister MTL și Diplomat v1.5: 01 K1 28 sau 29 GA/6; 02 TC Dicodes NiFe30 TCR320/7 SPACED sau Zivipf NiFe52 TCR310/6 SPACED; 03 K1 28 sau 29 GA/5. Cele două variante ale fiecărui rang sunt egale. Pe Muted+ se păstrează 28/6 CONTACT, pe KLP 28/5 CONTACT. Configurațiile fizice și rezultatele testelor istorice nu sunt rescrise. Aceste decizii prevalează asupra ordinii anterioare de mai jos.


## Taifun GT One și Taifun GTR

Preferințele declarate sunt aceleași pe ambele modele. Fiecare poziție cuprinde două variante la egalitate.

| Ordine | Varianta A | Varianta B | Regim |
| --- | --- | --- | --- |
| 01 | Kanthal A1, 28 GA, 6 spire | Kanthal A1, 29 GA, 6 spire | WATT |
| 02 | Dicodes RESISTHERM NiFe30, TCR 320, 7 spire | Zivipf NiFe52, TCR 310, 6 spire | TC |
| 03 | Kanthal A1, 28 GA, 5 spire | Kanthal A1, 29 GA, 5 spire | WATT |

Ordinea înlocuiește prioritățile anterioare pe aceste două modele, inclusiv filtrul din noiembrie care elimina K1 după poziția 01. Într-un selector cu un singur fir, prima afișare este K1 28 GA cu 6 spire. K1 29 GA cu 6 spire are exact aceeași prioritate. Un obiectiv poate modifica ordinea de afișare în interiorul perechii. Scorurile tehnice rămân cele calculate.

## Ce se păstrează

- Ø2,5 mm și SPACED sunt valorile de pornire ale simulatorului, cu pin de 1,2 mm pe GT One și ambele canale pe GTR. La K1, preferința din 27 decembrie vizează firul și numărul de spire. Montajul fizic și puterea fiecărui exemplar se consemnează separat.
- NiFe30 și NiFe52 folosesc în TC preseturile SPACED din 27 noiembrie. Istoricul NiFe30 cu 6 spire rămâne accesibil separat. Modul WATT opțional pentru NiFe30 este distinct de preferința TC. Observațiile GTR se păstrează pe aliajul și configurația corectă.
- Pe GT One rămân în istoric aprecierea pentru 29/5 SPACED din 3 noiembrie și comparația 29/6 CONTACT cu 28/5. Preferințele noi nu constituie măsurători sau un test A/B suplimentar.
- Inventarul și restul preferințelor rămân conform [actualizării din 22 decembrie](RTA_UPDATE_20261222.md). Nicio fișă de exemplar fizic din browser nu se rescrie.

## Reluarea proiectului

Regula comună este în `data/core.js`, obiectul `RTA_TAIFUN_K1`. În `data/sensory-core.js`, `rankBuilds` ordonează configurațiile după poziția personală și apoi după scorul contextual. `preferencePicks` păstrează cele trei poziții ale fiecărui atomizor. `visiblePicks` oferă toate cele șase variante pentru cele două Taifun. În V10, profilurile vechi de airflow rămân repere istorice, iar `BUILD_RULES` aplică prioritatea actuală la rulare.

Verifică tabelul de intrare, toate cele șase transferuri din Atomizer Atlas la Wire Lab, comparațiile din Liquid Match și Duel și preferințele V10. Verifică și schimbarea între K1, NiFe30, NiFe52 și înapoi la K1. O selecție manuală de 5 spire trebuie păstrată. Fiecare aliaj încarcă propriul preset la schimbarea materialului.

După orice modificare, reconstruiește cache-ul și ediția Atlas din `atlas-preview`. Rulează testele RTA și verifică separat rezultatele GitHub Actions, publicarea și pagina live. Arhiva canonică se verifică prin `MANIFEST_SHA256.json` și `snapshot_commit` conform [procedurii de reluare](CONTINUITY_START_HERE.md).
