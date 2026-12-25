/* klik global */
document.addEventListener("click", (e) => {
  if (!e.target.closest("#dd-prod")) closeDD(false);
  if (!e.target.closest("#dd-date")) closeCal(false);
  const t = (s) => e.target.closest(s);
  let b;
  if ((b = t("[data-f]"))) {
    $$("[data-f]").forEach((x, i) => {
      x.setAttribute("aria-pressed", String(x === b));
      if (x === b) x.parentNode.style.setProperty("--i", i);
    });
    grid(b.dataset.f);
    buzz();
    return;
  }
  if ((b = t("[data-i]"))) {
    list = b.closest("#grid") ? $$("#grid [data-i]").map((x) => +x.dataset.i) : W.map((w, i) => i);
    show(+b.dataset.i);
    openSheet();
    return;
  }
  if ((b = t("[data-go]"))) go(+b.dataset.go);
  if ((b = t("[data-s]"))) {
    setQty(qty + +b.dataset.s, true);
    buzz();
  }
  if ((b = t("[data-q]"))) {
    setQty(+b.dataset.q, true);
    buzz();
  }
  if ((b = t("[data-k]"))) prod(+b.dataset.k);
  if ((b = t("[data-pick]"))) {
    setProd(b.dataset.pick);
    shut();
  }
  if ((b = t("[data-note]"))) {
    const cur = note.innerText || "";
    const pre = cur.trim() && !/[\s:]$/.test(cur) ? " " : "";
    insertText(pre + b.dataset.note);
  }
});
/* keyboard global: Esc + tombol keypad fisik saat keypad terbuka */
document.addEventListener("keydown", (e) => {
  if (kpOpen) {
    if (/^\d$/.test(e.key)) {
      e.preventDefault();
      kpKey(e.key);
    } else if (e.key === "Backspace") {
      e.preventDefault();
      kpKey("back");
    } else if (e.key === "Enter") {
      e.preventDefault();
      closeKp(true);
    } else if (e.key === "Escape") {
      e.preventDefault();
      closeKp(false);
    }
    return;
  }
  if (e.key === "Escape") {
    if (dd.classList.contains("open")) closeDD(true);
    else if ($("#dd-date").classList.contains("open")) closeCal(true);
    else if (sheetOpen) shut();
  }
});
function route() {
  let h = location.hash.slice(1);
  if (!["beranda", "profil", "portofolio", "katalog", "pesan"].includes(h)) h = "beranda";
  $$("section").forEach((s2) => {
    const on = h === "beranda" || s2.id === h || (h === "pesan" && s2.id === "kontak");
    s2.hidden = !on;
    if (on) {
      s2.classList.remove("enter");
      void s2.offsetWidth;
      s2.classList.add("enter");
    }
  });
  $$("nav a").forEach((a) =>
    a.hash === "#" + h ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"),
  );
  $("main").classList.toggle("all", h === "beranda");
  window.scrollTo(0, 0);
  $("header").classList.remove("hide");
}
addEventListener("hashchange", route);
renderCal(false);
msg();
route();

/* header: sembunyi saat scroll ke bawah, muncul saat scroll ke atas */
const header = $("header");
let lastY = 0;
addEventListener(
  "scroll",
  () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const y = Math.min(Math.max(scrollY, 0), max); // abaikan pantulan iOS
    if (Math.abs(y - lastY) < 8) return;
    header.classList.toggle("hide", y > lastY && y > 64);
    lastY = y;
  },
  { passive: true },
);
header.addEventListener("focusin", () => header.classList.remove("hide"));
