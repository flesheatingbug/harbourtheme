// ---------- screenshot gallery ----------
const G = SITE.gallery || [];
const gallery = document.getElementById("gallery");
let gi = -1, gtimer = null;
function stopAuto() { clearInterval(gtimer); gtimer = null; if (gallery) gallery.classList.add("paused"); }
if (gallery && G.length) {
  const gimg = document.getElementById("gimg"), gcap = document.getElementById("gcap");
  const gtabs = document.getElementById("gtabs"), gdots = document.getElementById("gdots");
  G.forEach((g, i) => {
    const t = document.createElement("button"); t.className = "tab"; t.textContent = g[0];
    t.addEventListener("click", () => { stopAuto(); showShot(i); }); gtabs.appendChild(t);
    gdots.appendChild(document.createElement("i"));
  });
  window.showShot = function (i) {
    if (i === gi) return;
    gi = i;
    [...gtabs.children].forEach((t, k) => t.classList.toggle("on", k === i));
    [...gdots.children].forEach((d, k) => { d.classList.toggle("on", k === i); d.classList.toggle("done", k < i); });
    gimg.classList.add("swap");
    setTimeout(() => {
      gimg.src = G[i][1]; gimg.alt = G[i][0];
      gimg.onload = () => gimg.classList.remove("swap");
      if (gimg.complete) gimg.classList.remove("swap");
      gcap.innerHTML = G[i][2];
    }, 220);
  };
  showShot(0);
  gtimer = setInterval(() => showShot((gi + 1) % G.length), 6000);
  G.forEach(g => { const p = new Image(); p.src = g[1]; });   // preload
}

// ---------- full-size viewer ----------
const lb = document.getElementById("lightbox"), lbImg = lb.querySelector("img");
document.addEventListener("click", e => {
  const img = e.target.closest(".gframe img, .shot img, .window img, .pimg img");
  if (img) { if (img.id === "gimg") stopAuto(); lbImg.src = img.src; lb.classList.add("on"); return; }
  if (e.target.closest("#lightbox")) lb.classList.remove("on");
});
addEventListener("keydown", e => { if (e.key === "Escape") lb.classList.remove("on"); });

// ---------- copy buttons on code blocks ----------
const COPY_ICON = '<svg viewBox="0 0 24 24"><path d="M8.5 8.5h11v11h-11z M5 15.5V4.5h11"/></svg>';
const CHECK_ICON = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
document.querySelectorAll(".code").forEach(block => {
  const btn = document.createElement("button");
  btn.className = "copy"; btn.title = "Copy"; btn.innerHTML = COPY_ICON;
  btn.addEventListener("click", async () => {
    const text = [...block.childNodes].filter(n => !(n.classList && (n.classList.contains("p") || n.classList.contains("c"))) && n !== btn)
      .map(n => n.textContent).join("").split("\n").map(s => s.trim()).filter(Boolean).join("\n");
    try { await navigator.clipboard.writeText(text); } catch (e) {}
    btn.innerHTML = CHECK_ICON; setTimeout(() => btn.innerHTML = COPY_ICON, 1500);
  });
  block.appendChild(btn);
});

// ---------- latest version (falls back quietly if GitHub can't be reached) ----------
const ver = document.getElementById("ver");
if (ver && SITE.releases) {
  fetch(`https://api.github.com/repos/flesheatingbug/${SITE.repo}/releases/latest`)
    .then(r => r.ok ? r.json() : null)
    .then(j => { if (j && j.tag_name) ver.textContent = j.tag_name; })
    .catch(() => {});
}

// ---------- scroll effects ----------
const nav = document.getElementById("nav"), hero = document.getElementById("hero-window");
function onScroll() {
  nav.classList.toggle("scrolled", scrollY > 10);
  if (!hero) return;
  const p = Math.min(1, scrollY / 520);           // tilt flattens as you scroll
  hero.style.transform = `rotateX(${18 * (1 - p)}deg) scale(${0.94 + 0.06 * p})`;
}
addEventListener("scroll", onScroll, { passive: true }); onScroll();
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
                                    { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));
document.querySelectorAll(".card").forEach(c => c.addEventListener("pointermove", e => {
  const r = c.getBoundingClientRect();
  c.style.setProperty("--mx", (e.clientX - r.left) + "px"); c.style.setProperty("--my", (e.clientY - r.top) + "px");
}));
