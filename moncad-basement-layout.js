/* MONCAD Basement Floor Plan Geometry — concept coordination module.
 * Uses only user-entered dimensions and zones. No structural or code-compliance assumptions.
 */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const esc = v => String(v == null ? "" : v).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const TYPES = ["Parking bay","Ramp zone","Staircase zone","Lift zone","Storage room","Plant / service room","Circulation","Other"];
  function validate(model, layout) {
    if (!model || !model.dimensions) throw new Error("Create a Smart Builder project model first.");
    const L = Number(layout.length), W = Number(layout.width), level = Number(layout.level);
    if (!(L > 0 && W > 0 && Number.isFinite(L) && Number.isFinite(W))) throw new Error("Enter positive basement footprint length and width.");
    if (!Number.isInteger(level) || level < 1) throw new Error("Basement level must be a whole number starting at 1.");
    const zones = Array.isArray(layout.zones) ? layout.zones : [];
    zones.forEach((z, i) => {
      const vals = [z.x,z.y,z.length,z.width].map(Number);
      if (!vals.every(Number.isFinite) || !(vals[2] > 0 && vals[3] > 0)) throw new Error("Zone " + (i+1) + " has invalid coordinates or dimensions.");
      if (vals[0] < 0 || vals[1] < 0 || vals[0]+vals[2] > L+1e-8 || vals[1]+vals[3] > W+1e-8) throw new Error("Zone " + (i+1) + " extends outside the entered basement footprint.");
    });
    return {length:L,width:W,level:level,zones:zones};
  }
  function findZoneOverlaps(zones) {
    const overlaps = [];
    for (let i=0;i<zones.length;i++) for (let j=i+1;j<zones.length;j++) {
      const a=zones[i], b=zones[j];
      const left=Math.max(Number(a.x),Number(b.x));
      const top=Math.max(Number(a.y),Number(b.y));
      const right=Math.min(Number(a.x)+Number(a.length),Number(b.x)+Number(b.length));
      const bottom=Math.min(Number(a.y)+Number(a.width),Number(b.y)+Number(b.width));
      if (right-left>1e-8 && bottom-top>1e-8) overlaps.push({first:i+1,second:j+1,area:(right-left)*(bottom-top)});
    }
    return overlaps;
  }
  function generatePlan(model, layout) {
    const v = validate(model, layout), overlaps=findZoneOverlaps(v.zones), scale = Math.min(690/v.length, 470/v.width), ox=240, oy=150;
    let body = '<g transform="translate('+ox+' '+oy+') scale('+scale+')">';
    body += '<rect x="0" y="0" width="'+v.length+'" height="'+v.width+'" fill="#fff" stroke="#172944" stroke-width=".12"/>';
    body += '<text x="'+(v.length/2)+'" y="-0.22" text-anchor="middle" font-family="Arial" font-size=".2" fill="#172944">'+v.length.toFixed(2)+' m</text>';
    body += '<text x="-0.22" y="'+(v.width/2)+'" text-anchor="middle" transform="rotate(-90 -0.22 '+(v.width/2)+')" font-family="Arial" font-size=".2" fill="#172944">'+v.width.toFixed(2)+' m</text>';
    v.zones.forEach((z,i) => {
      const x=Number(z.x), y=Number(z.y), l=Number(z.length), w=Number(z.width);
      body += '<rect x="'+x+'" y="'+y+'" width="'+l+'" height="'+w+'" fill="#e8eef5" stroke="#31577d" stroke-width=".055"/>';
      body += '<text x="'+(x+l/2)+'" y="'+(y+w/2)+'" text-anchor="middle" font-family="Arial" font-size="'+Math.max(.12,Math.min(.22,l/Math.max(5,String(z.name||z.type).length)))+'" fill="#172944">'+esc(z.name||z.type)+'</text>';
      body += '<text x="'+(x+l/2)+'" y="'+(y+w/2+.2)+'" text-anchor="middle" font-family="Arial" font-size=".12" fill="#52647a">'+l.toFixed(2)+' × '+w.toFixed(2)+' m</text>';
    });
    body += '</g><text x="180" y="690" font-family="Arial" font-size="13" fill="#9b3c2d">CONCEPT COORDINATION ONLY — NOT FOR CONSTRUCTION</text>';
    body += '<text x="180" y="710" font-family="Arial" font-size="10" fill="#75451f">No structural columns, retaining walls, ramp gradients, fire strategy or services are inferred.</text>';
    body += '<text x="180" y="730" font-family="Arial" font-size="10" fill="#75451f">Verify surveyed boundaries, access, clearances, regulations and engineering design.</text>';
    if(overlaps.length) body += '<text x="180" y="750" font-family="Arial" font-size="10" fill="#b42318">WARNING: '+overlaps.length+' overlapping zone pair(s) detected — review zone geometry.</text>';
    else body += '<text x="180" y="750" font-family="Arial" font-size="10" fill="#256b45">No overlapping zone areas detected in the entered concept geometry.</text>';
    return '<svg xmlns="http://www.w3.org/2000/svg" width="1189mm" height="841mm" viewBox="0 0 1189 841"><rect width="1189" height="841" fill="#fff"/><rect x="18" y="18" width="1153" height="805" fill="none" stroke="#172944" stroke-width="1.2"/><text x="35" y="48" font-family="Arial" font-size="18" font-weight="bold" fill="#172944">BASEMENT LEVEL '+v.level+' — CONCEPT FLOOR PLAN</text><text x="35" y="68" font-family="Arial" font-size="10" fill="#52647a">User-entered footprint and zones · dimensions in metres · schematic only</text>'+body+'<rect x="820" y="760" width="351" height="63" fill="none" stroke="#172944"/><text x="832" y="779" font-family="Arial" font-size="11" font-weight="bold" fill="#172944">MONCAD · BASEMENT LAYOUT</text><text x="832" y="796" font-family="Arial" font-size="9" fill="#172944">Basement level '+v.level+' · '+v.length+' × '+v.width+' m</text><text x="832" y="812" font-family="Arial" font-size="8" fill="#9b3c2d">CONCEPT ONLY — ENGINEERING VALIDATION REQUIRED</text></svg>';
  }
  function open() {
    let modal=$("moncadBasementLayoutModal");
    if (!modal) {
      modal=document.createElement("div"); modal.id="moncadBasementLayoutModal";
      modal.style.cssText="position:fixed;inset:0;z-index:10090;background:#071327ed;display:flex;align-items:center;justify-content:center;padding:12px";
      modal.innerHTML='<section style="background:#f8fafc;color:#172337;width:min(980px,100%);max-height:94vh;overflow:auto;border:1px solid #c9a45c;border-radius:12px;padding:18px"><header style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2 style="margin:0">Basement Floor Plan Geometry</h2><button id="mbl_close" type="button">Close</button></header><p>Enter the basement footprint and place concept zones using measured coordinates. The footprint initially copies the building dimensions, but you must confirm or change it to match the actual basement design.</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px"><label class="field">Basement level<input id="mbl_level" type="number" min="1" step="1" value="1"></label><label class="field">Footprint length (m)<input id="mbl_length" type="number" min="0.01" step="0.01"></label><label class="field">Footprint width (m)<input id="mbl_width" type="number" min="0.01" step="0.01"></label></div><h3>Zone editor</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px"><label class="field">Zone type<select id="mbl_type">'+TYPES.map(t=>'<option>'+esc(t)+'</option>').join("")+'</select></label><label class="field">Zone name<input id="mbl_name" placeholder="Optional label"></label><label class="field">X from footprint origin (m)<input id="mbl_x" type="number" min="0" step="0.01" value="0"></label><label class="field">Y from footprint origin (m)<input id="mbl_y" type="number" min="0" step="0.01" value="0"></label><label class="field">Zone length (m)<input id="mbl_zl" type="number" min="0.01" step="0.01"></label><label class="field">Zone width (m)<input id="mbl_zw" type="number" min="0.01" step="0.01"></label></div><button id="mbl_add" type="button" class="fullbtn">Add zone</button><div id="mbl_zones" style="font-size:12px;margin:8px 0"></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button id="mbl_preview" type="button" class="fullbtn primary">Generate concept plan</button><button id="mbl_attach" type="button" class="fullbtn" disabled>Attach plan to drawing package</button><button id="mbl_export" type="button" class="fullbtn" disabled>Export layout JSON</button></div><div id="mbl_status" aria-live="polite" style="margin:10px 0;font-size:12px"></div><div id="mbl_preview_area" style="background:#e8edf3;overflow:auto"></div><p style="padding:10px;background:#fff3cd;border:1px solid #e5c56b;border-radius:8px;font-size:12px"><strong>Engineering boundary:</strong> This concept layout does not determine parking standards, ramp slopes, column grids, wall thicknesses, fire escape compliance, ventilation, drainage or structural design. Have the architect and relevant engineers verify all dimensions and authority requirements.</p></section>';
      document.body.appendChild(modal);
      $("mbl_close").addEventListener("click",()=>modal.remove());
      const zones=[];
      function renderZones(){ $("mbl_zones").innerHTML=zones.length?zones.map((z,i)=>'<div style="padding:5px;border-bottom:1px solid #dbe2ea">'+esc(z.name||z.type)+' · '+z.x+', '+z.y+' · '+z.length+' × '+z.width+' m <button type="button" data-remove="'+i+'">Remove</button></div>').join(""):"No zones added yet."; $("mbl_zones").querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>{zones.splice(Number(b.dataset.remove),1);renderZones();})); }
      $("mbl_add").addEventListener("click",()=>{const z={type:$("mbl_type").value,name:$("mbl_name").value.trim(),x:Number($("mbl_x").value),y:Number($("mbl_y").value),length:Number($("mbl_zl").value),width:Number($("mbl_zw").value)};try{const model=window.moncadProjectModel||{dimensions:{}};validate(model,{level:$("mbl_level").value,length:$("mbl_length").value,width:$("mbl_width").value,zones:zones.concat([z])});zones.push(z);renderZones();$("mbl_status").textContent="Zone added. Generate the concept plan to review the geometry."; }catch(e){$("mbl_status").textContent=e.message;}});
      $("mbl_preview").addEventListener("click",()=>{try{const model=window.moncadProjectModel,layout={level:$("mbl_level").value,length:$("mbl_length").value,width:$("mbl_width").value,zones:zones.slice()};const svg=generatePlan(model,layout);window.moncadBasementLayout={...layout,zones:zones.slice(),svg:svg,status:"CONCEPT ONLY — NOT FOR CONSTRUCTION"};$("mbl_preview_area").innerHTML=svg;$("mbl_attach").disabled=false;$("mbl_export").disabled=false;$("mbl_status").textContent="Concept plan generated. Review footprint, coordinates and zones. Nothing has been attached yet."; }catch(e){$("mbl_status").textContent=e.message;}});
      $("mbl_attach").addEventListener("click",()=>{if(!window.moncadBasementLayout||!window.moncadBasementLayout.svg)return;$("mbl_status").textContent="Plan attached. Generate the Automatic Drawing Package again to include it.";window.moncadBasementLayout.attached=true;});
      $("mbl_export").addEventListener("click",()=>{if(!window.moncadBasementLayout)return;const data={...window.moncadBasementLayout};delete data.svg;const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="MONCAD-basement-level-layout.json";a.click();URL.revokeObjectURL(url);});
    }
    const model=window.moncadProjectModel;
    if(model&&model.dimensions){$("mbl_length").value=Number(model.dimensions.length)||"";$("mbl_width").value=Number(model.dimensions.width)||"";}
    modal.style.display="flex";
  }
  function selfTest(){
    const model={dimensions:{length:10,width:8}};
    const layout={level:1,length:10,width:8,zones:[{type:"Storage room",name:"Store",x:1,y:1,length:3,width:2}]};
    const svg=generatePlan(model,layout);
    const overlapSvg=generatePlan(model,{...layout,zones:[{type:"Storage room",x:1,y:1,length:3,width:2},{type:"Plant / service room",x:2,y:2,length:2,width:2}]});
    let rejectsOutside=false;try{generatePlan(model,{...layout,zones:[{x:9,y:1,length:2,width:2}]});}catch(e){rejectsOutside=true;}
    let rejectsMissing=false;try{generatePlan(model,{level:1,length:0,width:8,zones:[]});}catch(e){rejectsMissing=true;}
    return [{name:"Creates vector basement plan from user-entered footprint and zone geometry",passed:svg.includes("BASEMENT LEVEL 1")&&svg.includes("3.00 × 2.00 m")},{name:"Rejects zones outside the entered footprint",passed:rejectsOutside},{name:"Rejects missing or zero footprint dimensions",passed:rejectsMissing},{name:"Flags overlapping zones for user review without inventing a layout",passed:overlapSvg.includes("overlapping zone pair(s) detected")}];
  }
  function install(){const zone=$("moncadZoneTools");if(!zone||$("moncadBasementLayoutButton"))return;const b=document.createElement("button");b.id="moncadBasementLayoutButton";b.type="button";b.className="fullbtn primary";b.textContent="Basement Floor Plan Geometry";const p=document.createElement("p");p.className="small";p.textContent="Create a dimensioned concept layout with user-defined basement zones.";zone.appendChild(b);zone.appendChild(p);b.addEventListener("click",open);}
  window.MoncadBasementLayout={generatePlan,validate,findZoneOverlaps,selfTest,open};
  console.info("MONCAD basement layout tests:",selfTest());
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",install);else install();
})();