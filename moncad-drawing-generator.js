/* MONCAD automatic architectural drawing package — first geometry-driven milestone.
 * Generates vector SVG sheets only from supplied project dimensions and room geometry.
 * It deliberately marks structural and MEP sheets as pending when approved inputs are absent.
 */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const finite = v => Number.isFinite(Number(v));
  const esc = v => String(v == null ? "" : v).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  function validate(model) {
    if (!model || !model.dimensions || !Array.isArray(model.floors) || !model.floors.length) {
      throw new Error("Generate and approve a Smart Builder project model first.");
    }
    const d = model.dimensions;
    ["length","width","wallHeight"].forEach(k => {
      if (!finite(d[k]) || Number(d[k]) <= 0) throw new Error("Project model is missing a valid " + k + ".");
    });
    const rooms = model.floors[0].rooms || [];
    if (!rooms.length) throw new Error("The ground floor has no room geometry.");
    rooms.forEach((r, i) => {
      if (![r.x,r.y,r.length,r.width].every(finite) || Number(r.length) <= 0 || Number(r.width) <= 0) {
        throw new Error("Room " + (i + 1) + " has incomplete geometry.");
      }
    });
    return {d:d, floor:model.floors[0], rooms:rooms};
  }
  function svgSheet(title, subtitle, body, width, height) {
    const safeTitle = esc(title), safeSub = esc(subtitle);
    return '<svg xmlns="' + NS + '" width="1189mm" height="841mm" viewBox="0 0 1189 841">' +
      '<rect width="1189" height="841" fill="#fff"/>' +
      '<g fill="none" stroke="#172944" stroke-width="1.2"><rect x="18" y="18" width="1153" height="805"/></g>' +
      '<text x="35" y="48" font-family="Arial" font-size="18" font-weight="bold" fill="#172944">' + safeTitle + '</text>' +
      '<text x="35" y="68" font-family="Arial" font-size="10" fill="#52647a">' + safeSub + '</text>' +
      body +
      '<g fill="none" stroke="#172944" stroke-width="1"><rect x="820" y="760" width="351" height="63"/></g>' +
      '<g font-family="Arial" fill="#172944"><text x="832" y="779" font-size="11" font-weight="bold">MONCAD · AUTOMATIC DESIGN PACKAGE</text>' +
      '<text x="832" y="796" font-size="9">' + safeTitle + ' · ' + new Date().toISOString().slice(0,10) + '</text>' +
      '<text x="832" y="812" font-size="8">PRELIMINARY — verify dimensions and project inputs before construction</text></g></svg>';
  }
  function floorPlan(v) {
    const d=v.d, rooms=v.rooms, scale=Math.min(650/d.length,430/d.width);
    const ox=260, oy=155, x0=ox, y0=oy;
    let body='<g transform="translate('+x0+' '+y0+') scale('+scale+')">';
    body+='<rect x="0" y="0" width="'+d.length+'" height="'+d.width+'" fill="none" stroke="#172944" stroke-width="'+(Math.max(.025,d.externalWallThickness||.15))+'" />';
    rooms.forEach(r => {
      body+='<rect x="'+r.x+'" y="'+r.y+'" width="'+r.length+'" height="'+r.width+'" fill="#eef2f6" stroke="#31577d" stroke-width=".045"/>';
      body+='<text x="'+(r.x+r.length/2)+'" y="'+(r.y+r.width/2)+'" text-anchor="middle" font-family="Arial" font-size="'+Math.max(.13,Math.min(.25,r.length/15))+'" fill="#172944">'+esc(r.name)+'</text>';
      body+='<text x="'+(r.x+r.length/2)+'" y="'+(r.y+r.width/2+.22)+'" text-anchor="middle" font-family="Arial" font-size=".13" fill="#52647a">'+Number(r.length).toFixed(2)+' × '+Number(r.width).toFixed(2)+' m</text>';
    });
    body+='</g><g font-family="Arial" fill="#172944" font-size="12"><text x="260" y="130">N ↑  '+esc(v.model.northOrientation||"North orientation not set")+'</text></g>';
    return svgSheet("GROUND FLOOR PLAN","Building envelope and room geometry generated from the approved Smart Builder model. Openings and wall construction details require drawing coordination.",body,1189,841);
  }
  function elevation(v, side) {
    const d=v.d, horizontal=(side==="Front"||side==="Rear"), span=horizontal?d.length:d.width;
    const scale=Math.min(650/span,360/d.wallHeight), w=span*scale, h=d.wallHeight*scale, x=(1189-w)/2, y=600-h;
    const sideKey={Front:"south",Rear:"north",Left:"west",Right:"east"}[side];
    const bodyParts=[];
    bodyParts.push('<g fill="none" stroke="#172944" stroke-width="2"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>' +
      '<line x1="'+(x-18)+'" y1="'+(y+h+8)+'" x2="'+(x+w+18)+'" y2="'+(y+h+8)+'" stroke-width="1"/>' +
      '<line x1="'+(x-18)+'" y1="'+(y-12)+'" x2="'+(x+w+18)+'" y2="'+(y-12)+'" stroke="#8b9aad" stroke-dasharray="5 4" stroke-width="1"/></g>');
    const margin=(Number(d.externalWallThickness)||0)/2;
    const openings=[];
    v.rooms.forEach(room=>{
      const list=Array.isArray(room.openings)?room.openings:[];
      const onFacade=sideKey==="south"?Math.abs(room.y+room.width-(d.width-2*margin))<0.03:
        sideKey==="north"?Math.abs(room.y)<0.03:
        sideKey==="east"?Math.abs(room.x+room.length-(d.length-2*margin))<0.03:
        Math.abs(room.x)<0.03;
      if(!onFacade)return;
      list.filter(o=>o.side===sideKey).forEach(o=>{
        const along=(horizontal?room.x+room.length/2:room.y+room.width/2)+margin;
        openings.push({type:o.type,style:o.style,purpose:o.purpose||"",center:along,width:Number(o.width),height:Number(o.height),sill:Number(o.sillHeight)||0});
      });
    });
    openings.forEach(o=>{
      if(!Number.isFinite(o.center)||!Number.isFinite(o.width)||!Number.isFinite(o.height)||o.width<=0||o.height<=0)return;
      const centerX=x+o.center*scale;
      const centerY=y+h-(o.sill+o.height/2)*scale;
      const ww=o.width*scale, hh=o.height*scale;
      const left=centerX-ww/2;
      const top=centerY-hh/2;
      const color=o.type==="door"?"#dce5ed":"#d9edf5";
      bodyParts.push('<g><rect x="'+left+'" y="'+top+'" width="'+ww+'" height="'+hh+'" fill="'+color+'" stroke="#172944" stroke-width="1.5"/>');
      if(o.type==="window"){
        bodyParts.push('<line x1="'+(left+ww/2)+'" y1="'+top+'" x2="'+(left+ww/2)+'" y2="'+(top+hh)+'" stroke="#31577d" stroke-width="1"/>');
        bodyParts.push('<line x1="'+left+'" y1="'+(top+hh/2)+'" x2="'+(left+ww)+'" y2="'+(top+hh/2)+'" stroke="#31577d" stroke-width="1"/>');
      } else {
        bodyParts.push('<line x1="'+left+'" y1="'+(top+hh)+'" x2="'+(left+ww)+'" y2="'+top+'" stroke="#31577d" stroke-width="1"/>');
      }
      bodyParts.push('</g>');
      if(o.purpose==="main-entrance"||o.purpose==="back-door"||o.purpose==="service-door"){
        const tag=o.purpose==="main-entrance"?"MAIN ENTRANCE":o.purpose==="back-door"?"BACK DOOR / EXIT":"SERVICE ENTRANCE";
        bodyParts.push('<text x="'+centerX+'" y="'+(top+hh+14)+'" text-anchor="middle" font-family="Arial" font-size="9" fill="#9b3c2d">'+tag+'</text>');
      }
    });
    bodyParts.push('<g font-family="Arial" font-size="12" fill="#172944"><text x="'+(x+w/2)+'" y="'+(y-30)+'" text-anchor="middle">'+esc(side.toUpperCase())+' ELEVATION</text>' +
      '<text x="'+(x+w/2)+'" y="'+(y+h+34)+'" text-anchor="middle">Overall width: '+Number(span).toFixed(2)+' m</text>' +
      '<text x="'+(x+w+30)+'" y="'+(y+h/2)+'">Height: '+Number(d.wallHeight).toFixed(2)+' m</text></g>');
    if(!openings.length)bodyParts.push('<text x="260" y="700" font-family="Arial" font-size="11" fill="#9b3c2d">No verified openings were linked to this exterior face. Check room placement and opening sides.</text>');
    bodyParts.push('<text x="260" y="724" font-family="Arial" font-size="10" fill="#9b3c2d">Facade materials, lintels, sill details and structural verification remain pending.</text>');
    return svgSheet(side.toUpperCase()+" ELEVATION","Exterior openings are projected from the room schedule where the room is adjacent to the corresponding building face.",bodyParts.join(""),1189,841);
  }
  function roof(v) {
    const d=v.d, scale=Math.min(650/d.length,430/d.width), w=d.length*scale, h=d.width*scale, x=(1189-w)/2, y=160;
    const body='<g fill="#f4f6f8" stroke="#172944" stroke-width="2"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/></g>' +
      '<g font-family="Arial" font-size="12" fill="#172944"><text x="'+(x+w/2)+'" y="'+(y+h/2)+'" text-anchor="middle">ROOF TYPE: '+esc(v.model.roofType||"Not specified")+'</text>' +
      '<text x="'+(x+w/2)+'" y="'+(y+h+28)+'" text-anchor="middle">'+Number(d.length).toFixed(2)+' m</text><text x="'+(x+w+20)+'" y="'+(y+h/2)+'">'+Number(d.width).toFixed(2)+' m</text></g>' +
      '<text x="260" y="700" font-family="Arial" font-size="11" fill="#9b3c2d">Roof slopes, drainage, structural members and penetrations require roof specifications.</text>';
    return svgSheet("ROOF PLAN","Building footprint projection. Roof construction geometry is pending verified roof design inputs.",body,1189,841);
  }
  function section(v) {
    const d=v.d, scale=Math.min(650/d.length,340/d.wallHeight), w=d.length*scale, h=d.wallHeight*scale, x=(1189-w)/2, y=590-h;
    const body='<g fill="none" stroke="#172944" stroke-width="2"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/><line x1="'+(x-20)+'" y1="'+(y+h)+'" x2="'+(x+w+20)+'" y2="'+(y+h)+'" stroke-width="3"/></g>' +
      '<g font-family="Arial" font-size="12" fill="#172944"><text x="'+(x+w/2)+'" y="'+(y-24)+'" text-anchor="middle">SECTION A–A · ENVELOPE ONLY</text><text x="'+(x+w+28)+'" y="'+(y+h/2)+'">Wall height '+Number(d.wallHeight).toFixed(2)+' m</text><text x="'+(x+w/2)+'" y="'+(y+h+30)+'" text-anchor="middle">Building length '+Number(d.length).toFixed(2)+' m</text></g>' +
      '<text x="260" y="700" font-family="Arial" font-size="11" fill="#9b3c2d">Slab, footing, beam and reinforcement details are excluded until approved structural specifications are supplied.</text>';
    return svgSheet("BUILDING SECTION A–A","Schematic section from entered envelope dimensions; not a structural section.",body,1189,841);
  }
  function basementCoordinationSection(v, intake) {
    const p=intake && intake.project ? intake.project : {};
    const levels=Math.max(0,Math.floor(Number(p.basements)||0));
    if(!levels)return null;
    const above=Math.max(1,Math.floor(Number(p.floors)||1));
    const total=above+levels, boxH=300/total, centerX=594, boxW=300;
    let body='<g stroke="#172944" stroke-width="2" fill="none">';
    const groundY=430;
    body+='<line x1="170" y1="'+groundY+'" x2="1015" y2="'+groundY+'" stroke="#7b8794" stroke-dasharray="8 5"/>';
    body+='<text x="180" y="'+(groundY-12)+'" font-family="Arial" font-size="12" fill="#172944">GROUND LEVEL (reference line only)</text>';
    for(let i=0;i<above;i++){
      const y=groundY-(i+1)*boxH;
      body+='<rect x="'+(centerX-boxW/2)+'" y="'+y+'" width="'+boxW+'" height="'+boxH+'" fill="#eef2f6"/>';
      body+='<text x="'+centerX+'" y="'+(y+boxH/2+4)+'" text-anchor="middle" font-family="Arial" font-size="11" fill="#172944">ABOVE-GROUND LEVEL '+(above-i)+'</text>';
    }
    for(let i=0;i<levels;i++){
      const y=groundY+(i+1)*boxH;
      body+='<rect x="'+(centerX-boxW/2)+'" y="'+y+'" width="'+boxW+'" height="'+boxH+'" fill="#fff1dc" stroke="#9b6330"/>';
      body+='<text x="'+centerX+'" y="'+(y+boxH/2+4)+'" text-anchor="middle" font-family="Arial" font-size="11" fill="#75451f">BASEMENT LEVEL '+(i+1)+'</text>';
    }
    const bottom=groundY+levels*boxH;
    body+='<line x1="'+(centerX-boxW/2-18)+'" y1="'+(groundY-8)+'" x2="'+(centerX-boxW/2-18)+'" y2="'+(bottom+8)+'" stroke="#9b6330" stroke-width="4"/>';
    body+='<line x1="'+(centerX+boxW/2+18)+'" y1="'+(groundY-8)+'" x2="'+(centerX+boxW/2+18)+'" y2="'+(bottom+8)+'" stroke="#9b6330" stroke-width="4"/>';
    body+='<line x1="'+(centerX-boxW/2-28)+'" y1="'+(bottom+8)+'" x2="'+(centerX+boxW/2+28)+'" y2="'+(bottom+8)+'" stroke="#9b6330" stroke-width="4"/>';
    body+='</g>';
    const depth=p.excavationDepthM?'<text x="180" y="735" font-family="Arial" font-size="11" fill="#75451f">User-entered excavation depth: '+esc(p.excavationDepthM)+' m (recorded input only; not a design dimension)</text>':'<text x="180" y="735" font-family="Arial" font-size="11" fill="#75451f">Excavation depth not supplied; vertical geometry is schematic only</text>';
    body+='<text x="180" y="690" font-family="Arial" font-size="12" fill="#9b3c2d">SCHEMATIC COORDINATION SECTION — NOT TO SCALE</text>'+depth;
    body+='<text x="180" y="758" font-family="Arial" font-size="10" fill="#9b3c2d">Retaining wall, raft/footings, slab thickness, reinforcement, waterproofing and groundwater design are not represented or approved.</text>';
    return svgSheet("BASEMENT COORDINATION SECTION","Based on explicitly attached project intake; level diagram only, not a structural section.",body,1189,841);
  }
  function generate(model, foundationIntake) {
    const v=validate(model); v.model=model;
    const intake=foundationIntake || window.moncadFoundationBasementDrawingIntake || null;
    const sheets=[
      {id:"floor-plan",name:"Ground Floor Plan",status:"Generated",svg:floorPlan(v)},
      {id:"roof-plan",name:"Roof Plan",status:"Preliminary",svg:roof(v)},
      {id:"front-elevation",name:"Front Elevation",status:"Envelope generated; openings pending",svg:elevation(v,"Front")},
      {id:"rear-elevation",name:"Rear Elevation",status:"Envelope generated; openings pending",svg:elevation(v,"Rear")},
      {id:"left-elevation",name:"Left Elevation",status:"Envelope generated; openings pending",svg:elevation(v,"Left")},
      {id:"right-elevation",name:"Right Elevation",status:"Envelope generated; openings pending",svg:elevation(v,"Right")},
      {id:"section-aa",name:"Section A–A",status:"Schematic only",svg:section(v)},
      {id:"foundation-plan",name:"Foundation Plan",status:"Pending approved structural design",svg:null},
      {id:"electrical-layout",name:"Electrical Layout",status:"Pending electrical design inputs",svg:null},
      {id:"plumbing-layout",name:"Plumbing Layout",status:"Pending plumbing design inputs",svg:null},
      {id:"site-plan",name:"Site Plan",status:"Pending site boundary and levels",svg:null}
    ];
    if(intake && intake.project && Number(intake.project.basements)>0) {
      sheets.push({id:"basement-coordination-section",name:"Basement Coordination Section",status:"Schematic level coordination only — not to scale",svg:basementCoordinationSection(v,intake)});
    }
    const basementLayout=window.moncadBasementLayout;
    if(basementLayout && basementLayout.attached===true && typeof basementLayout.svg==="string" && basementLayout.svg.includes("<svg")) {
      sheets.push({id:"basement-floor-plan",name:"Basement Level "+Number(basementLayout.level)+" Floor Plan",status:"User-dimensioned concept geometry only — not for construction",svg:basementLayout.svg});
    }
    if(basementLayout && basementLayout.attached===true && typeof basementLayout.rampProfileSvg==="string" && basementLayout.rampProfileSvg.includes("<svg")) {
      sheets.push({id:"basement-ramp-profile",name:"Basement Ramp Longitudinal Profile",status:"User-entered ramp and landing geometry only — not for construction",svg:basementLayout.rampProfileSvg});
    }
    return {schemaVersion:1,projectName:model.projectName||"MONCAD Project",generatedAt:new Date().toISOString(),sourceModelStatus:model.modelStatus||"unknown",foundationBasementIntakeAttached:!!intake,sheets:sheets,validationNotes:["Generated sheets are preliminary coordination drawings, not construction approval.","Foundation and reinforcement drawings require approved structural design inputs.","Basement coordination section, when present, is a level diagram only and is not a structural section.","Basement floor plan, when attached, contains only user-entered concept zones and is not an engineered or code-checked layout.","Electrical and plumbing layouts require routes, fixtures, loads and schedules.","Facade openings are not inferred until explicit opening coordinates are linked to the model."]};
  }
  function runSelfTests() {
    const model={projectName:"Test",modelStatus:"approved",dimensions:{length:10,width:10,wallHeight:2.8,externalWallThickness:.15},roofType:"Flat",floors:[{rooms:[{name:"Living",x:0,y:0,length:5,width:4},{name:"Kitchen",x:5,y:0,length:3,width:3}]}]};
    const p=generate(model);
    const expected=["floor-plan","roof-plan","front-elevation","rear-elevation","left-elevation","right-elevation","section-aa","foundation-plan","electrical-layout","plumbing-layout","site-plan"];
    const pass=p.sheets.length===expected.length&&expected.every((id,i)=>p.sheets[i].id===id)&&p.sheets.filter(s=>s.svg).length===7&&p.sheets.filter(s=>!s.svg).length===4;
    const facadeModel={projectName:"Facade Test",dimensions:{length:10,width:10,wallHeight:2.8,externalWallThickness:.15},floors:[{rooms:[{name:"Front Room",x:0,y:0,length:4,width:4,openings:[{type:"window",style:"sliding",side:"north",width:1.2,height:1.0,sillHeight:.9}]},{name:"Rear Room",x:0,y:6.55,length:4,width:3.3,openings:[{type:"door",style:"single",side:"south",width:.9,height:2.1,sillHeight:0}]}]}]};
    const facade=generate(facadeModel);
    const rearSvg=facade.sheets.find(s=>s.id==="rear-elevation").svg;
    const frontSvg=facade.sheets.find(s=>s.id==="front-elevation").svg;
    const openingProjection=!!rearSvg&&!!frontSvg&&rearSvg.includes('fill="#d9edf5"')&&frontSvg.includes('fill="#dce5ed"');
    const intake={status:"PRELIMINARY",project:{floors:"5",basements:"2",excavationDepthM:"6.2"}};
    const basementPack=generate(model,intake);
    const basementSheet=basementPack.sheets.find(s=>s.id==="basement-coordination-section");
    const basementIntegration=!!basementSheet&&basementSheet.svg.includes("BASEMENT LEVEL 2")&&basementSheet.svg.includes("6.2 m")&&basementPack.foundationBasementIntakeAttached===true;
    const previousBasementLayout=window.moncadBasementLayout;
    window.moncadBasementLayout={attached:true,level:1,svg:'<svg><text>ZONE SCHEDULE · 10.00 m · Z1</text></svg>'};
    const basementFloorPack=generate(model);
    const basementFloorSheet=basementFloorPack.sheets.find(s=>s.id==="basement-floor-plan");
    const basementFloorIntegration=!!basementFloorSheet&&basementFloorSheet.svg.includes("ZONE SCHEDULE")&&basementFloorSheet.status.includes("not for construction");
    window.moncadBasementLayout={attached:true,level:1,svg:'<svg><text>ZONE SCHEDULE · 10.00 m · Z1</text></svg>',rampProfileSvg:'<svg><text>BASEMENT RAMP — LONGITUDINAL PROFILE</text></svg>'};
    const rampPack=generate(model),rampSheet=rampPack.sheets.find(s=>s.id==="basement-ramp-profile");
    const rampProfileIntegration=!!rampSheet&&rampSheet.svg.includes("LONGITUDINAL PROFILE")&&rampSheet.status.includes("not for construction");
    if(previousBasementLayout===undefined) delete window.moncadBasementLayout; else window.moncadBasementLayout=previousBasementLayout;
    let invalid=false;try{generate({});}catch(e){invalid=true;}
    const tests=[{name:"Creates seven geometry-based architectural SVG sheets and four guarded pending sheets",passed:pass},{name:"Projects exterior door and window geometry into corresponding elevations",passed:openingProjection},{name:"Adds a clearly labelled basement coordination sheet from attached intake",passed:basementIntegration},{name:"Includes the explicitly attached basement floor plan in the drawing package",passed:basementFloorIntegration},{name:"Includes the attached ramp longitudinal profile as a separate drawing sheet",passed:rampProfileIntegration},{name:"Rejects incomplete project models",passed:invalid}];
    return {passed:tests.filter(t=>t.passed).length,failed:tests.filter(t=>!t.passed).length,tests:tests};
  }
  window.MoncadDrawingGenerator={generate:generate,runSelfTests:runSelfTests};
  function installUI(){
    const zone=document.getElementById("moncadZoneTools");
    if(!zone||document.getElementById("moncadGenerateDrawingPackage"))return;
    const button=document.createElement("button");button.type="button";button.id="moncadGenerateDrawingPackage";button.className="fullbtn primary";button.textContent="Generate Automatic Drawing Package";
    const note=document.createElement("p");note.className="small";note.textContent="Create vector drawing sheets from the current approved project model. Structural and MEP sheets remain flagged until their design inputs are supplied.";
    zone.appendChild(button);zone.appendChild(note);
    button.addEventListener("click",function(){
      try{
        const model=window.moncadProjectModel;
        if(!model||model.modelStatus!=="approved")throw new Error("Please generate, review and approve the Smart Builder floor-plan proposal first.");
        const pack=generate(model);window.moncadDrawingPackage=pack;
        let modal=document.getElementById("moncadDrawingPackageModal");
        if(!modal){modal=document.createElement("div");modal.id="moncadDrawingPackageModal";modal.style.cssText="position:fixed;inset:0;z-index:10060;background:#071327dd;display:flex;align-items:center;justify-content:center;padding:14px;";
          modal.innerHTML='<div style="background:#f8fafc;color:#172337;width:min(1000px,100%);max-height:94vh;overflow:auto;border:1px solid #c9a45c;border-radius:10px;padding:18px"><div style="display:flex;justify-content:space-between;gap:12px;align-items:center"><h2 style="margin:0">Automatic Drawing Package</h2><button id="moncadCloseDrawingPackage" type="button">Close</button></div><p id="moncadDrawingPackageSummary" class="small"></p><div id="moncadDrawingPackageSheets"></div><p class="small" style="margin-top:12px">SVG sheets are vector drawings. PDF/print sheet layout and detailed opening coordination are the next integration stage. Do not use these preliminary sheets for construction approval.</p></div>';
          document.body.appendChild(modal);modal.querySelector("#moncadCloseDrawingPackage").addEventListener("click",()=>modal.remove());
        }
        modal.style.display="flex";
        modal.querySelector("#moncadDrawingPackageSummary").textContent=pack.projectName+" · "+pack.sheets.length+" requested sheets · "+pack.sheets.filter(s=>s.svg).length+" generated · "+pack.sheets.filter(s=>!s.svg).length+" awaiting required design inputs.";
        const list=modal.querySelector("#moncadDrawingPackageSheets");list.innerHTML="";
        pack.sheets.forEach(sheet=>{
          const row=document.createElement("div");row.style.cssText="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px;border-bottom:1px solid #dbe2ea;font-size:13px";
          const label=document.createElement("div");label.innerHTML="<strong>"+esc(sheet.name)+"</strong><div style='font-size:11px;color:#64748b'>"+esc(sheet.status)+"</div>";row.appendChild(label);
          if(sheet.svg){const a=document.createElement("a");a.textContent="Download SVG";a.href=URL.createObjectURL(new Blob([sheet.svg],{type:"image/svg+xml"}));a.download="MONCAD-"+sheet.id+".svg";a.style.cssText="color:#172944;font-weight:bold;white-space:nowrap";row.appendChild(a);}
          list.appendChild(row);
        });
        setStatus("Automatic drawing package generated. Review preliminary sheets and pending design inputs.");
      }catch(e){setStatus(e.message);alert(e.message);}
    });
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",installUI);else installUI();
  const tests=runSelfTests();
  console.info("MONCAD drawing generator tests:",tests);
})();
