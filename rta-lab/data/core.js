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
const scoredIds=classicIds.filter(id=>!personal.some(x=>x.key===id));
const sum=ids=>ids.reduce((total,id)=>total+inventory[id],0);
const activeBoroUnits=ownedBoro.reduce((n,x)=>n+x.units,0);
const counts={activeRtaPlatforms:classicIds.length,activeRtaUnits:sum(classicIds),scoredRtaUnits:sum(scoredIds),
 activeBoroPlatforms:ownedBoro.length,activeBoroUnits,activePlatforms:classicIds.length+ownedBoro.length,activeUnits:sum(classicIds)+activeBoroUnits};
window.RTA_OWNERSHIP=freeze({asOf:"2026-12-22",historicalInventory,inventory,personal,ownedBoro,counts,
 classicIds,scoredIds,soldIds,retiredIds,mods:{dicodesBoro:2},
 dvarw:{atoms:["dvarwcl","dvarwfl"],firstAir:"triple06",alternativeAir:"single12",preferred:{wire:"k128",wraps:6},confirmed:"2026-12-22"},
 prime:{seMinimum:4,addedSE:2},mutedAllocation:null});
})();
