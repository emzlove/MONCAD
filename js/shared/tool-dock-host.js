/* MONCAD tool dock host placement.
   Runs at the original end-of-editor position, after the dock and properties
   panel have been initialized.
*/
(function(){
  "use strict";
  var dock=document.getElementById("moncadToolDock");
  var properties=document.getElementById("rightpanel");
  if(dock&&properties&&dock.parentElement!==properties)properties.appendChild(dock);
})();
