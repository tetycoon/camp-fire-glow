/* =========================================================
   Register-button helper robot: swaps its speech bubble text
   ("Start for just ₹99!" / "3 hours only!") every few seconds.
   Plain script, no dependencies, so it runs even without WebGL.
   ========================================================= */
(function () {
  "use strict";
  var bubble = document.querySelector(".cta-bubble");
  if (!bubble) return;
  var lines = ["Start for just ₹99!", "3 hours only!"];
  bubble.textContent = lines[0];
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { bubble.classList.add("on"); return; }

  var i = 0, timer = 0;
  var SHOW = 2600, GAP = 1100;
  var cycle = function () {
    bubble.textContent = lines[i % lines.length];
    bubble.classList.add("on");
    timer = setTimeout(function () {
      bubble.classList.remove("on");
      i++;
      timer = setTimeout(cycle, GAP);
    }, SHOW);
  };
  // Pause while the tab is hidden; restart cleanly when it comes back.
  document.addEventListener("visibilitychange", function () {
    clearTimeout(timer);
    if (!document.hidden) timer = setTimeout(cycle, 400);
  });
  timer = setTimeout(cycle, 700);
})();
