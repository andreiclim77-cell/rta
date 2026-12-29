# RTA Lab — punct de intrare pentru orice conversație nouă

> **29.12.2026 — [GAIA și BY-ka V7+ integrate în motor](RTA_UPDATE_20261229_MODELS.md).** 15 profiluri senzoriale active (18 tehnice inclusiv istoricul), 45 exemplare fizice. GAIA conică/28 GA/6/Ø2,5 rămâne TOP personal; V7+ are cele șase asocieri din cele trei trepte. Ambele primesc scoruri tehnice **estimate**, nu validare A/B inventată. Această actualizare prevalează asupra limitelor de modelare din 22 și 27 decembrie.


> **Interfață 27.12.2026:** galerie de fotografii reale și denumiri pentru cele 15 modele active. Configurațiile și explicațiile apar doar după selectarea atomizorului; comparațiile numai la comandă. Datele și motorul rămân intacte. Vezi [decizia](RTA_UPDATE_20261227_BYKA.md).

> **27.12.2026 · [BY-ka V7+ și V11](RTA_UPDATE_20261227_BYKA.md)**
> Ambele au aceeași ordine cu celelalte 11 modele: 01 K1 28/29 GA cu 6 spire, 02 Dicodes NiFe30 TCR320/7 SPACED sau Zivipf NiFe52 TCR310/6 SPACED în TC, 03 K1 28/29 GA cu 5 spire. V11 păstrează pinul 1,2 mm în simulator; V7+ rămâne fișă personală distinctă, cu toate șase asocierile, fără parametri ori scoruri inventate. Total: 13 platforme actualizate, dintre care 12 simulate.


> **27.12.2026 · [Extindere pe 11 platforme](RTA_UPDATE_20261227_EXTINDERE.md)**
> GT One, GTR, KX, KLP, Dvarw CL și FL, Muted+, Prime Minister Freehand și Rhodesian/Standard, Minister MTL și Diplomat v1.5: 01 K1 28 sau 29 GA/6; 02 TC Dicodes NiFe30 TCR320/7 SPACED sau Zivipf NiFe52 TCR310/6 SPACED; 03 K1 28 sau 29 GA/5. Cele două variante ale fiecărui rang sunt egale. Pe Muted+ se păstrează 28/6 CONTACT, pe KLP 28/5 CONTACT. Configurațiile fizice și rezultatele testelor istorice nu sunt rescrise. Aceste decizii prevalează asupra ordinii anterioare de mai jos.


> **27.12.2026 · [Preferințe actuale GT One și GTR](RTA_UPDATE_20261227.md)**
> 01 · K1 28 sau 29 GA cu 6 spire. 02 · Dicodes NiFe30 TCR 320 cu 7 spire sau Zivipf NiFe52 TCR 310 cu 6 spire în TC. 03 · K1 28 sau 29 GA cu 5 spire. Variantele fiecărei poziții sunt la egalitate. Această ordine are prioritate pentru cele două modele, inclusiv în tabelul de pe prima pagină. Păstrează observațiile istorice și inventarul din 22 decembrie.

> **22.12.2026 · Inventar și probe curente**
> Începe cu [actualizarea din decembrie](RTA_UPDATE_20261222.md) și [inventarul](RTA_INVENTAR_20261222.json). Sursa aplicației este RTA_OWNERSHIP din data/core.js. În total sunt **15 platforme și 45 de atomizoare active**. Cele 43 RTA includ 4 Dvarw CL, 2 Dvarw FL, un BY-ka V7+ separat de V11 și 6 Prime (minimum 4 SE). Pe Dvarw CL și FL este confirmată preferința K1 28 GA cu 6 spire. Primele trei fișe CL se păstrează, iar CL 4 pornește fără montaj înregistrat. Sunt 2 GAIA și, separat, 2 moduri Dicodes Boro. GAIA **K1 28 GA / 6 spire / Ø2,5 mm cu cameră conică** este TOP personal. 29 GA / 6 rămâne alternativa testată, cu camera nespecificată. Tipul spirelor este neconfirmat. Numai cele 13 profiluri senzoriale documentate intră în topuri. Datele mai vechi de mai jos păstrează istoricul. Inventarul și observațiile din decembrie au prioritate.

> **PRIORITATE NOUĂ 27.11.2026 — NiFe în TC:** consultă întâi `rta-lab/RTA_TC_SPACED_STANDARD_20261127.md`. Dicodes NiFe30 TCR320 = **7 spire SPACED**, Zivipf NiFe52 TCR310 = **6 spire SPACED**, pe toate atomizoarele compatibile, inclusiv Muted+. Rezolvare practică CONFIRMATĂ de utilizator: GTR + DNA60 a început să funcționeze bine după trecerea CONTACT → SPACED. NiFe30/6 SPACED de pe Muted+ este reper ISTORIC, nu configurația globală curentă; nu inventa teste pe alte RTA. Această regulă prevalează asupra intrărilor anterioare.


