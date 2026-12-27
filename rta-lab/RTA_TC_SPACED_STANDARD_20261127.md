# LAB RTA — REGULA ACTUALĂ NI-FE ÎN TC (27.11.2026)

> **27.12.2026 · [BY-ka V7+ și V11](RTA_UPDATE_20261227_BYKA.md)**
> Ambele au aceeași ordine cu celelalte 11 modele: 01 K1 28/29 GA cu 6 spire, 02 Dicodes NiFe30 TCR320/7 SPACED sau Zivipf NiFe52 TCR310/6 SPACED în TC, 03 K1 28/29 GA cu 5 spire. V11 păstrează pinul 1,2 mm în simulator; V7+ rămâne fișă personală distinctă, cu toate șase asocierile, fără parametri ori scoruri inventate. Total: 13 platforme actualizate, dintre care 12 simulate.


> **27.12.2026 · [Extindere pe 11 platforme](RTA_UPDATE_20261227_EXTINDERE.md)**
> GT One, GTR, KX, KLP, Dvarw CL și FL, Muted+, Prime Minister Freehand și Rhodesian/Standard, Minister MTL și Diplomat v1.5: 01 K1 28 sau 29 GA/6; 02 TC Dicodes NiFe30 TCR320/7 SPACED sau Zivipf NiFe52 TCR310/6 SPACED; 03 K1 28 sau 29 GA/5. Cele două variante ale fiecărui rang sunt egale. Pe Muted+ se păstrează 28/6 CONTACT, pe KLP 28/5 CONTACT. Configurațiile fizice și rezultatele testelor istorice nu sunt rescrise. Aceste decizii prevalează asupra ordinii anterioare de mai jos.


> **27.12.2026 · [Preferințe actuale GT One și GTR](RTA_UPDATE_20261227.md)**
> 01 · K1 28 sau 29 GA cu 6 spire. 02 · Dicodes NiFe30 TCR 320 cu 7 spire sau Zivipf NiFe52 TCR 310 cu 6 spire în TC. 03 · K1 28 sau 29 GA cu 5 spire. Variantele fiecărei poziții sunt la egalitate. Această ordine are prioritate pentru cele două modele, inclusiv în tabelul de pe prima pagină. Păstrează observațiile istorice și inventarul din 22 decembrie.

**Decizia directă a utilizatorului (prioritate maximă):** Pentru **toate atomizoarele compatibile** în care este aleasă sârma **Dicodes RESISTHERM NiFe30, TCR 320**, presetul actual este **7 spire SPACED (distanțate)**. Pentru **Zivipf NiFe52, TCR 310**, presetul este **6 spire SPACED**. Ø interior 2,5 mm rămâne doar presetul LAB atunci când nu există diametru real comunicat pentru un anumit exemplar.

**Dovadă directă pentru motivul schimbării:** pe Taifun GTR cu NiFe30/7, Ø2,5 mm, Evolv DNA60, utilizatorul a verificat că trecerea de la CONTACT la SPACED **a rezolvat comportamentul TC care îl nemulțumea**. Înainte, la 240°C și putere-limită 15 W, modul stabiliza ≈6,1 W și vaporul părea rece; la 260°C ≈8,2 W. După coil SPACED utilizatorul spune „Acum merge ok”. Nu interpreta cei 6 W drept dovadă universală de defect; nu inventa wattaj nou ori emisii de substanțe. Rezistența măsurată la rece pe GTR era aproximativ 0,38–0,385 Ω. Curba NiFethal 30 din EScribe era consistentă cu TCR 320. **Nu îngheța temperatura/wattajul** pentru alte atomizoare sau pentru Zivipf NiFe52 pe baza testului GTR.

**Ierarhie în aplicație și LAB:**
1. NiFe30 Dicodes TCR 320 — **7 SPACED**, implicit pentru toate platformele unde materialul este compatibil și poate fi instalat fizic. Nu pretindem instalare A/B pe fiecare model.
2. NiFe52 Zivipf TCR 310 — **6 SPACED**, implicit pentru toate platformele unde materialul este compatibil. Nu presupunem același comportament termic cu NiFe30.
3. **NiFe30/6 SPACED este ISTORIC**, rămâne selectabil în laborator pentru reproducerea testelor vechi; nu mai este presetul nou (inclusiv **Muted+**). Pe Muted+ testul efectiv cu NiFe30/6 SPACED pe Arcana DNA60C rămâne consemnat ca istoric, nu se șterge.
4. Nu impune SPACED sârmelor K1/Clapton prin această regulă; acestea au fișe independente. Nu declara că toate rezistențele CONTACT funcționează greșit în orice TC; concluzia directă e din configurația GTR testată.
5. Când se schimbă sârma sau numărul de spire în Wire Lab / Atomizer Atlas / V10 / Duel, presetul se resetează la configurația curentă NiFe. Se poate păstra alegerea manuală contact pentru test comparativ explicit, dar NU ca preferință recomandată NiFe TC.
6. Regimul **NiFe30 în WATT** rămâne disponibil separat, fără presupunerea că rezultatul TC se aplică identic.

**Protecția istoricului:** păstrează toate testele din octombrie–noiembrie, setările NiFe30/6 pe KLP sau Muted+, NiFe52/6, experimentele K1 contact/spaced, cataloagele Atlas 700 și V10 620, fișele Dvarw CL saved/draft. Modificarea este a **presetei actuale**, nu o ștergere a experiențelor vechi ori o măsurare universală a efectului termic.

**Reluare:** verifică acest fișier după `CONTINUITY_START_HERE.md`; prevalează față de pasajele istorice din `RTA_COIL_STYLE_CURRENT_20261108.md`, `RTA_PERSONAL_BUILDS_20261103.md`, `RTA_CURRENT_HANDOFF.md` și `RTA_CONTINUITY_MASTER.md` care recomandau NiFe30/6 pentru Muted+ sau tip neconfirmat pentru NiFe pe alte platforme.
