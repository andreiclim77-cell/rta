window.RTA_CORE={atoms:window.RTA_ATOMS||[],wires:window.RTA_WIRES||[]};window.RTA_LIQUIDS=window.RTA_LIQUIDS||[];
// Inventarul fizic este separat de cele 16 fișe tehnice istorice.
(function(){
"use strict";
function freeze(obj){
 if(obj&&typeof obj==="object"&&!Object.isFrozen(obj)){
  Object.values(obj).forEach(freeze);Object.freeze(obj);
 }
 return obj;
}
// A/B designate peers in a tier, never measured scores or physical assignments.
const taifunIds=["gtone", "gtr", "kx", "klp", "dvarwcl", "dvarwfl", "muted", "pmfree", "pmstd", "minister", "diplomat", "byka", "byka7plus"],taifunWires=["k128","k129"];
const kanthal=wraps=>taifunWires.map(wire=>({wire,wraps,title:"K1 "+wire.slice(2)+" GA · "+wraps+" spire"}));
const groups=[
 {tier:1,label:"Prima alegere",title:"K1 28 sau 29 GA · 6 spire",options:kanthal(6)},
 {tier:2,label:"A doua alegere",title:"NiFe în TC",options:[
  {wire:"nife30",wraps:7,tcr:320,title:"Dicodes NiFe30 · TCR 320 · 7 spire"},
  {wire:"nife52",wraps:6,tcr:310,title:"Zivipf NiFe52 · TCR 310 · 6 spire"}
 ]},
 {tier:3,label:"A treia alegere",title:"K1 28 sau 29 GA · 5 spire",options:kanthal(5)}
];
function taifunTier({atom,wire,wraps,regime,spacing}){
 if(!taifunIds.includes(atom))return null;
 return groups.find(g=>g.options.some(o=>o.wire===wire&&o.wraps===Number(wraps)&&
  (!o.tcr||((regime||"tc")==="tc"&&(spacing||"spaced")==="spaced"))))?.tier||null;
}
window.RTA_PREFERRED_COILS=freeze({
 date:"2026-12-27",ids:taifunIds,personalOnlyIds:[],allIds:[...taifunIds],wires:taifunWires,groups,tier:taifunTier,
 wraps:groups[0].options[0].wraps,title:groups[0].title,
 note:"K1 28 și 29 GA sunt la egalitate. Prima alegere are 6 spire, a doua este NiFe în TC, iar a treia este K1 cu 5 spire. Ø2,5 mm și tipul spirelor din fișa fiecărei platforme sunt repere de simulare. Montajele fizice rămân separate.",
 applies:(id,wire)=>taifunIds.includes(id)&&taifunWires.includes(wire),
 first:config=>taifunTier(config)===1,
 presetSpacing:(id,wire,wraps)=>(id==="muted"&&wire==="k128"&&wraps===6)||(id==="klp"&&wire==="k128"&&wraps===5)?"contact":"spaced",
 presets:{gtone:{name:"GT One",air:"single12",airLabel:"Pin 1,2 mm"},gtr:{name:"GTR",air:"both",airLabel:"Ambele canale"},kx:{name:"KX",air:"mid",airLabel:"AEROKON mediu"},klp:{name:"KLP",air:"mid",airLabel:"AEROKON mediu"},dvarwcl:{name:"Dvarw CL",air:"triple06",airLabel:"Insert 3×0,6 mm"},dvarwfl:{name:"Dvarw FL",air:"triple06",airLabel:"Insert 3×0,6 mm"},muted:{name:"Muted+",air:"triple_simple",airLabel:"Triple Air 0,8 + 2×0,8 mm"},pmfree:{name:"Prime Minister Freehand",air:"pin12",airLabel:"Pin 1,2 mm"},pmstd:{name:"Prime Minister Rhodesian / Standard",air:"pin12",airLabel:"Pin 1,2 mm"},minister:{name:"Minister MTL",air:"d20",airLabel:"Diverter 20×1 mm"},diplomat:{name:"Diplomat v1.5",air:"pin18",airLabel:"Pin 1,8 mm"},byka:{name:"BY-ka V11",air:"pin12",airLabel:"Pin 1,2 mm"},byka7plus:{name:"BY-ka V7+",air:"pin12",airLabel:"Pin 1,2 mm · orientativ"}}
});
const historicalInventory=Object.freeze({"415":1,kprime:2,gtone:4,dvarwcl:3,muted:4,gtr:5,dvarwfl:2,diplomat:3,kx:4,klp:5,asylum:2,pmfree:2,pmstd:2,byka:1,kv3:1,minister:1});
const inventory={...historicalInventory,"415":0,kv3:0,gtr:4,gtone:3,muted:2,kx:3,klp:9,kprime:6,dvarwcl:4,byka7plus:1};
const soldIds=["415","kv3"],retiredIds=["asylum"];
const classicIds=Object.keys(inventory).filter(id=>inventory[id]>0&&!retiredIds.includes(id));
const gaia={id:"taifun-gaia-boro",key:"gaia",label:"Taifun GAIA RBA",type:"Boro RBA",maker:"SmokerStore / Taifun",units:2,
 aliases:"taifun gaia boro rba bridge dicodes boro k1 kanthal a1 28 ga 29 ga gaia camera conica clopot conic",
 evidence:"Test personal cu aceeași configurație de bază. Preferința privește modelul. Montajul fiecărui exemplar rămâne separat.",
 comparison:{diameterMm:2.5,mode:null,watts:null,liquid:null,air:null,position:null,boost:null,
  sameConditionsReported:true,preferredWire:"k128",
  variants:[
   {wire:"k128",gauge:28,wraps:6,bell:"conică",spacing:"neconfirmat",label:"TOP personal",styleEvidence:"Separare mai bună și TH de corp mai pronunțat. Intensitate totală ușor mai mică."},
   {wire:"k129",gauge:29,wraps:6,bell:null,spacing:"neconfirmat",label:"Alternativă testată",styleEvidence:"Intensitate mai mare. Ies mai mult în față dulceața și nota secundară."}
  ]}};
const v7={id:"byka7plus",key:"byka7plus",label:"BY-ka V7+",type:"RTA",units:inventory.byka7plus,
 aliases:"byka by ka v7+ v7 plus bykav7plus vape systems",
 evidence:"Exemplar în colecție. Configurația, lichidul și evaluarea proprie nu au fost comunicate. BY-ka V11 are fișa lui separată.",comparison:null};
const personal=[gaia,v7],ownedBoro=[gaia];
const scoredIds=[...classicIds,...ownedBoro.map(x=>x.key)];
const sum=ids=>ids.reduce((total,id)=>total+inventory[id],0);
const activeBoroUnits=ownedBoro.reduce((n,x)=>n+x.units,0);
const counts={activeRtaPlatforms:classicIds.length,activeRtaUnits:sum(classicIds),scoredRtaUnits:sum(classicIds),scoredUnits:sum(classicIds)+activeBoroUnits,scoredPlatforms:scoredIds.length,
 activeBoroPlatforms:ownedBoro.length,activeBoroUnits,activePlatforms:classicIds.length+ownedBoro.length,activeUnits:sum(classicIds)+activeBoroUnits};
window.RTA_OWNERSHIP=freeze({asOf:"2026-12-22",historicalInventory,inventory,personal,ownedBoro,counts,
 classicIds,scoredIds,soldIds,retiredIds,mods:{dicodesBoro:2},
 dvarw:{atoms:["dvarwcl","dvarwfl"],firstAir:"triple06",alternativeAir:"single12",preferred:{wire:"k128",wraps:6},confirmed:"2026-12-22"},
 prime:{seMinimum:4,addedSE:2},mutedAllocation:null});
})();
