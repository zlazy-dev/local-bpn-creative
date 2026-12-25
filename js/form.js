let prodName = K[0][0],
    qty = 100,
    needDate = null;
const fmt = (n) => (+n || 0).toLocaleString("id-ID");
const qtyBtn = $("#fq-btn"),
    qtyVal = $("#fq-val"),
    note = $("#fn");

function noteText() {
    return (note.innerText || "")
        .replace(/ /g, " ")
        .trim()
        .replace(/\n{3,}/g, "\n\n");
}

function msg() {
    const lines = [
        "Halo Local BPN Creative, saya mau minta penawaran.",
        "Produk: " + prodName,
        "Jumlah: " + (qty ? fmt(qty) + " pcs" : "belum pasti"),
        "Dibutuhkan: " +
        (needDate ?
            needDate.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) :
            "belum pasti"),
    ];
    const n = noteText();
    if (n) lines.push("Catatan: " + n);
    const m = lines.join("\n");
    $("#pv").textContent = m;
    $("#send").href = wa(m);
}

function setQty(v, anim) {
    qty = Math.max(0, Math.min(999999, Math.floor(+v) || 0));
    qtyVal.textContent = fmt(qty);
    qtyBtn.setAttribute("aria-label", "Ubah jumlah, saat ini " + fmt(qty) + " pcs");
    $$("[data-q]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.q === qty)));
    if (anim) {
        qtyBtn.classList.remove("bump");
        void qtyBtn.offsetWidth;
        qtyBtn.classList.add("bump");
        const pv = $("#pv");
        pv.classList.remove("pop");
        void pv.offsetWidth;
        pv.classList.add("pop");
    }
    msg();
}

const dd = $("#dd-prod"),
    ddBtn = $("#fp-btn"),
    ddList = $("#fp-list");
ddList.innerHTML = K.map(
    (k) =>
    `<button type="button" class="dd-opt" role="option" data-prod="${k[0]}" aria-selected="${String(k[0] === prodName)}"><span>${k[0]}</span><svg class="ms chk" viewBox="0 -960 960 960" aria-hidden="true"><path d="M382-240 224-398l57-57 101 101 177-177 57 57-234 234Z"/></svg></button>`,
).join("");

function closeDD(back) {
    if (!dd.classList.contains("open")) return;
    dd.classList.remove("open");
    ddBtn.setAttribute("aria-expanded", "false");
    if (back) ddBtn.focus({ preventScroll: true });
}

function openDD() {
    closeCal(false);
    dd.classList.add("open");
    ddBtn.setAttribute("aria-expanded", "true");
    const sel = ddList.querySelector('[aria-selected="true"]');
    if (sel) sel.scrollIntoView({ block: "nearest" });
}

function setProd(name) {
    prodName = name;
    $("#fp-val").textContent = name;
    $$(".dd-opt").forEach((o) => o.setAttribute("aria-selected", String(o.dataset.prod === name)));
    msg();
}
ddBtn.addEventListener("click", () => (dd.classList.contains("open") ? closeDD(true) : openDD()));
ddBtn.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openDD();
        const sel = ddList.querySelector('[aria-selected="true"]') || ddList.firstElementChild;
        if (sel) sel.focus({ preventScroll: true });
    }
});
ddList.addEventListener("click", (e) => {
    const o = e.target.closest("[data-prod]");
    if (!o) return;
    setProd(o.dataset.prod);
    closeDD(true);
    buzz();
});
ddList.addEventListener("keydown", (e) => {
    const opts = $$(".dd-opt");
    const idx = opts.indexOf(document.activeElement);
    if (idx < 0) return;
    if (e.key === "ArrowDown") {
        e.preventDefault();
        (opts[idx + 1] || opts[0]).focus();
    } else if (e.key === "ArrowUp") {
        e.preventDefault();
        (opts[idx - 1] || opts[opts.length - 1]).focus();
    } else if (e.key === "Home") {
        e.preventDefault();
        opts[0].focus();
    } else if (e.key === "End") {
        e.preventDefault();
        opts[opts.length - 1].focus();
    }
});

