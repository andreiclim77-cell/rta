/* RTA Lab · 11.11.2026 · K1 technical geometry reference.
 * This is an independent engineering hypothesis, NOT an installed coil,
 * controlled A/B, personal taste ranking or override of the sensory engine.
 * Position 01 contains BOTH K1 round-wire gauges (28 and 29 GA), each with
 * its own wraps. Display after 01 only surviving historical non-K1 variants
 * (NiFe or SS Clapton), in order. Preserve all original history separately.
 */
(function () {
"use strict";
const preferredCoils=window.RTA_PREFERRED_COILS;
const diameterMm=2.5;
const rows=[
 {id:"kprime",name:"Kayfun Prime / Prime SE",gauge:28,wraps:6,alternateWraps:6,air:"1.2",why:"Cameră concentrată, flux sub coil: două variante K1 de șase spire, cu masă termică diferită; verifică AFC-ul efectiv."},
 {id:"klp",name:"Kayfun Lite Plus 2021",gauge:29,wraps:5,alternateWraps:5,air:"mid",why:"Clopot compact și AEROKON: 28/5 poate da mai multă masă, 29/5 răspuns mai prompt. A/B-ul personal 28/5 vs 29/6 rămâne separat."},
 {id:"kx",name:"Kayfun X",gauge:29,wraps:6,alternateWraps:5,air:"mid",why:"Clopot concentrat și AEROKON reglabil: compară 28/5, mai scurt și plin, cu 29/6, mai lung și fin."},
 ...["gtone","gtr"].map(id=>({id,name:"Taifun "+preferredCoils.presets[id].name,gauge:28,wraps:preferredCoils.wraps,alternateWraps:preferredCoils.wraps,
   air:preferredCoils.presets[id].air,personalFirst:true,why:preferredCoils.presets[id].airLabel+" în simulator. Alegerea personală privește cele două fire K1 cu 6 spire."})),
 {id:"gaia",name:"Taifun GAIA · Boro",gauge:28,wraps:6,alternateWraps:6,air:"pin12",why:"TOP personal 28/6 conică; 29/6 alternativă testată, camera neprecizată. Air orientativ."},
 {id:"byka7plus",name:"BY-ka V7+",gauge:28,wraps:6,alternateWraps:6,air:"pin12",why:"Preferințe declarate; montaj neconfirmat."},
 {id:"dvarwcl",name:"Dvarw MTL CL",gauge:28,wraps:6,alternateWraps:5,air:"triple06",why:"Insert multipunct 3×0,6 mm: 28/6 extinde suprafața activă, 29/5 reduce inerția. Nu extrapola la single 1×1,2 mm."},
 {id:"dvarwfl",name:"Dvarw MTL FL",gauge:28,wraps:6,alternateWraps:5,air:"triple06",why:"Perechea 28/6 + 29/5 este numai pentru 3×0,6 mm; cu pinul unic 1,2 mm nu extrapolăm automat."},
 {id:"muted",name:"Arcana Muted+",gauge:29,wraps:6,alternateWraps:6,air:"triple_simple",why:"Cameră compactă, jos 0,8 + laterale 2×0,8 mm: 28/6 cu masă mai mare, 29/6 cu inerție mai mică; varianta pentru complexe cere reconfirmare."},
 {id:"diplomat",name:"Diplomat v1.5",gauge:29,wraps:6,alternateWraps:5,air:"pin18",why:"Diverter 24×0,9 mm: compară masa 28/5 cu acoperirea 29/6; niciuna nu este test A/B personal."},
 {id:"pmfree",name:"Prime Minister Freehand",gauge:29,wraps:6,alternateWraps:5,air:"pin12",why:"Diverter distribuit: 28/5 pentru masă/corp, 29/6 pentru lungime activă. Ipoteze, nu experiențe confirmate."},
 {id:"pmstd",name:"Prime Minister Rhodesian / Standard",gauge:29,wraps:6,alternateWraps:5,air:"pin12",why:"Diverter multipunct: 28/5 pune accentul pe masă, 29/6 pe acoperire și inerție moderată."},
 {id:"byka",name:"By-Ka V11",gauge:28,wraps:5,alternateWraps:5,air:"pin12",why:"Jet unic 1,2 mm și traseu MTL strâns: 28/5 și 29/5 au aceeași numărătoare, nu aceeași masă sau rezistență."},
 {id:"minister",name:"Minister MTL",gauge:29,wraps:6,alternateWraps:5,air:"d20",why:"Diverter 20×1 mm: 28/5 limitează lungimea activă în camera mică, 29/6 extinde acoperirea; cu 12 orificii cere revalidare."}
].map(row=>preferredCoils.ids.includes(row.id)?{...row,gauge:28,wraps:6,alternateWraps:6,personalFirst:true,why:preferredCoils.presets[row.id].airLabel+" în simulator. Cele două variante K1 de 6 spire au aceeași prioritate personală."}:row);
// CONTACT/SPACED is explicit for each NEW 01A/01B coil, independently of historical records.
const coilStyleById=Object.freeze({"gaia":["unspecified","unspecified"],"kprime":["spaced","spaced"],"klp":["contact","spaced"],"kx":["spaced","spaced"],"gtone":["spaced","spaced"],"gtr":["spaced","spaced"],"dvarwcl":["spaced","spaced"],"dvarwfl":["spaced","spaced"],"muted":["contact","spaced"],"diplomat":["spaced","spaced"],"pmfree":["spaced","spaced"],"pmstd":["spaced","spaced"],"byka":["spaced","spaced"],"minister":["spaced","spaced"]});
const dvarwEvidence=["K1 28 GA cu 6 spire este preferința personală. SPACED este propunerea tehnică, cu tipul real al spirelor neconfirmat.","SPACED propus tehnic pentru 29/6"];
const coilStyleEvidenceById=Object.freeze({gaia:["Tipul spirelor neconfirmat; preferat personal cu conică.","Tipul spirelor și camera neconfirmate."],dvarwcl:dvarwEvidence,dvarwfl:dvarwEvidence,"kprime":["SPACED este propunere tehnică pentru 28/6","SPACED propus; CONTACT rămâne alternativă personală acceptată"],"klp":["SPACED propus pentru KLP 28/6; CONTACT 28/5 în A/B istoric","SPACED testat contextual pe KLP 29/6; CONTACT rămâne alternativă"],"kx":["SPACED propus tehnic pentru 28/6","SPACED propus; CONTACT rămâne alternativă personală acceptată"],gtone:["SPACED propus pentru 28/6.","SPACED propus pentru 29/6. Proba CONTACT față de 28/5 este istorică."],gtr:["SPACED propus pentru 28/6.","SPACED declarat anterior pentru 29/6."],"muted":["CONTACT declarat pentru K1 28/6; prima alegere actuală","SPACED propus tehnic pentru 29/6, fără montaj confirmat"]});
const byId=Object.freeze(Object.fromEntries(rows.map(row=>{
 if(row.unmodeled)return [row.id,Object.freeze(row)];
 if(![28,29].includes(row.gauge)||![5,6].includes(row.wraps)||![5,6].includes(row.alternateWraps))throw Error('K1 geometry pair incomplete: '+row.id);
 const chosenStyles=preferredCoils.ids.includes(row.id)?["k128","k129"].map(w=>preferredCoils.presetSpacing(row.id,w,6)):coilStyleById[row.id];
 if(!chosenStyles||chosenStyles.length!==2||!chosenStyles.every(s=>s==="contact"||s==="spaced"||s==="unspecified"))throw Error("No CONTACT/SPACED for "+row.id);
 const variants=Object.freeze([28,29].map((gauge,i)=>Object.freeze({gauge,wraps:gauge===row.gauge?row.wraps:row.alternateWraps,
  spacing:chosenStyles[i],...(row.id==="gaia"?{label:i?"Alternativă testată":"TOP personal",bell:i?null:"conică"}:{}),styleEvidence:coilStyleEvidenceById[row.id]?.[i]||"SPACED — propunere tehnică; nu montaj personal confirmat"
 })));
 return [row.id,Object.freeze({...row,diameterMm,variants,status:row.id==="gaia"?"TOP 28/6 conică · alternativă 29/6":row.personalFirst?"Prima alegere · 28 și 29 GA / 6 spire":"două ipoteze tehnice · neverificate prin A/B izolat"})];
})));
window.RTA_K1_GEOMETRY=Object.freeze({date:preferredCoils.date,diameterMm,rows:Object.freeze(rows.map(row=>byId[row.id])),byId});
})();
