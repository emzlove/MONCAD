/* MONCAD project material price library.
   Uses the existing price-library modal and its form controls.
   Project overrides are stored in this browser's localStorage; they are not
   verified market prices or a shared company price database.
   Kept at the original editor script position to preserve initialization order.
*/
(function(){
 "use strict";
 var modal=document.getElementById("moncadPriceLibraryModal");
 if(!modal)return;
 var country=document.getElementById("mplCountry"),currency=document.getElementById("mplCurrency"),search=document.getElementById("mplSearch"),rows=document.getElementById("mplRows"),status=document.getElementById("mplStatus");
 var countryCurrency={BH:"BHD",PH:"PHP",SA:"SAR",AE:"AED",US:"USD",GB:"GBP",IN:"INR",CA:"CAD",AU:"AUD",EU:"EUR",JP:"JPY",SG:"SGD"};
 var catalogue=[
  ["Site preparation","Excavation and fill material","m³"],["Concrete","Cement","bag"],["Concrete","Ready-mix concrete","m³"],["Concrete","Washed sand","m³"],["Concrete","Crushed aggregate","m³"],["Concrete","Gravel","m³"],
  ["Masonry","Concrete hollow block","piece"],["Masonry","AAC block","piece"],["Masonry","Clay brick","piece"],["Reinforcement","Reinforcing steel bar","kg"],["Reinforcement","Binding / tie wire","kg"],["Reinforcement","Rebar spacer / cover block","piece"],
  ["Formwork","Plywood formwork sheet","sheet"],["Formwork","Timber / formwork lumber","m³"],["Formwork","Common nails","kg"],["Formwork","Concrete nails","kg"],["Fixings","Wood screws","box"],["Fixings","Bolts, nuts and washers","set"],
  ["Floor finishes","Ceramic floor tile","m²"],["Floor finishes","Porcelain tile","m²"],["Floor finishes","Tile adhesive","bag"],["Floor finishes","Tile grout","kg"],["Wall finishes","Cement plaster / mortar","bag"],["Painting","Interior paint","L"],["Painting","Exterior paint","L"],
  ["Waterproofing","Waterproofing membrane","m²"],["Plumbing","PVC pipe","m"],["Plumbing","PPR pipe","m"],["Plumbing","Pipe fittings","piece"],["Electrical","Electrical cable","m"],["Electrical","PVC electrical conduit","m"],["Electrical","Switch / socket outlet","piece"],
  ["HVAC","Ductwork","m²"],["Metalwork","Structural steel section","kg"],["Ceilings","Gypsum board","sheet"],["Insulation","Thermal insulation","m²"],["External works","Interlocking paver","m²"],["Consumables","Sealant","tube"],["Consumables","Abrasive cutting disc","piece"],["Consumables","Safety / protection consumables","lot"]
 ].map(function(x,i){return {id:"mat-"+(i+1),trade:x[0],name:x[1],unit:x[2]};});
 var projectPrices={};
 var storageKey=function(){return "moncad-price-library-v1:"+country.value+":"+currency.value;};
 function loadPrices(){try{projectPrices=JSON.parse(localStorage.getItem(storageKey())||"{}")||{};}catch(e){projectPrices={};}}
 function esc(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
 function render(){
  var q=search.value.trim().toLowerCase();
  rows.innerHTML="";
  catalogue.filter(function(m){return !q||(m.name+" "+m.trade).toLowerCase().includes(q);}).forEach(function(m){
   var p=projectPrices[m.id]||{};
   var tr=document.createElement("tr");
   tr.innerHTML="<td>"+esc(m.trade)+"</td><td>"+esc(m.name)+"</td><td>"+esc(m.unit)+"</td><td>Not set</td><td><input type='number' min='0' step='any' inputmode='decimal' aria-label='Project price for "+esc(m.name)+"' data-price='"+m.id+"' value='"+esc(p.price==null?"":p.price)+"' placeholder='Enter price'></td><td><input type='text' data-source='"+m.id+"' aria-label='Supplier or source for "+esc(m.name)+"' value='"+esc(p.source||"")+"' placeholder='Supplier / source'></td><td><input type='date' data-date='"+m.id+"' aria-label='Price date for "+esc(m.name)+"' value='"+esc(p.date||"")+"'></td><td><button type='button' data-restore='"+m.id+"'>Restore</button></td>";
   rows.appendChild(tr);
  });
  if(!rows.children.length){var tr=document.createElement("tr");tr.innerHTML="<td colspan='8'>No matching materials.</td>";rows.appendChild(tr);}
 }
 function collect(){rows.querySelectorAll("[data-price]").forEach(function(input){var id=input.getAttribute("data-price"),source=rows.querySelector("[data-source='"+id+"']"),date=rows.querySelector("[data-date='"+id+"']");var value=input.value.trim();if(value===""){delete projectPrices[id];return;}projectPrices[id]={price:Number(value),source:source?source.value.trim():"",date:date?date.value:""};});}
 function save(){collect();try{localStorage.setItem(storageKey(),JSON.stringify(projectPrices));status.textContent="Saved "+Object.keys(projectPrices).length+" project-specific material prices for "+country.options[country.selectedIndex].text+" ("+currency.value+").";}catch(e){status.textContent="Could not save in this browser. Check browser storage settings.";}}
 function restore(id){delete projectPrices[id];render();status.textContent="Project override cleared. No verified standard reference price is currently loaded for this item.";}
 document.getElementById("openPriceLibrary").addEventListener("click",function(){loadPrices();render();modal.classList.add("open");});
 document.getElementById("closePriceLibrary").addEventListener("click",function(){modal.classList.remove("open");});
 modal.addEventListener("click",function(e){if(e.target===modal)modal.classList.remove("open");});
 country.addEventListener("change",function(){currency.value=countryCurrency[country.value]||"USD";loadPrices();render();});
 currency.addEventListener("change",function(){loadPrices();render();});
 search.addEventListener("input",render);
 document.getElementById("mplSave").addEventListener("click",save);
 document.getElementById("mplRestoreAll").addEventListener("click",function(){if(!window.confirm("Clear all project-specific price overrides for this country and currency?"))return;projectPrices={};save();render();});
 rows.addEventListener("click",function(e){var b=e.target.closest("[data-restore]");if(b)restore(b.getAttribute("data-restore"));});
 document.getElementById("mplExport").addEventListener("click",function(){
  collect();var header=["Country","Currency","Trade","Material","Unit","Standard reference price","Project price","Supplier/source","Price date"];
  var data=[header].concat(catalogue.map(function(m){var p=projectPrices[m.id]||{};return [country.value,currency.value,m.trade,m.name,m.unit,"",p.price==null?"":p.price,p.source||"",p.date||""];}));
  var csv=data.map(function(row){return row.map(function(v){return '"'+String(v==null?"":v).replace(/"/g,'""')+'"';}).join(",");}).join("\r\n");
  var blob=new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="MONCAD_"+country.value+"_"+currency.value+"_Material_Prices.csv";document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
 });
 loadPrices();
})();
