/* MONCAD welcome fallback
   Keeps the welcome screen from blocking editor access indefinitely.
   Loaded at the same position as the original inline script.
*/
(function () {
  function dismissWelcome() {
    var screen = document.getElementById("welcomeScreen");
    if (screen) screen.classList.add("hidden");
  }
  window.setTimeout(dismissWelcome, 12000);
})();