> **21.11.2026 — ACTUALIZARE PRIORITARĂ A COLECȚIEI:** înainte de inventar/configurații personale, citiți `rta-lab/RTA_UPDATE_20261121.md` și `rta-lab/RTA_INVENTAR_20261121.json`. În prezent sunt 40 exemplare active (39 RTA + GAIA Boro); KLP 9, Prime 4, GTR 4, GT One 3, KX 3, Muted+ 2. Nu se știe care două dintre cele patru Muted+ au fost vândute. Probele istorice și algoritmul de build din 11–13.11 rămân neschimbate. Această notă NU dovedește publicare Pages.


**Comanda lui Andrei:** „Du-te în Lab și actualizează-te”.

## Unde se află sursa de adevăr

- Repository canonic: `https://github.com/andreiclim77-cell/rta`, ramura **`main`**, directorul `rta-lab/`.
- **Arhiva portabilă persistentă ÎN LAB:** `rta-lab/continuity/RTA_CONTINUITATE_CURENTA.zip` (același nume și aceeași cale la fiecare actualizare; nu crea copii paralele).
- Această pagină: `rta-lab/CONTINUITY_START_HERE.md`.
- Aplicația publică: `https://ghid-rta.ro/rta-lab/atlas/`. **Nu presupune că ultima versiune GitHub este deja publicată**: verifică separat ce afișează efectiv site-ul și starea GitHub Pages.

## Flux de reluare, obligatoriu

1. Citește **ultima versiune de pe `main`** a acestui document, apoi `RTA_CURRENT_HANDOFF.md`, `RTA_CONTINUITY_MASTER.md`, `RTA_ATLAS_DESIGN_BLUEPRINT.md`, `RTA_OPERATING_PROTOCOL.md` și fișa recentă `RTA_K1_FOUR_BUILDS_20261111.md`.
2. Deschide ZIP-ul din `rta-lab/continuity/`, verifică `MANIFEST_SHA256.json` și SHA-256 pentru fiecare fișier. ZIP-ul are `snapshot_commit`: commitul surselor din care s-a generat, care poate fi părintele commitului ce adaugă ZIP-ul; asta evită o referință circulară la propriul fișier.
3. Verifică diferențele apărute după acel `snapshot_commit` pe `main`. În caz de diferență, **documentele și codul mai noi din `main` au prioritate** față de ZIP; nu suprascrie accidental decizii recente.
4. Verifică independent pagina live, testele, release-ul și starea publicării. **Commit pe `main` nu înseamnă automat că publicul vede noua versiune.**
5. La „salvează”, actualizează codul/documentele, reconstruiește și testează release-ul, apoi **regenerează și înlocuiește fișierul ZIP exact în calea de mai sus** într-un commit nou, verifică manifestul și posibilitatea recuperării de pe GitHub. Biblioteca ChatGPT este o copie suplimentară, niciodată singurul loc pentru arhivă. Nu declara salvare reușită dacă un pas e blocat.

## Completare 13.11.2026 — tipul spirelor în 01A și 01B

Codul din `data/k1-geometry-20261111.js` și secțiunea „Actualizare 13.11.2026” din `RTA_K1_FOUR_BUILDS_20261111.md` au prioritate pentru **CONTACT/SPACED explicit pentru ambele K1** de pe prima poziție. Tipul indicat ca propunere inginerească nu dovedește montaj; preferințele contact/spaced istorice Prime/KX se păstrează. Verifică separat dacă Pages a publicat codul nou.

## Ultima regulă de build (11.11.2026)

În comparația HOME + Atomizer Atlas, **poziția 01 conține ambele variante Kanthal A1 K1 28 GA și 29 GA, fiecare Ø2,5 mm**, cu spirele și airflow-ul specifice platformei. Din fostele poziții **02–04** se elimină din afișaj **toate variantele cu fir K1 (`k128`, `k129`, `k1clap`)**. Rămân exclusiv buildurile istorice **NiFe30 / NiFe52 / SS Clapton**, fără modificarea conținutului și în aceeași ordine, renumerotate 02, 03, fără poziții goale. Este **numai un filtru de prezentare**; Wire Lab, `buildLeads()` și istoricul personal rămân intacte. GAIA Boro are numai 01 cu două ipoteze, fără scor validat.

**Status publicare la redactare:** sursele acestei reguli există deja pe `main` în commitul `a506d50`; observația directă a site-ului după acel commit a arătat încă versiunea anterioară. Re-verifică starea de deploy, nu presupune rezolvarea sa.
