/* Remembers the best score of each quiz in this browser only. The grade pages show it. */
(function () {
  const box = document.getElementById("final");
  if (!box) return;
  new MutationObserver(function () {
    const big = box.querySelector(".bigscore");
    if (!big || !box.querySelector(".chip.ok, .chip.no")) return;   // nothing answered
    const m = big.textContent.match(/(\d+)\s*\/\s*(\d+)/);
    if (!m) return;
    try {
      const key = "quiz:" + decodeURI(location.pathname), old = JSON.parse(localStorage.getItem(key));
      if (!old || old.total !== +m[2] || +m[1] > old.best) localStorage.setItem(key, JSON.stringify({ best: +m[1], total: +m[2] }));
    } catch (e) { /* storage can be blocked: the quiz still works */ }
  }).observe(box, { childList: true });
})();
