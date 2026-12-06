/* MONCAD Foundation & Basement Pathway
 * Project-data capture and engineering coordination checklist.
 * No foundation sizing, structural approval or construction recommendation is produced.
 */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const esc = value => String(value == null ? "" : value).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const field = (id, label, type, placeholder) =>
    '<label class="field">' + esc(label) + '<input id="mfb_' + id + '" type="' + (type || "text") + '" ' +
    (type === "number" ? 'min="0" step="any" inputmode="decimal" ' : "") +
    'placeholder="' + esc(placeholder || "Enter project information") + '"></label>';
  const select = (id, label, options) =>
    '<label class="field">' + esc(label) + '<select id="mfb_' + id + '">' +
    options.map(o => '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>').join("") +
    '</select></label>';

  function buildChecklist(data) {
    const floors = Number(data.floors), basements = Number(data.basements);
    const items = [
      "Confirm architectural grid, column/wall positions and structural load paths",
      "Obtain a site-specific geotechnical investigation and review its recommendations",
      "Confirm design actions, load combinations and applicable Bahrain/local authority requirements",
      "Check total and differential settlement, bearing resistance and groundwater conditions",
      "Coordinate foundation type and dimensions with the structural engineer"
    ];
    if (floors >= 3) {
      items.push("Review cumulative column/wall loads and differential settlement for the multi-storey structure");
      items.push("Compare shallow and deep foundation options using geotechnical and structural analysis");
    }
    if (basements > 0) {
      items.push("Define basement levels, formation level and excavation depth against surveyed site levels");
      items.push("Design basement retaining walls for earth pressure, surcharge and applicable water pressure");
      items.push("Assess groundwater level, seasonal variation and hydrostatic pressure");
      items.push("Check basement slab and overall structure for hydrostatic uplift/flotation");
      items.push("Develop waterproofing strategy, construction joints and waterstop details");
      items.push("Design permanent drainage, collection points and sump/pump provisions where appropriate");
      items.push("Assess temporary excavation support, construction sequence and excavation stability");
      items.push("Assess effects on neighbouring buildings, boundaries, roads and buried services");
      items.push("Coordinate basement floor slab, raft/footings, retaining walls and movement joints");
    }
    if (data.groundwater === "unknown" || data.groundwater === "at-or-above" || data.groundwater === "seasonal") {
      items.push("Groundwater information is unknown or potentially high: obtain verified groundwater monitoring and specialist assessment");
    }
    if (data.report !== "available") {
      items.push("Geotechnical report is not recorded as available: do not proceed to foundation sizing or selection");
    }
    if (data.adjacent === "yes" && basements > 0) {
      items.push("Prepare an adjacent-structure condition survey and engineer-reviewed monitoring/mitigation plan");
    }
    return [...new Set(items)];
  }

  function makeRecord(data) {
    const list = buildChecklist(data);
    const unknowns = [];
    if (data.report !== "available") unknowns.push("Geotechnical report not confirmed available");
    if (!data.groundwater || data.groundwater === "unknown") unknowns.push("Groundwater level not verified");
    if (!data.soil || data.soil === "unknown") unknowns.push("Soil profile not confirmed");
    if (data.adjacent === "unknown") unknowns.push("Adjacent structures/services status not confirmed");
    return {
      module: "MONCAD Foundation & Basement Design Pathway",
      status: "PRELIMINARY PROJECT INTAKE — NOT A DESIGN OR APPROVAL",
      createdAt: new Date().toISOString(),
      project: data,
      engineeringChecklist: list,
      unresolvedInputs: unknowns,
      restrictions: [
        "This record does not select, size or certify a foundation or basement structure.",
        "No standard footing dimensions or reinforcement are assumed.",
        "A qualified geotechnical and structural engineer must verify site data, calculations, design and construction details.",
        "Confirm current Bahrain authority requirements and project-specific approvals."
      ]
    };
  }

  function selfTest() {
    const base = {floors:1,basements:0,groundwater:"unknown",report:"not-available",soil:"unknown",adjacent:"unknown"};
    const noBasement = buildChecklist(base);
    const withBasement = buildChecklist({...base,floors:5,basements:2,groundwater:"at-or-above",report:"available",adjacent:"yes"});
    return [
      {name:"House pathway includes geotechnical and foundation checks",passed:noBasement.some(x=>x.includes("geotechnical"))},
      {name:"Basement pathway includes retaining walls and uplift",passed:withBasement.some(x=>x.includes("retaining walls"))&&withBasement.some(x=>x.includes("uplift"))},
      {name:"Basement pathway includes excavation and neighbour protection",passed:withBasement.some(x=>x.includes("excavation support"))&&withBasement.some(x=>x.includes("neighbouring buildings"))},
      {name:"Multi-storey pathway flags cumulative loads",passed:withBasement.some(x=>x.includes("cumulative"))}
    ];
  }

  function open() {
    let modal = $("moncadFoundationBasementModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "moncadFoundationBasementModal";
      modal.style.cssText = "position:fixed;inset:0;z-index:10080;background:#071327ed;display:flex;align-items:center;justify-content:center;padding:12px";
      modal.innerHTML = '<section style="background:#f8fafc;color:#172337;width:min(920px,100%);max-height:94vh;overflow:auto;border:1px solid #c9a45c;border-radius:12px;padding:18px">' +
        '<header style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2 style="margin:0">Foundation & Basement Design Pathway</h2><button id="mfb_close" type="button">Close</button></header>' +
        '<p>Record the project conditions first. MONCAD will prepare an engineering coordination checklist, not prescribe foundation sizes.</p>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">' +
        select("category","Building category",[["house","Small residential house"],["low-rise","Low-rise building"],["multi-storey","Multi-storey building"],["commercial","Commercial / mixed-use"],["special","Special / heavy structure"]]) +
        field("floors","Number of above-ground floors","number","e.g. 2") +
        field("basements","Number of basement levels","number","0 if none") +
        field("depth","Approximate deepest basement excavation (m)","number","Leave blank if unknown") +
        select("report","Geotechnical / soil investigation report",[["not-available","Not available / not confirmed"],["available","Available for engineer review"],["planned","Investigation planned"]]) +
        select("soil","Soil profile status",[["unknown","Unknown / not verified"],["rock","Rock (report required)"],["dense","Dense soil (report required)"],["loose","Loose / soft soil (report required)"],["variable","Variable / made ground (report required)"]]) +
        select("groundwater","Groundwater information",[["unknown","Unknown / not monitored"],["below","Verified below proposed basement level"],["at-or-above","At or above proposed basement level"],["seasonal","Seasonal / fluctuating groundwater"]]) +
        select("adjacent","Adjacent buildings, roads or buried services",[["unknown","Not assessed"],["yes","Present / potentially affected"],["no","No known adjacent constraints"]]) +
        '</div><p style="font-size:13px;color:#475569">Optional project notes</p><textarea id="mfb_notes" rows="3" style="width:100%;box-sizing:border-box" placeholder="Site location, survey reference, soil report number, basement use, known constraints..."></textarea>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button id="mfb_generate" type="button" class="fullbtn primary">Generate engineering checklist</button><button id="mfb_export" type="button">Export project record (JSON)</button></div>' +
        '<div id="mfb_results" aria-live="polite" style="margin-top:14px"></div>' +
        '<p style="padding:10px;background:#fff3cd;border:1px solid #e5c56b;border-radius:8px"><strong>Important:</strong> This is an intake and coordination aid. It does not calculate or approve foundation dimensions, retaining walls, reinforcement, excavation support or waterproofing. Obtain qualified engineering design and applicable authority approvals.</p></section>';
      document.body.appendChild(modal);
      $("mfb_close").addEventListener("click",()=>modal.remove());
      $("mfb_generate").addEventListener("click",generate);
      $("mfb_export").addEventListener("click",exportRecord);
    }
    modal.style.display = "flex";
  }

  function readData() {
    const get = id => $("mfb_"+id).value;
    return {
      category:get("category"),floors:get("floors"),basements:get("basements"),excavationDepthM:get("depth"),
      geotechnicalReport:get("report"),soilProfile:get("soil"),groundwater:get("groundwater"),
      adjacentConstraints:get("adjacent"),notes:get("notes").trim()
    };
  }
  function generate() {
    const data=readData(), floors=Number(data.floors), basements=Number(data.basements);
    if (!Number.isInteger(floors)||floors<1||!Number.isInteger(basements)||basements<0) {
      $("mfb_results").textContent="Enter at least 1 above-ground floor and 0 or more basement levels.";return;
    }
    if (basements>0 && data.excavationDepthM!=="" && !(Number(data.excavationDepthM)>0)) {
      $("mfb_results").textContent="Basement excavation depth must be a positive number.";return;
    }
    window.moncadFoundationBasementLastRecord=makeRecord(data);
    const record=window.moncadFoundationBasementLastRecord;
    $("mfb_results").innerHTML="<h3>Project pathway checklist</h3><p><strong>"+esc(data.category)+"</strong> · "+floors+" above-ground floor(s) · "+basements+" basement level(s)</p>"+
      "<p><strong>Status: "+esc(record.status)+"</strong></p><ul>"+record.engineeringChecklist.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul>"+
      (record.unresolvedInputs.length?"<h4>Information still required</h4><ul>"+record.unresolvedInputs.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul>":"<p>Intake fields are recorded; engineering verification is still required.</p>")+
      '<p><button type="button" id="mfb_attach">Attach this intake to the next drawing-package generation</button> <span id="mfb_attach_status" aria-live="polite">Not attached</span></p>';
    $("mfb_attach").addEventListener("click",()=>{
      window.moncadFoundationBasementDrawingIntake=record;
      $("mfb_attach_status").textContent="Attached for the next drawing-package generation. Generate the package again to include the basement coordination section.";
    });
  }
  function exportRecord() {
    if(!window.moncadFoundationBasementLastRecord){generate();if(!window.moncadFoundationBasementLastRecord)return;}
    const blob=new Blob([JSON.stringify(window.moncadFoundationBasementLastRecord,null,2)],{type:"application/json"});
    const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="MONCAD-foundation-basement-intake.json";a.click();URL.revokeObjectURL(url);
  }
  function install() {
    const zone=$("moncadZoneTools");
    if(!zone||$("moncadFoundationBasementButton"))return;
    const btn=document.createElement("button");btn.id="moncadFoundationBasementButton";btn.type="button";btn.className="fullbtn primary";btn.textContent="Foundation & Basement Design Pathway";
    const note=document.createElement("p");note.className="small";note.textContent="Project intake and engineering checklist for houses, multi-storey buildings and basements.";
    zone.appendChild(btn);zone.appendChild(note);btn.addEventListener("click",open);
  }
  window.MoncadFoundationBasement={buildChecklist,makeRecord,selfTest,open};
  const tests=selfTest();console.info("MONCAD Foundation & Basement tests:",tests);
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",install);else install();
})();