const calEl = $("#fd-pop"),
    calBtn = $("#fd-btn"),
    calGrid = $("#cal-grid"),
    calTitle = $("#cal-title");
const today = new Date();
today.setHours(0, 0, 0, 0);
let viewY = today.getFullYear(),
    viewM = today.getMonth();
const calLimit = new Date(today.getFullYear(), today.getMonth() + 12, 1);
const sameDay = (a, b) =>
    !!a &&
    !!b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

function renderCal(anim) {
    calTitle.textContent = new Date(viewY, viewM, 1).toLocaleDateString("id-ID", {
        month: "long",
        year: "numeric",
    });
    const off = (new Date(viewY, viewM, 1).getDay() + 6) % 7;
    const days = new Date(viewY, viewM + 1, 0).getDate();
    let h = "";
    for (let i = 0; i < off; i++) h += "<span></span>";
    for (let d = 1; d <= days; d++) {
        const dt = new Date(viewY, viewM, d);
        const past = dt < today;
        const sel = sameDay(dt, needDate);
        h += `<button type="button" data-day="${d}" class="${sel ? "sel" : ""}${sameDay(dt, today) ? " today" : ""}"${past ? " disabled" : ""} aria-label="${dt.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}"${sel ? ' aria-current="date"' : ""}>${d}</button>`;
    }
    calGrid.innerHTML = h;
    $("#cal-prev").disabled = viewY === today.getFullYear() && viewM === today.getMonth();
    $("#cal-next").disabled =
        viewY > calLimit.getFullYear() ||
        (viewY === calLimit.getFullYear() && viewM >= calLimit.getMonth());
    if (anim) {
        calGrid.classList.remove("swap");
        void calGrid.offsetWidth;
        calGrid.classList.add("swap");
    }
}

function setDate(dt) {
    needDate = dt;
    const v = $("#fd-val");
    if (dt) {
        v.textContent = dt
            .toLocaleDateString("id-ID", {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric",
            })
            .replace(/\./g, "");
        v.classList.remove("ph");
    } else {
        v.textContent = "Pilih tanggal (opsional)";
        v.classList.add("ph");
    }
    msg();
}

function stepMonth(d) {
    viewM += d;
    if (viewM < 0) {
        viewM = 11;
        viewY--;
    }
    if (viewM > 11) {
        viewM = 0;
        viewY++;
    }
    renderCal(true);
}

function closeCal(back) {
    const w = $("#dd-date");
    if (!w.classList.contains("open")) return;
    w.classList.remove("open");
    calBtn.setAttribute("aria-expanded", "false");
    if (back) calBtn.focus({ preventScroll: true });
}

function openCal() {
    closeDD(false);
    if (needDate) {
        viewY = needDate.getFullYear();
        viewM = needDate.getMonth();
    } else {
        viewY = today.getFullYear();
        viewM = today.getMonth();
    }
    renderCal(false);
    $("#dd-date").classList.add("open");
    calBtn.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() => {
        const t =
            calGrid.querySelector(".sel") ||
            calGrid.querySelector(".today") ||
            calGrid.querySelector("button:not(:disabled)");
        if (t) t.focus({ preventScroll: true });
    });
}
calBtn.addEventListener("click", () =>
    $("#dd-date").classList.contains("open") ? closeCal(true) : openCal(),
);
$("#cal-prev").addEventListener("click", () => stepMonth(-1));
$("#cal-next").addEventListener("click", () => stepMonth(1));
$("#cal-clear").addEventListener("click", () => {
    setDate(null);
    renderCal(false);
    closeCal(true);
    buzz();
});
$("#cal-today").addEventListener("click", () => {
    setDate(new Date(today.getFullYear(), today.getMonth(), today.getDate()));
    viewY = today.getFullYear();
    viewM = today.getMonth();
    renderCal(false);
    closeCal(true);
    buzz();
});
calGrid.addEventListener("click", (e) => {
    const b = e.target.closest("[data-day]");
    if (!b || b.disabled) return;
    setDate(new Date(viewY, viewM, +b.dataset.day));
    closeCal(true);
    buzz();
});
calGrid.addEventListener("keydown", (e) => {
    const btns = $$("#cal-grid button:not(:disabled)");
    const idx = btns.indexOf(document.activeElement);
    if (idx < 0) return;
    let t = null;
    if (e.key === "ArrowRight") t = btns[idx + 1];
    else if (e.key === "ArrowLeft") t = btns[idx - 1];
    else if (e.key === "ArrowDown") t = btns[idx + 7];
    else if (e.key === "ArrowUp") t = btns[idx - 7];
    if (t) {
        e.preventDefault();
        t.focus({ preventScroll: true });
    }
});

