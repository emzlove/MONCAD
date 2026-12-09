/* MONCAD official emblem loader.
   Fetches the text-encoded WebP asset and applies it to the existing logo node.
   The relative asset URL is preserved from the original inline implementation.
*/
(function(){
  var logo=document.getElementById("moncadOfficialEmblem");
  if(!logo)return;
  fetch("assets/moncad-official-emblem.webp.b64",{cache:"force-cache"})
    .then(function(response){if(!response.ok)throw new Error("Logo asset unavailable");return response.text();})
    .then(function(encoded){logo.src="data:image/webp;base64,"+encoded.trim();})
    .catch(function(error){console.error("MONCAD official emblem could not load:",error);});
})();
