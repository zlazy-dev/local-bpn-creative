const buzz = () => navigator.vibrate && navigator.vibrate(8);
const mainEl = $("main"),
    scrim = $("#scrim"),
    sheet = $("#d"),
    db = $("#db");
let cur = 0,
    list = [],
    lastFocus = null,
    sheetOpen = false,
    sheetCloseT = null;

function swapDb(html) {
    db.classList.remove("swap");
    db.innerHTML = html;
    links();
    void db.offsetWidth;
    db.classList.add("swap");
}
const PREV =
    '<svg class="ms" viewBox="0 -960 960 960" aria-hidden="true"><path d="m406-481 177 177q9 9 8.5 21t-9.5 21q-9 9-21.5 9t-21.5-9L341-460q-5-5-7-10t-2-11q0-6 2-11t7-10l199-199q9-9 21.5-9t21.5 9q9 9 9 21.5t-9 21.5L406-481Z"/></svg>';
const NEXT =
    '<svg class="ms" viewBox="0 -960 960 960" aria-hidden="true"><path d="M530-481 353-658q-9-9-8.5-21t9.5-21q9-9-21.5-9t21.5 9l198 198q5 5 7 10t2 11q0 6 2 11t7 10L396-261q-9 9-21 8.5t-21-9.5q-9-9-9-21.5t9-21.5l176-176Z"/></svg>';
const thumbs = (n) => {
    const g = G[n] || [];
    if (g.length < 2) return "";
    return `<div class="thumbs">${g
    .map((k, i) => {
      const real = !k.startsWith("r");
      return `<button type="button" data-t="${k}" aria-pressed="${i === 0}" aria-label="${real ? "Foto asli" : "Foto studio"} ${i + 1}"><img src="${P[k]}" alt="" loading="lazy">${real ? "<span>asli</span>" : ""}</button>`;
    })
    .join("")}</div>`;
};
db.addEventListener("click", (e) => {
    const t = e.target.closest("[data-t]");
    if (!t) return;
    db.querySelector(":scope > img").src = P[t.dataset.t];
    db.querySelectorAll("[data-t]").forEach((b) => b.setAttribute("aria-pressed", b === t));
});

function show(i) {
    cur = i;
    const w = W[i],
        n = list.indexOf(i);
    swapDb(
        `<span class="q">${w[1]}</span><p class="sheet-client">${w[3]} · ${w[2]}</p><p class="sheet-desc">${w[4]}</p>${img(w[0], w[3])}${thumbs(w[0])}<div class="pager"><button type="button" data-go="-1" aria-label="Sebelumnya">${PREV}</button><span>${n + 1}/${list.length}</span><button type="button" data-go="1" aria-label="Berikutnya">${NEXT}</button></div><a class="cta" data-wa="Halo, saya mau pesan seperti ${w[3]}. Jumlah: ...">Pesan seperti ini</a>`,
    );
}

function prod(i) {
    list = [];
    const k = K[i];
    swapDb(
        `<span class="q">${k[0]}</span>${img(k[1], k[0])}<div class="spec">${SP[i]
      .split("|")
      .map((s) => `<span>${s}</span>`)
      .join("")}</div><a class="cta" href="#pesan" data-pick="${k[0]}">Pesan ini</a>`,
    );
    openSheet();
}
const go = (d) => {
    if (!list.length) return;
    show(list[(list.indexOf(cur) + d + list.length) % list.length]);
    buzz();
};

function openSheet() {
    if (sheetOpen) {
        sheet.scrollTop = 0;
        return;
    }
    sheetOpen = true;
    clearTimeout(sheetCloseT);
    lastFocus = document.activeElement;
    scrim.hidden = false;
    mainEl.inert = true;
    sheet.classList.remove("drag");
    sheet.style.transform = "";
    sheet.scrollTop = 0;
    requestAnimationFrame(() =>
        requestAnimationFrame(() => {
            scrim.classList.add("open");
            const c = $("#sheet-close");
            if (c) c.focus({ preventScroll: true });
        }),
    );
}

function shut() {
    if (!sheetOpen) return;
    sheetOpen = false;
    scrim.classList.remove("open");
    sheet.classList.remove("drag");
    sheet.style.transform = "";
    sheetCloseT = setTimeout(() => {
        scrim.hidden = true;
        mainEl.inert = false;
        if (lastFocus && lastFocus.isConnected) lastFocus.focus({ preventScroll: true });
    }, 300);
}
$("#sheet-close").addEventListener("click", shut);
scrim.addEventListener("click", (e) => {
    if (e.target === scrim) shut();
});
let dragY = null,
    dragDy = 0,
    dragId = null,
    dragRaf = null;
const grab = $("#grab");
grab.addEventListener("pointerdown", (e) => {
    dragY = e.clientY;
    dragDy = 0;
    dragId = e.pointerId;
    try {
        grab.setPointerCapture(e.pointerId);
    } catch (_) {}
    sheet.classList.add("drag");
});
grab.addEventListener("pointermove", (e) => {
    if (dragY === null || e.pointerId !== dragId) return;
    dragDy = Math.max(0, e.clientY - dragY);
    if (!dragRaf)
        dragRaf = requestAnimationFrame(() => {
            sheet.style.transform = `translateY(${dragDy}px)`;
            dragRaf = null;
        });
});
const endDrag = () => {
    if (dragY === null) return;
    dragY = null;
    sheet.classList.remove("drag");
    const dy = dragDy;
    dragDy = 0;
    if (dy > 90) shut();
    else sheet.style.transform = "";
};
grab.addEventListener("pointerup", endDrag);
grab.addEventListener("pointercancel", endDrag);
let x0 = null;
sheet.addEventListener(
    "touchstart",
    (e) => {
        x0 = e.target.tagName === "IMG" ? e.touches[0].clientX : null;
    }, { passive: true },
);
sheet.addEventListener(
    "touchend",
    (e) => {
        if (x0 === null) return;
        const dx = e.changedTouches[0].clientX - x0;
        x0 = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
    }, { passive: true },
);