const kscrim = $("#kscrim"),
    kpVal = $("#kp-val");
let kpBuf = "",
    kpOpen = false,
    kpCloseT = null,
    kpLast = null;

function renderKp() {
    kpVal.textContent = kpBuf ? fmt(+kpBuf) : "0";
    kpVal.classList.toggle("dim", !kpBuf);
}

function kpKey(k) {
    if (/^\d$/.test(k)) {
        if (kpBuf.replace(/\D/g, "").length < 6) kpBuf = (kpBuf + k).slice(0, 6);
    } else if (k === "00") {
        if (kpBuf.length <= 4) kpBuf += "00";
    } else if (k === "C") kpBuf = "";
    else if (k === "back") kpBuf = kpBuf.slice(0, -1);
    renderKp();
}

function openKp() {
    kpLast = document.activeElement;
    kpBuf = qty ? String(qty) : "";
    renderKp();
    kpOpen = true;
    clearTimeout(kpCloseT);
    kscrim.hidden = false;
    mainEl.inert = true;
    requestAnimationFrame(() =>
        requestAnimationFrame(() => {
            kscrim.classList.add("open");
            $("#kp-ok").focus({ preventScroll: true });
        }),
    );
}

function closeKp(save) {
    if (!kpOpen) return;
    kpOpen = false;
    kscrim.classList.remove("open");
    if (save) {
        setQty(kpBuf ? +kpBuf : 0, true);
        buzz();
    }
    kpCloseT = setTimeout(() => {
        kscrim.hidden = true;
        mainEl.inert = false;
        if (kpLast && kpLast.isConnected) kpLast.focus({ preventScroll: true });
    }, 300);
}
qtyBtn.addEventListener("click", openKp);
kscrim.addEventListener("click", (e) => {
    const b = e.target.closest("[data-kp]");
    if (b) {
        kpKey(b.dataset.kp);
        navigator.vibrate && navigator.vibrate(4);
        return;
    }
    if (e.target === kscrim) closeKp(false);
});
$("#kp-ok").addEventListener("click", () => closeKp(true));
$("#kp-close").addEventListener("click", () => closeKp(false));

function insertText(text) {
    note.focus();
    const sel = getSelection();
    if (!sel.rangeCount) return;
    const r = sel.getRangeAt(0);
    r.deleteContents();
    const tn = document.createTextNode(text);
    r.insertNode(tn);
    const end = r.cloneRange();
    end.setStartAfter(tn);
    end.collapse(true);
    sel.removeAllRanges();
    sel.addRange(end);
    syncNote();
}

function syncNote() {
    note.classList.toggle("is-empty", !noteText());
    msg();
}
note.addEventListener("input", syncNote);
note.addEventListener("paste", (e) => {
    e.preventDefault();
    const t = (e.clipboardData || window.clipboardData).getData("text");
    if (t) insertText(t);
});