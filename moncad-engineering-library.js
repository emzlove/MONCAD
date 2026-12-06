/* MONCAD Engineering Reference Library — controlled preliminary design workflow.
 * Templates are reference aids. No foundation, reinforcement, septic or MEP design is certified.
 * Calculations run only from user-entered/approved project inputs and expose assumptions.
 */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const library = [
    {id:"isolated-footing",group:"Foundation",name:"Isolated pad footing",inputs:["soil","column-load"],outputs:["Preliminary plan area screening only"],guard:"Requires geotechnical report, column actions, eccentricity, punching shear, bending, sliding/overturning checks and engineer approval."},
    {id:"strip-footing",group:"Foundation",name:"Strip footing",inputs:["soil","wall-load"],outputs:["Preliminary width screening only"],guard:"Requires geotechnical report, wall line load, settlement and structural checks."},
    {id:"combined-footing",group:"Foundation",name:"Combined footing",inputs:["soil","column-load"],outputs:["Reference template only"],guard:"Requires column locations/actions, property limits and full structural design."},
    {id:"raft-foundation",group:"Foundation",name:"Raft / mat foundation",inputs:["soil","building-load"],outputs:["Reference template only"],guard:"Requires geotechnical settlement analysis and full raft structural design."},
    {id:"pile-foundation",group:"Foundation",name:"Pile foundation and pile cap",inputs:["soil","building-load"],outputs:["Reference template only"],guard:"Requires site-specific pile investigation, capacity, settlement and pile-cap design."},
    {id:"septic-tank",group:"Sanitary",name:"Septic tank",inputs:["occupants","flow","retention"],outputs:["Preliminary liquid detention volume"],guard:"This is liquid detention volume only; it excludes sludge/scum storage, freeboard, compartment geometry and local authority requirements."},
    {id:"staircase",group:"Architectural",name:"Staircase",inputs:["rise","riser","tread"],outputs:["Riser count and approximate going"],guard:"Verify local code limits, headroom, landings, accessibility and structural design."},
    {id:"water-tank",group:"Plumbing",name:"Water storage tank",inputs:["occupants","daily-water"],outputs:["User-input-based storage demand"],guard:"Storage duration, demand rates, fire reserve and authority requirements must be specified by the designer."},
    {id:"electrical-layout",group:"Electrical",name:"Electrical layout",inputs:["electrical"],outputs:["Coordinated symbol/route schedule when supplied"],guard:"Requires approved load schedule, circuit design, protection, earthing and local electrical code review."},
    {id:"plumbing-layout",group:"Plumbing",name:"Water supply and drainage",inputs:["plumbing"],outputs:["Coordinated fixture/route schedule when supplied"],guard:"Requires fixture schedule, pipe sizing, gradients, venting and authority review."}
  ];
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  function calculate(input) {
    const out = {component:input.component, status:"reference-only", results:[], warnings:[]};
    const n = v => Number(v);
    if (input.component === "isolated-footing") {
      const load=n(input.columnLoadKN), q=n(input.soilKPa);
      if (!(load>0 && q>0)) throw new Error("Enter a positive column service load (kN) and allowable soil bearing pressure (kPa).");
      const area=load/q, side=Math.sqrt(area);
      out.results.push({label:"Preliminary required bearing area",value:area.toFixed(3)+" m²",formula:"A = service load / allowable bearing pressure"});
      out.results.push({label:"Equivalent square plan dimension",value:side.toFixed(3)+" m × "+side.toFixed(3)+" m",formula:"B = √A"});
      out.warnings.push("Screening estimate only. Not a footing design or construction size. Does not check footing self-weight, eccentricity, settlement, punching shear, bending, one-way shear, reinforcement, column/pedestal, groundwater or code factors.");
    } else if (input.component === "septic-tank") {
      const people=n(input.occupants), flow=n(input.flowPerPerson), hours=n(input.retentionHours);
      if (!(people>0 && flow>0 && hours>0)) throw new Error("Enter occupants, approved wastewater flow per person per day (L/person/day), and specified detention time (hours).");
      const volume=people*flow*hours/24/1000;
      out.results.push({label:"Preliminary liquid detention volume",value:volume.toFixed(3)+" m³",formula:"V = occupants × flow × detention hours ÷ 24 ÷ 1,000"});
      out.warnings.push("Liquid detention volume only. Add sludge/scum storage, freeboard and compartment requirements using the applicable authority standard; do not use this result as the tank's final internal dimensions.");
    } else if (input.component === "staircase") {
      const rise=n(input.totalRiseMM), riser=n(input.riserMM), tread=n(input.treadMM);
      if (!(rise>0 && riser>0 && tread>0)) throw new Error("Enter positive total rise, riser height and tread depth in millimetres.");
      const count=Math.ceil(rise/riser), actual=rise/count, going=(count-1)*tread;
      out.results.push({label:"Riser count",value:String(count),formula:"Ceiling(total rise / target riser)"});
      out.results.push({label:"Actual equal riser height",value:actual.toFixed(1)+" mm",formula:"Total rise / riser count"});
      out.results.push({label:"Approximate straight-flight going",value:going.toFixed(0)+" mm",formula:"(riser count − 1) × tread depth"});
      out.warnings.push("Check local stair geometry, landings, headroom, handrails, accessibility and structural design before approval.");
    } else if (input.component === "water-tank") {
      const people=n(input.occupants), daily=n(input.dailyWaterPerPerson), days=n(input.storageDays);
      if (!(people>0 && daily>0 && days>0)) throw new Error("Enter occupants, specified daily water demand (L/person/day), and storage days.");
      const volume=people*daily*days/1000;
      out.results.push({label:"User-input-based storage demand",value:volume.toFixed(3)+" m³",formula:"V = occupants × daily demand × storage days ÷ 1,000"});
      out.warnings.push("Confirm demand basis, usable volume, fire reserve, dead storage, water authority and tank structural requirements.");
    } else {
      out.warnings.push("No automatic sizing formula is enabled for this component. Supply approved design inputs and use the template as a coordination schedule.");
    }
    const item=library.find(x=>x.id===input.component);
    out.componentName=item?item.name:input.component;
    out.warnings.push(item?item.guard:"Engineer review required.");
    out.warnings.push("Status remains PRELIMINARY — engineer approval is not granted by this calculation.");
    return out;
  }
  function runSelfTests() {
    const f=calculate({component:"isolated-footing",columnLoadKN:400,soilKPa:200});
    const s=calculate({component:"septic-tank",occupants:5,flowPerPerson:120,retentionHours:24});
    const stair=calculate({component:"staircase",totalRiseMM:3000,riserMM:175,treadMM:280});
    let invalid=false;try{calculate({component:"septic-tank",occupants:0,flowPerPerson:120,retentionHours:24});}catch(e){invalid=true;}
    const tests=[
      {name:"Footing bearing-area screening uses entered load and soil pressure",passed:f.results[0].value==="2.000 m²"},
      {name:"Septic liquid detention volume uses entered flow and retention",passed:s.results[0].value==="0.600 m³"},
      {name:"Staircase equal-riser arithmetic",passed:stair.results[0].value==="18"},
      {name:"Rejects invalid design inputs",passed:invalid}
    ];
    return {passed:tests.filter(t=>t.passed).length,failed:tests.filter(t=>!t.passed).length,tests};
  }
  function install() {
    const zone=$("moncadZoneTools");
    if(!zone || $("moncadEngineeringLibraryButton")) return;
    const btn=document.createElement("button");btn.type="button";btn.id="moncadEngineeringLibraryButton";btn.className="fullbtn primary";btn.textContent="Engineering Reference & Component Library";
    const note=document.createElement("p");note.className="small";note.textContent="Reference templates and preliminary input-based calculations. All engineering designs require qualified review.";
    zone.appendChild(btn);zone.appendChild(note);
    btn.addEventListener("click",open);
  }
  function open() {
    let modal=$("moncadEngineeringLibraryModal");
    if(!modal) {
      modal=document.createElement("div");modal.id="moncadEngineeringLibraryModal";
      modal.style.cssText="position:fixed;inset:0;z-index:10070;background:#071327eF;display:flex;align-items:center;justify-content:center;padding:12px;";
      modal.innerHTML='<section style="background:#f8fafc;color:#172337;width:min(900px,100%);max-height:94vh;overflow:auto;border:1px solid #c9a45c;border-radius:12px;padding:18px"><header style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2 style="margin:0">Engineering Reference Library</h2><button type="button" id="moncadEngineeringClose">Close</button></header><p>Choose a component template. Calculations use values you enter; missing inputs are never silently assumed.</p><label class="field">Component<select id="moncadEngineeringComponent"></select></label><div id="moncadEngineeringInputs"></div><button type="button" class="fullbtn primary" id="moncadEngineeringCalculate">Calculate preliminary values</button><div id="moncadEngineeringResults" aria-live="polite" style="margin-top:12px"></div><p style="padding:10px;background:#fff3cd;border:1px solid #e5c56b;border-radius:8px"><strong>Engineering safety:</strong> Reference and educational calculations only. This tool does not select or approve a foundation, septic tank or structural design for construction. Verify current local authority requirements and obtain qualified professional approval.</p><button type="button" id="moncadEngineeringExport">Export calculation record (JSON)</button></section>';
      document.body.appendChild(modal);
      $("moncadEngineeringClose").addEventListener("click",()=>modal.remove());
      const select=$("moncadEngineeringComponent");
      const groups={};library.forEach(item=>{(groups[item.group]||(groups[item.group]=[])).push(item);});
      Object.keys(groups).forEach(group=>{const og=document.createElement("optgroup");og.label=group;groups[group].forEach(item=>{const op=document.createElement("option");op.value=item.id;op.textContent=item.name;og.appendChild(op);});select.appendChild(og);});
      select.addEventListener("change",renderInputs);
      $("moncadEngineeringCalculate").addEventListener("click",runCalculation);
      $("moncadEngineeringExport").addEventListener("click",()=>{if(!window.moncadEngineeringLastResult){alert("Calculate a preliminary result first.");return;}const blob=new Blob([JSON.stringify({createdAt:new Date().toISOString(),project:window.moncadProjectModel||null,result:window.moncadEngineeringLastResult},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="MONCAD-engineering-reference-record.json";a.click();URL.revokeObjectURL(a.href);});
      renderInputs();
    }
    modal.style.display="flex";
  }
  function renderInputs() {
    const id=$("moncadEngineeringComponent").value, fields={
      "isolated-footing":[["columnLoadKN","Column service load (kN)"],["soilKPa","Allowable soil bearing pressure (kPa)"]],
      "septic-tank":[["occupants","Design occupants (persons)"],["flowPerPerson","Approved wastewater flow (L/person/day)"],["retentionHours","Specified detention time (hours)"]],
      "staircase":[["totalRiseMM","Total floor-to-floor rise (mm)"],["riserMM","Target riser height (mm)"],["treadMM","Tread depth (mm)"]],
      "water-tank":[["occupants","Design occupants (persons)"],["dailyWaterPerPerson","Specified daily water demand (L/person/day)"],["storageDays","Storage duration (days)"]]
    };
    const list=fields[id]||[];
    $("moncadEngineeringInputs").innerHTML=list.length?list.map(([name,label])=>'<label class="field">'+esc(label)+'<input type="number" min="0" step="any" id="moncadEng_'+name+'" placeholder="Enter approved project value"></label>').join(""):'<p class="small">This template currently provides a coordination checklist only. No sizing is calculated until verified design inputs and methods are implemented.</p>';
    $("moncadEngineeringResults").innerHTML="";
  }
  function runCalculation() {
    const id=$("moncadEngineeringComponent").value, keys={
      "isolated-footing":["columnLoadKN","soilKPa"],"septic-tank":["occupants","flowPerPerson","retentionHours"],
      "staircase":["totalRiseMM","riserMM","treadMM"],"water-tank":["occupants","dailyWaterPerPerson","storageDays"]
    }[id]||[];
    const input={component:id};keys.forEach(k=>{input[k]=$("moncadEng_"+k)?$("moncadEng_"+k).value:"";});
    try {
      const result=calculate(input);window.moncadEngineeringLastResult=result;
      $("moncadEngineeringResults").innerHTML='<h3>'+esc(result.componentName)+' — preliminary result</h3>'+result.results.map(r=>'<p><strong>'+esc(r.label)+':</strong> '+esc(r.value)+'<br><small>'+esc(r.formula)+'</small></p>').join("")+'<h4>Checks and limitations</h4><ul>'+result.warnings.map(w=>'<li>'+esc(w)+'</li>').join("")+'</ul><p><strong>Status: PRELIMINARY — NOT APPROVED FOR CONSTRUCTION</strong></p>';
    } catch(e) {$("moncadEngineeringResults").textContent=e.message;}
  }
  window.MoncadEngineeringLibrary={catalogue:library,calculate,runSelfTests,open};
  const tests=runSelfTests();console.info("MONCAD engineering library tests:",tests);
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",install);else install();
})();