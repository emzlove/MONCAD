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
  function calculateRampGeometry(upperElevation, lowerElevation, horizontalRun, clearWidth, landingStations, landingLength) {
    const upper=Number(upperElevation), lower=Number(lowerElevation), run=Number(horizontalRun), width=Number(clearWidth);
    if(![upper,lower,run,width].every(Number.isFinite)) throw new Error("Enter numeric upper level, lower level, horizontal run and ramp width values.");
    if(!(upper>lower)) throw new Error("Upper level elevation must be higher than lower level elevation.");
    if(!(run>0&&width>0)) throw new Error("Ramp horizontal run and width must both be greater than zero.");
    const stations=Array.isArray(landingStations)?landingStations.map(Number):[], landLen=Number(landingLength||0);
    if(stations.some(x=>!Number.isFinite(x))) throw new Error("Landing stations must be numeric.");
    if(stations.length&&!(landLen>0)) throw new Error("Enter a positive landing length when landing stations are supplied.");
    const landings=stations.map(start=>({start,end:start+landLen})).sort((a,b)=>a.start-b.start);
    landings.forEach((p,i)=>{if(!(p.start>0&&p.end<run))throw new Error("Each landing must start after the ramp begins and finish before it ends.");if(i&&p.start<landings[i-1].end-1e-8)throw new Error("Ramp landings must not overlap.");});
    const totalLanding=landings.reduce((sum,p)=>sum+p.end-p.start,0), inclinedRun=run-totalLanding;
    if(!(inclinedRun>0)) throw new Error("Landing lengths leave no horizontal run for the inclined ramp sections.");
    const rise=upper-lower, gradientPercent=rise/inclinedRun*100, ratio=inclinedRun/rise;
    const breaks=[0,...landings.flatMap(p=>[p.start,p.end]),run].sort((a,b)=>a-b);
    let elevation=upper,segments=[],slopingLength=0;
    for(let i=0;i<breaks.length-1;i++){const start=breaks[i],end=breaks[i+1],mid=(start+end)/2,isLanding=landings.some(p=>mid>=p.start-1e-8&&mid<=p.end+1e-8),drop=isLanding?0:(end-start)*rise/inclinedRun,next=elevation-drop;segments.push({start,end,startElevation:elevation,endElevation:next,type:isLanding?"landing":"inclined"});slopingLength+=isLanding?end-start:Math.sqrt(Math.pow(end-start,2)+Math.pow(drop,2));elevation=next;}
    return {upperElevation:upper,lowerElevation:lower,verticalRise:rise,horizontalRun:run,clearWidth:width,gradientPercent,ratioRunToRise:ratio,slopingLength,planArea:run*width,landingLength:landLen,landingCount:landings.length,landings,segments,inclinedHorizontalRun:inclinedRun};
  }
  function generateRampProfile(ramp) {
    if(!ramp||!Array.isArray(ramp.segments)||!ramp.segments.length) throw new Error("Calculate valid ramp geometry before generating the profile.");
    const x0=130,y0=390,sx=640/ramp.horizontalRun,sy=95/Math.max(ramp.verticalRise,.01),px=x=>x0+x*sx,py=z=>y0-(z-ramp.lowerElevation)*sy;
    let path="",marks="";
    ramp.segments.forEach((seg,i)=>{path+=(i?" L ":"M ")+px(seg.start).toFixed(2)+" "+py(seg.startElevation).toFixed(2)+" L "+px(seg.end).toFixed(2)+" "+py(seg.endElevation).toFixed(2);if(seg.type==="landing"){const x=px(seg.start),x2=px(seg.end),y=py(seg.startElevation);marks+='<rect x="'+x+'" y="'+(y-7)+'" width="'+(x2-x)+'" height="7" fill="#e7c98b" stroke="#8a6424"/><text x="'+((x+x2)/2)+'" y="'+(y-14)+'" text-anchor="middle" font-size="10">LANDING '+(seg.end-seg.start).toFixed(2)+' m</text>'; }});
    return '<svg xmlns="http://www.w3.org/2000/svg" width="841mm" height="594mm" viewBox="0 0 841 594"><rect width="841" height="594" fill="#fff"/><rect x="15" y="15" width="811" height="564" fill="none" stroke="#172944"/><text x="35" y="45" font-family="Arial" font-size="18" font-weight="bold" fill="#172944">BASEMENT RAMP — LONGITUDINAL PROFILE</text><text x="35" y="65" font-family="Arial" font-size="10" fill="#52647a">User-entered geometry · schematic only · not for construction</text><line x1="'+x0+'" y1="'+y0+'" x2="'+(x0+640)+'" y2="'+y0+'" stroke="#52647a" stroke-dasharray="5 4"/><path d="'+path+'" fill="none" stroke="#31577d" stroke-width="4" stroke-linejoin="round"/>'+marks+'<circle cx="'+px(0)+'" cy="'+py(ramp.upperElevation)+'" r="5" fill="#172944"/><circle cx="'+px(ramp.horizontalRun)+'" cy="'+py(ramp.lowerElevation)+'" r="5" fill="#172944"/><text x="'+px(0)+'" y="'+(py(ramp.upperElevation)-18)+'" font-family="Arial" font-size="12">UPPER LEVEL '+ramp.upperElevation.toFixed(2)+' m</text><text x="'+px(ramp.horizontalRun)+'" y="'+(py(ramp.lowerElevation)+25)+'" text-anchor="end" font-family="Arial" font-size="12">LOWER LEVEL '+ramp.lowerElevation.toFixed(2)+' m</text><g stroke="#31577d"><line x1="'+x0+'" y1="450" x2="'+(x0+640)+'" y2="450"/><line x1="'+x0+'" y1="442" x2="'+x0+'" y2="458"/><line x1="'+(x0+640)+'" y1="442" x2="'+(x0+640)+'" y2="458"/></g><text x="'+(x0+320)+'" y="470" text-anchor="middle" font-family="Arial" font-size="12">HORIZONTAL RUN '+ramp.horizontalRun.toFixed(2)+' m</text><text x="35" y="510" font-family="Arial" font-size="11">Vertical rise: '+ramp.verticalRise.toFixed(2)+' m · Gradient: '+ramp.gradientPercent.toFixed(2)+'% · Ratio: 1 : '+ramp.ratioRunToRise.toFixed(2)+'</text><text x="35" y="530" font-family="Arial" font-size="11">Developed length: '+ramp.slopingLength.toFixed(2)+' m · Clear width: '+ramp.clearWidth.toFixed(2)+' m · Landings: '+ramp.landingCount+'</text><text x="35" y="555" font-family="Arial" font-size="10" fill="#9b3c2d">GEOMETRY ONLY — no authority, accessibility, vehicle clearance, drainage or structural compliance is assessed.</text></svg>';
  }
  function validateConnections(zones, connections) {
    const list=Array.isArray(connections)?connections:[];
    list.forEach((c,i)=>{
      const from=Number(c.from), to=Number(c.to);
      if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=zones.length||to>=zones.length||from===to) {
        throw new Error("Connection "+(i+1)+" must link two different existing zones.");
      }
      if(!String(c.type||"").trim()) throw new Error("Connection "+(i+1)+" needs an access type.");
    });
    return list;
  }
  function generatePlan(model, layout) {
    const v = validate(model, layout), overlaps=findZoneOverlaps(v.zones), connections=validateConnections(v.zones,layout.connections), scale = Math.min(690/v.length, 470/v.width), ox=240, oy=150;
    let body = '<g transform="translate('+ox+' '+oy+') scale('+scale+')">';
    body += '<rect x="0" y="0" width="'+v.length+'" height="'+v.width+'" fill="#fff" stroke="#172944" stroke-width=".12"/>';
    body += '<text x="'+(v.length/2)+'" y="-0.22" text-anchor="middle" font-family="Arial" font-size=".2" fill="#172944">'+v.length.toFixed(2)+' m</text>';
    body += '<text x="-0.22" y="'+(v.width/2)+'" text-anchor="middle" transform="rotate(-90 -0.22 '+(v.width/2)+')" font-family="Arial" font-size=".2" fill="#172944">'+v.width.toFixed(2)+' m</text>';
    connections.forEach(c=>{
      const a=v.zones[Number(c.from)], b=v.zones[Number(c.to)];
      const ax=Number(a.x)+Number(a.length)/2, ay=Number(a.y)+Number(a.width)/2;
      const bx=Number(b.x)+Number(b.length)/2, by=Number(b.y)+Number(b.width)/2;
      body += '<line x1="'+ax+'" y1="'+ay+'" x2="'+bx+'" y2="'+by+'" stroke="#b45309" stroke-width=".075" stroke-dasharray=".16 .10"/>';
      body += '<circle cx="'+ax+'" cy="'+ay+'" r=".11" fill="#b45309"/><circle cx="'+bx+'" cy="'+by+'" r=".11" fill="#b45309"/>';
    });
    v.zones.forEach((z,i) => {
      const x=Number(z.x), y=Number(z.y), l=Number(z.length), w=Number(z.width);
      body += '<rect x="'+x+'" y="'+y+'" width="'+l+'" height="'+w+'" fill="#e8eef5" stroke="#31577d" stroke-width=".055"/>';
      body += '<text x="'+(x+l/2)+'" y="'+(y+w/2-.10)+'" text-anchor="middle" font-family="Arial" font-size="'+Math.max(.12,Math.min(.22,l/Math.max(5,String(z.name||z.type).length)))+'" fill="#172944">'+esc(z.name||z.type)+'</text>';
      body += '<text x="'+(x+l/2)+'" y="'+(y+w/2+.12)+'" text-anchor="middle" font-family="Arial" font-size=".12" fill="#52647a">Z'+(i+1)+' · '+l.toFixed(2)+' × '+w.toFixed(2)+' m</text>';
    });
    body += '</g>';
    // Paper-space overall dimensions remain legible regardless of footprint scale.
    const planW=v.length*scale, planH=v.width*scale, dimY=oy+planH+24, dimX=ox-26;
    body += '<g stroke="#31577d" stroke-width="1" fill="none">';
    body += '<line x1="'+ox+'" y1="'+(oy+planH+4)+'" x2="'+ox+'" y2="'+(dimY+5)+'"/><line x1="'+(ox+planW)+'" y1="'+(oy+planH+4)+'" x2="'+(ox+planW)+'" y2="'+(dimY+5)+'"/>';
    body += '<line x1="'+ox+'" y1="'+dimY+'" x2="'+(ox+planW)+'" y2="'+dimY+'"/><path d="M '+ox+' '+dimY+' l 7 -3 l 0 6 z M '+(ox+planW)+' '+dimY+' l -7 -3 l 0 6 z" fill="#31577d"/>';
    body += '<line x1="'+(ox-5)+'" y1="'+oy+'" x2="'+(dimX-5)+'" y2="'+oy+'"/><line x1="'+(ox-5)+'" y1="'+(oy+planH)+'" x2="'+(dimX-5)+'" y2="'+(oy+planH)+'"/>';
    body += '<line x1="'+dimX+'" y1="'+oy+'" x2="'+dimX+'" y2="'+(oy+planH)+'"/><path d="M '+dimX+' '+oy+' l -3 7 l 6 0 z M '+dimX+' '+(oy+planH)+' l -3 -7 l 6 0 z" fill="#31577d"/>';
    body += '</g><g font-family="Arial" font-size="12" fill="#172944"><text x="'+(ox+planW/2)+'" y="'+(dimY-6)+'" text-anchor="middle">'+v.length.toFixed(2)+' m</text><text x="'+(dimX-8)+'" y="'+(oy+planH/2)+'" text-anchor="middle" transform="rotate(-90 '+(dimX-8)+' '+(oy+planH/2)+')">'+v.width.toFixed(2)+' m</text></g>';
    // Zone schedule: reference ID, type/name, origin coordinates and size.
    body += '<g font-family="Arial" fill="#172944"><text x="955" y="150" font-size="14" font-weight="bold">ZONE SCHEDULE</text><text x="955" y="168" font-size="9" fill="#52647a">ID · NAME / TYPE · X,Y · L×W (m)</text>';
    v.zones.slice(0,18).forEach((z,i)=>{const yy=188+i*22;body += '<text x="955" y="'+yy+'" font-size="10" font-weight="bold">Z'+(i+1)+'</text><text x="978" y="'+yy+'" font-size="9">'+esc(z.name||z.type)+'</text><text x="978" y="'+(yy+10)+'" font-size="8" fill="#52647a">('+Number(z.x).toFixed(2)+', '+Number(z.y).toFixed(2)+') · '+Number(z.length).toFixed(2)+' × '+Number(z.width).toFixed(2)+'</text>';});
    if(v.zones.length>18) body += '<text x="955" y="'+(188+18*22)+'" font-size="9">+'+(v.zones.length-18)+' more zones in JSON export</text>';
    if(!v.zones.length) body += '<text x="955" y="190" font-size="10" fill="#52647a">No zones defined.</text>';
    body += '</g>';
    if(layout.ramp) {
      const r=layout.ramp;
      body += '<g font-family="Arial" fill="#172944"><text x="955" y="625" font-size="12" font-weight="bold">RAMP GEOMETRY — USER INPUT</text><text x="955" y="644" font-size="9">Levels: '+Number(r.upperElevation).toFixed(2)+' m to '+Number(r.lowerElevation).toFixed(2)+' m</text><text x="955" y="659" font-size="9">Rise '+Number(r.verticalRise).toFixed(2)+' m · Run '+Number(r.horizontalRun).toFixed(2)+' m</text><text x="955" y="674" font-size="9">Width '+Number(r.clearWidth).toFixed(2)+' m · Gradient '+Number(r.gradientPercent).toFixed(2)+'%</text><text x="955" y="689" font-size="9">1 : '+Number(r.ratioRunToRise).toFixed(2)+' · Sloping length '+Number(r.slopingLength).toFixed(2)+' m</text><text x="955" y="704" font-size="8" fill="#9b3c2d">Geometry only — no compliance determination.</text></g>';
    }
    body += '<text x="180" y="690" font-family="Arial" font-size="13" fill="#9b3c2d">CONCEPT COORDINATION ONLY — NOT FOR CONSTRUCTION</text>';
    body += '<text x="180" y="710" font-family="Arial" font-size="10" fill="#75451f">No structural columns, retaining walls, ramp gradients, fire strategy or services are inferred.</text>';
    body += '<text x="180" y="730" font-family="Arial" font-size="10" fill="#75451f">Verify surveyed boundaries, access, clearances, regulations and engineering design.</text>';
    if(overlaps.length) body += '<text x="180" y="750" font-family="Arial" font-size="10" fill="#b42318">WARNING: '+overlaps.length+' overlapping zone pair(s) detected — review zone geometry.</text>';
    else body += '<text x="180" y="750" font-family="Arial" font-size="10" fill="#256b45">No overlapping zone areas detected in the entered concept geometry.</text>';
    body += '<text x="180" y="770" font-family="Arial" font-size="10" fill="#75451f">User-defined access links: '+connections.length+' · dashed amber lines show zone-to-zone links only.</text>';
    return '<svg xmlns="http://www.w3.org/2000/svg" width="1189mm" height="841mm" viewBox="0 0 1189 841"><rect width="1189" height="841" fill="#fff"/><rect x="18" y="18" width="1153" height="805" fill="none" stroke="#172944" stroke-width="1.2"/><text x="35" y="48" font-family="Arial" font-size="18" font-weight="bold" fill="#172944">BASEMENT LEVEL '+v.level+' — CONCEPT FLOOR PLAN</text><text x="35" y="68" font-family="Arial" font-size="10" fill="#52647a">User-entered footprint and zones · dimensions in metres · schematic only</text>'+body+'<rect x="820" y="760" width="351" height="63" fill="none" stroke="#172944"/><text x="832" y="779" font-family="Arial" font-size="11" font-weight="bold" fill="#172944">MONCAD · BASEMENT LAYOUT</text><text x="832" y="796" font-family="Arial" font-size="9" fill="#172944">Basement level '+v.level+' · '+v.length+' × '+v.width+' m</text><text x="832" y="812" font-family="Arial" font-size="8" fill="#9b3c2d">CONCEPT ONLY — ENGINEERING VALIDATION REQUIRED</text></svg>';
  }
  function open() {
    let modal=$("moncadBasementLayoutModal");
    if (!modal) {
      modal=document.createElement("div"); modal.id="moncadBasementLayoutModal";
      modal.style.cssText="position:fixed;inset:0;z-index:10090;background:#071327ed;display:flex;align-items:center;justify-content:center;padding:12px";
      modal.innerHTML='<section style="background:#f8fafc;color:#172337;width:min(980px,100%);max-height:94vh;overflow:auto;border:1px solid #c9a45c;border-radius:12px;padding:18px"><header style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2 style="margin:0">Basement Floor Plan Geometry</h2><button id="mbl_close" type="button">Close</button></header><p>Enter the basement footprint and place concept zones using measured coordinates. The footprint initially copies the building dimensions, but you must confirm or change it to match the actual basement design.</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px"><label class="field">Basement level<input id="mbl_level" type="number" min="1" step="1" value="1"></label><label class="field">Footprint length (m)<input id="mbl_length" type="number" min="0.01" step="0.01"></label><label class="field">Footprint width (m)<input id="mbl_width" type="number" min="0.01" step="0.01"></label></div><h3>Zone editor</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px"><label class="field">Zone type<select id="mbl_type">'+TYPES.map(t=>'<option>'+esc(t)+'</option>').join("")+'</select></label><label class="field">Zone name<input id="mbl_name" placeholder="Optional label"></label><label class="field">X from footprint origin (m)<input id="mbl_x" type="number" min="0" step="0.01" value="0"></label><label class="field">Y from footprint origin (m)<input id="mbl_y" type="number" min="0" step="0.01" value="0"></label><label class="field">Zone length (m)<input id="mbl_zl" type="number" min="0.01" step="0.01"></label><label class="field">Zone width (m)<input id="mbl_zw" type="number" min="0.01" step="0.01"></label></div><button id="mbl_add" type="button" class="fullbtn">Add zone</button><div id="mbl_zones" style="font-size:12px;margin:8px 0"></div><h3>Access connections</h3><p class="small">Connect two zones to show a proposed relationship. This does not calculate travel distance, ramp slope or escape compliance.</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px"><label class="field">Connection type<select id="mbl_connection_type"><option>Pedestrian access</option><option>Vehicle access</option><option>Vertical access — stair/lift</option><option>Service access</option><option>Other</option></select></label><label class="field">From zone<select id="mbl_connection_from"></select></label><label class="field">To zone<select id="mbl_connection_to"></select></label></div><button id="mbl_add_connection" type="button" class="fullbtn">Add access connection</button><div id="mbl_connections" style="font-size:12px;margin:8px 0"></div><h3>Ramp geometry calculator</h3><p class="small">Enter surveyed or design level elevations and the proposed horizontal run and clear width. The calculator reports geometry only; it does not decide whether a ramp meets any authority or accessibility requirement.</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px"><label class="field">Upper level elevation (m)<input id="mbl_ramp_upper" type="number" step="0.01" placeholder="e.g. 0.00"></label><label class="field">Lower level elevation (m)<input id="mbl_ramp_lower" type="number" step="0.01" placeholder="e.g. -3.00"></label><label class="field">Horizontal run (m)<input id="mbl_ramp_run" type="number" min="0.01" step="0.01" placeholder="e.g. 30.00"></label><label class="field">Clear width (m)<input id="mbl_ramp_width" type="number" min="0.01" step="0.01" placeholder="e.g. 3.50"></label><label class="field">Landing start stations (m, comma-separated)<input id="mbl_ramp_landings" type="text" placeholder="e.g. 10, 20"></label><label class="field">Each landing length (m)<input id="mbl_ramp_landing_length" type="number" min="0" step="0.01" value="0"></label></div><button id="mbl_ramp_calculate" type="button" class="fullbtn">Calculate ramp geometry</button><div id="mbl_ramp_result" style="font-size:12px;margin:8px 0" aria-live="polite">No ramp geometry calculated.</div><div style="display:flex;gap:8px;flex-wrap:wrap"><button id="mbl_preview" type="button" class="fullbtn primary">Generate concept plan</button><button id="mbl_attach" type="button" class="fullbtn" disabled>Attach plan to drawing package</button><button id="mbl_export" type="button" class="fullbtn" disabled>Export layout JSON</button></div><div id="mbl_status" aria-live="polite" style="margin:10px 0;font-size:12px"></div><div id="mbl_preview_area" style="background:#e8edf3;overflow:auto"></div><p style="padding:10px;background:#fff3cd;border:1px solid #e5c56b;border-radius:8px;font-size:12px"><strong>Engineering boundary:</strong> This concept layout does not determine parking standards, ramp slopes, column grids, wall thicknesses, fire escape compliance, ventilation, drainage or structural design. Have the architect and relevant engineers verify all dimensions and authority requirements.</p></section>';
      document.body.appendChild(modal);
      $("mbl_close").addEventListener("click",()=>modal.remove());
      const zones=[];
      const connections=[];
      let rampGeometry=null;
      function renderConnections(){
        const opts=zones.map((z,i)=>'<option value="'+i+'">'+esc(z.name||z.type)+' (#'+(i+1)+')</option>').join("");
        $("mbl_connection_from").innerHTML=opts; $("mbl_connection_to").innerHTML=opts;
        $("mbl_connections").innerHTML=connections.length?connections.map((c,i)=>'<div style="padding:5px;border-bottom:1px solid #dbe2ea">'+esc(c.type)+' · '+esc(zones[c.from].name||zones[c.from].type)+' → '+esc(zones[c.to].name||zones[c.to].type)+' <button type="button" data-remove-connection="'+i+'">Remove</button></div>').join(""):"No access connections added.";
        $("mbl_connections").querySelectorAll("[data-remove-connection]").forEach(b=>b.addEventListener("click",()=>{connections.splice(Number(b.dataset.removeConnection),1);renderConnections();}));
      }
      function renderZones(){ $("mbl_zones").innerHTML=zones.length?zones.map((z,i)=>'<div style="padding:5px;border-bottom:1px solid #dbe2ea">'+esc(z.name||z.type)+' · '+z.x+', '+z.y+' · '+z.length+' × '+z.width+' m <button type="button" data-remove="'+i+'">Remove</button></div>').join(""):"No zones added yet."; $("mbl_zones").querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>{const index=Number(b.dataset.remove);zones.splice(index,1);for(let j=connections.length-1;j>=0;j--){if(connections[j].from===index||connections[j].to===index)connections.splice(j,1);else{if(connections[j].from>index)connections[j].from--;if(connections[j].to>index)connections[j].to--;}}renderZones();renderConnections();}));renderConnections(); }
      $("mbl_ramp_calculate").addEventListener("click",()=>{try{const stationText=$("mbl_ramp_landings").value.trim(),stations=stationText?stationText.split(",").map(x=>x.trim()):[];rampGeometry=calculateRampGeometry($("mbl_ramp_upper").value,$("mbl_ramp_lower").value,$("mbl_ramp_run").value,$("mbl_ramp_width").value,stations,$("mbl_ramp_landing_length").value);$("mbl_ramp_result").innerHTML='<strong>Calculated geometry (not a compliance check)</strong><br>Vertical rise: '+rampGeometry.verticalRise.toFixed(2)+' m<br>Horizontal run: '+rampGeometry.horizontalRun.toFixed(2)+' m<br>Gradient: '+rampGeometry.gradientPercent.toFixed(2)+'%<br>Ratio: 1 : '+rampGeometry.ratioRunToRise.toFixed(2)+'<br>Sloping length: '+rampGeometry.slopingLength.toFixed(2)+' m<br>Plan area: '+rampGeometry.planArea.toFixed(2)+' m²';$("mbl_ramp_result").innerHTML+='<div style="overflow:auto;margin-top:8px">'+generateRampProfile(rampGeometry)+'</div>';$("mbl_status").textContent="Ramp geometry and profile generated. Review inputs and engineering limitations."; }catch(e){rampGeometry=null;$("mbl_ramp_result").textContent=e.message;$("mbl_status").textContent=e.message;}});
      $("mbl_add_connection").addEventListener("click",()=>{try{const c={type:$("mbl_connection_type").value,from:Number($("mbl_connection_from").value),to:Number($("mbl_connection_to").value)};validateConnections(zones,connections.concat([c]));connections.push(c);renderConnections();$("mbl_status").textContent="Access connection added. Review the dashed link in the generated plan."; }catch(e){$("mbl_status").textContent=e.message;}});
      $("mbl_add").addEventListener("click",()=>{const z={type:$("mbl_type").value,name:$("mbl_name").value.trim(),x:Number($("mbl_x").value),y:Number($("mbl_y").value),length:Number($("mbl_zl").value),width:Number($("mbl_zw").value)};try{const model=window.moncadProjectModel||{dimensions:{}};validate(model,{level:$("mbl_level").value,length:$("mbl_length").value,width:$("mbl_width").value,zones:zones.concat([z])});zones.push(z);renderZones();$("mbl_status").textContent="Zone added. Generate the concept plan to review the geometry."; }catch(e){$("mbl_status").textContent=e.message;}});
      $("mbl_preview").addEventListener("click",()=>{try{const model=window.moncadProjectModel,layout={level:$("mbl_level").value,length:$("mbl_length").value,width:$("mbl_width").value,zones:zones.slice(),connections:connections.slice(),ramp:rampGeometry,rampProfileSvg:rampGeometry?generateRampProfile(rampGeometry):null};const svg=generatePlan(model,layout);window.moncadBasementLayout={...layout,zones:zones.slice(),connections:connections.slice(),svg:svg,status:"CONCEPT ONLY — NOT FOR CONSTRUCTION"};$("mbl_preview_area").innerHTML=svg;$("mbl_attach").disabled=false;$("mbl_export").disabled=false;$("mbl_status").textContent="Concept plan generated. Review footprint, coordinates and zones. Nothing has been attached yet."; }catch(e){$("mbl_status").textContent=e.message;}});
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
    const twoZoneLayout={...layout,zones:[{type:"Staircase zone",x:1,y:1,length:2,width:2},{type:"Circulation",x:5,y:1,length:2,width:2}]};
    const linkedSvg=generatePlan(model,{...twoZoneLayout,connections:[{type:"Pedestrian access",from:0,to:1}]});
    const ramp=calculateRampGeometry(0,-3,30,3.5);
    const rampWithLandings=calculateRampGeometry(0,-3,30,3.5,[10,20],2),rampProfile=generateRampProfile(rampWithLandings);
    let rejectsOverlappingLandings=false;try{calculateRampGeometry(0,-3,30,3.5,[10,11],2);}catch(e){rejectsOverlappingLandings=true;}
    let rejectsLandingOutsideRun=false;try{calculateRampGeometry(0,-3,30,3.5,[29],2);}catch(e){rejectsLandingOutsideRun=true;}
    let rejectsInvalidRamp=false;try{calculateRampGeometry(0,-3,0,3.5);}catch(e){rejectsInvalidRamp=true;}
    let rejectsWrongLevelOrder=false;try{calculateRampGeometry(-3,0,30,3.5);}catch(e){rejectsWrongLevelOrder=true;}
    let rejectsMissingRampInput=false;try{calculateRampGeometry(0,-3,"",3.5);}catch(e){rejectsMissingRampInput=true;}
    let rejectsBadConnection=false;try{generatePlan(model,{...twoZoneLayout,connections:[{type:"Vehicle access",from:0,to:3}]});}catch(e){rejectsBadConnection=true;}
    let rejectsOutside=false;try{generatePlan(model,{...layout,zones:[{x:9,y:1,length:2,width:2}]});}catch(e){rejectsOutside=true;}
    let rejectsMissing=false;try{generatePlan(model,{level:1,length:0,width:8,zones:[]});}catch(e){rejectsMissing=true;}
    return [{name:"Creates vector basement plan from user-entered footprint and zone geometry",passed:svg.includes("BASEMENT LEVEL 1")&&svg.includes("3.00 × 2.00 m")},{name:"Adds overall footprint dimensions and a zone schedule with coordinate references",passed:svg.includes("ZONE SCHEDULE")&&svg.includes("10.00 m")&&svg.includes("Z1")&&svg.includes("(1.00, 1.00)")},{name:"Rejects zones outside the entered footprint",passed:rejectsOutside},{name:"Rejects missing or zero footprint dimensions",passed:rejectsMissing},{name:"Flags overlapping zones for user review without inventing a layout",passed:overlapSvg.includes("overlapping zone pair(s) detected")},{name:"Draws user-defined access links and rejects invalid zone references",passed:linkedSvg.includes("dashed amber lines")&&rejectsBadConnection},{name:"Calculates ramp rise, gradient, ratio, sloping length and plan area",passed:Math.abs(ramp.gradientPercent-10)<1e-9&&Math.abs(ramp.ratioRunToRise-10)<1e-9&&Math.abs(ramp.slopingLength-Math.sqrt(909))<1e-9&&Math.abs(ramp.planArea-105)<1e-9},{name:"Rejects zero ramp run and reversed level order",passed:rejectsInvalidRamp&&rejectsWrongLevelOrder},{name:"Rejects missing ramp inputs",passed:rejectsMissingRampInput},{name:"Builds a longitudinal ramp profile with two user-defined flat landings",passed:rampWithLandings.landingCount===2&&rampWithLandings.segments.filter(x=>x.type==="landing").length===2&&rampProfile.includes("LONGITUDINAL PROFILE")&&rampProfile.includes("LANDING 2.00 m")},{name:"Rejects overlapping and out-of-run landings",passed:rejectsOverlappingLandings&&rejectsLandingOutsideRun}];
  }
  function install(){const zone=$("moncadZoneTools");if(!zone||$("moncadBasementLayoutButton"))return;const b=document.createElement("button");b.id="moncadBasementLayoutButton";b.type="button";b.className="fullbtn primary";b.textContent="Basement Floor Plan Geometry";const p=document.createElement("p");p.className="small";p.textContent="Create a dimensioned concept layout with user-defined basement zones.";zone.appendChild(b);zone.appendChild(p);b.addEventListener("click",open);}
  window.MoncadBasementLayout={generatePlan,generateRampProfile,validate,validateConnections,findZoneOverlaps,calculateRampGeometry,selfTest,open};
  console.info("MONCAD basement layout tests:",selfTest());
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",install);else install();
})();