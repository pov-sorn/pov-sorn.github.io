/* Extra features for the grade pages. Everything is worked out from the page itself,
   so adding a lesson or test link updates the counts automatically. */
(function () {
  const km = n => String(n).replace(/\d/g, d => "០១២៣៤៥៦៧៨៩"[d]);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const count = (root, sel) => root.querySelectorAll(sel).length;
  const main = document.querySelector("main"), hero = main.querySelector(".hero");

  /* switch between grades */
  const current = Number((location.pathname.match(/grade(\d+)/) || [])[1]);
  const grades = el("div", "grade-switch");
  [7, 8, 9, 10, 11, 12].forEach(g => {
    const a = el("a", "", "ថ្នាក់ទី" + km(g));
    a.href = "grade" + g + ".html";
    if (g === current) a.setAttribute("aria-current", "page");
    grades.append(a);
  });
  main.querySelector(".back").replaceWith(grades);

  /* back to top */
  const up = el("button", "to-top", "↑");
  up.type = "button"; up.setAttribute("aria-label", "ទៅលើ"); up.hidden = true;
  up.onclick = () => scrollTo({ top: 0, behavior: "smooth" });
  document.body.append(up);
  addEventListener("scroll", () => { up.hidden = scrollY < 500; }, { passive: true });

  /* best score on each test box (saved by quiz.js) */
  const style = el("style");
  style.textContent = ".items.tests a.done::after{content:'✓ ' attr(data-score);color:#fff;background:#15803d;border-color:#15803d}" +
    ".items.tests a.done:hover::after,.items.tests a.done:focus-visible::after{color:#15803d;background:#fff}";
  document.head.append(style);
  function scores() {
    main.querySelectorAll("ul.tests a").forEach(a => {
      let s = null;
      try { s = JSON.parse(localStorage.getItem("quiz:" + decodeURI(new URL(a.href).pathname))); } catch (e) {}
      if (!s) return;
      a.classList.add("done");
      a.dataset.score = km(s.best) + "/" + km(s.total);
      a.title = "ពិន្ទុល្អបំផុត " + a.dataset.score;
    });
  }
  scores();
  addEventListener("storage", scores);
  addEventListener("pageshow", scores);

  const lessons = [...main.querySelectorAll(".lesson")];
  if (!lessons.length) return;
  lessons.forEach(l => { l.querySelector("h3").dataset.n = km([...l.parentElement.querySelectorAll(":scope > .lesson")].indexOf(l) + 1); });
  const chapters = [...main.querySelectorAll("section.chapter")];

  /* totals in the banner */
  const totals = el("div", "totals");
  [[count(main, "ul.lessons a"), "មេរៀន"], [count(main, "ul.tests a"), "តេស្ត"]].forEach(([n, w]) => totals.append(el("span", "", km(n) + " " + w)));
  hero.append(totals);

  /* search and filter */
  const tools = el("div", "tools");
  const search = el("input"); search.type = "search"; search.placeholder = "🔍 ស្វែងរកមេរៀន...";
  search.setAttribute("aria-label", "ស្វែងរកមេរៀន");
  const label = el("label"), only = el("input"); only.type = "checkbox";
  label.append(only, " បង្ហាញតែមេរៀនដែលមាន");
  const none = el("p", "none", "រកមិនឃើញមេរៀនទេ"); none.hidden = true;
  tools.append(search, label);
  (main.querySelector(".jump") || hero).after(tools, none);

  /* chapters: test count, and closed while they have nothing yet */
  const setOpen = (s, open) => { s.classList.toggle("closed", !open); s.querySelector("h2").setAttribute("aria-expanded", open); };
  chapters.forEach(s => {
    const h = s.querySelector("h2"), tests = count(s, "ul.tests a"), has = count(s, "ul.items a") > 0;
    h.append(el("span", "badge", tests ? km(tests) + " តេស្ត" : has ? "មានមេរៀន" : "ឆាប់ៗនេះ"));
    h.setAttribute("role", "button"); h.tabIndex = 0;
    setOpen(s, has);
    h.onclick = () => setOpen(s, s.classList.contains("closed"));
    h.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); h.click(); } };
  });
  main.querySelectorAll(".jump a").forEach(a => a.addEventListener("click", () => setOpen(document.querySelector(a.getAttribute("href")), true)));

  function filter() {
    const q = search.value.trim().toLowerCase();
    let shown = 0;
    lessons.forEach(l => {
      const chapter = l.closest("section.chapter");
      const text = (l.querySelector("h3").textContent + " " + (chapter ? chapter.querySelector("h2").firstChild.textContent : "")).toLowerCase();
      const ok = (!q || text.includes(q)) && (!only.checked || count(l, "ul.items a") > 0);
      l.hidden = !ok; if (ok) shown++;
    });
    chapters.forEach(s => {
      const any = !!s.querySelector(".lesson:not([hidden])");
      s.hidden = !any;
      setOpen(s, q || only.checked ? any : count(s, "ul.items a") > 0);
    });
    none.hidden = shown > 0;
  }
  search.addEventListener("input", filter);
  only.addEventListener("change", filter);
})();
