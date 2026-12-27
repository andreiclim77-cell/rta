# Actualizare RTA Lab — extinderea preferințelor 27.12.2026

> **27.12.2026 · [BY-ka V7+ și V11](RTA_UPDATE_20261227_BYKA.md)**
> Ambele au aceeași ordine cu celelalte 11 modele: 01 K1 28/29 GA cu 6 spire, 02 Dicodes NiFe30 TCR320/7 SPACED sau Zivipf NiFe52 TCR310/6 SPACED în TC, 03 K1 28/29 GA cu 5 spire. V11 păstrează pinul 1,2 mm în simulator; V7+ rămâne fișă personală distinctă, cu toate șase asocierile, fără parametri ori scoruri inventate. Total: 13 platforme actualizate, dintre care 12 simulate.


> **27.12.2026 · [Extindere pe 11 platforme](RTA_UPDATE_20261227_EXTINDERE.md)**
> GT One, GTR, KX, KLP, Dvarw CL și FL, Muted+, Prime Minister Freehand și Rhodesian/Standard, Minister MTL și Diplomat v1.5: 01 K1 28 sau 29 GA/6; 02 TC Dicodes NiFe30 TCR320/7 SPACED sau Zivipf NiFe52 TCR310/6 SPACED; 03 K1 28 sau 29 GA/5. Cele două variante ale fiecărui rang sunt egale. Pe Muted+ se păstrează 28/6 CONTACT, pe KLP 28/5 CONTACT. Configurațiile fizice și rezultatele testelor istorice nu sunt rescrise. Aceste decizii prevalează asupra ordinii anterioare de mai jos.

## Platforme și preseturi de airflow păstrate

| Model | ID | Airflow |
|---|---|---|
| GT One | gtone | single12 |
| GTR | gtr | both |
| Kayfun X | kx | mid |
| Kayfun Lite Plus 2021 | klp | mid |
| Dvarw CL | dvarwcl | triple06 |
| Dvarw FL | dvarwfl | triple06 |
| Muted+ | muted | triple_simple |
| Prime Minister Freehand | pmfree | pin12 |
| Prime Minister Rhodesian / Standard | pmstd | pin12 |
| Minister MTL | minister | d20 |
| Diplomat v1.5 | diplomat | pin18 |

## Integrare

- RTA_PREFERRED_COILS din data/core.js este sursa comună pentru toate cele trei poziții. Toate variantele rămân distincte, inclusiv cele două aliaje TC. NiFe30 în WATT rămâne opțional, în afara rangului TC.
- Sensory DNA, tabelul general, Atomizer Atlas, Wire Lab, clasamentul contextual, Duel și V10 folosesc regula comună. Presetul Ø2,5 mm și SPACED sunt orientative; CONTACT declarat anterior pe Muted+ 28/6 și KLP 28/5 rămâne în simulator.
- Dvarw CL păstrează alternativa testată 1×1,2 mm / K1 28 GA/5 și toate patru fișele individuale; Dvarw FL păstrează SS Clapton în Wire Lab. Istoricul NiFe30/6 și testele A/B rămân disponibile separat de noua ordine.
- Nu schimbăm inventarul, valorile senzoriale ori probele. Nu deducem montajul fiecărui exemplar. Prime/SE, GAIA, BY-ka V11 și V7+ și modelele istorice păstrează propriile reguli.
- Verificările locale și GitHub trebuie să fie finalizate înainte de publicare. Verifică separat site-ul și copia Google Drive.
