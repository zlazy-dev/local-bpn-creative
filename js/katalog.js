const wa = (m) => "https://wa.me/6281350841828?text=" + encodeURIComponent(m);
const img = (n, a) => `<img src="${P[n]}" alt="${a}" loading="lazy">`;
const tile = (n, attr, label, alt, i = 0) =>
    `<button class="tile" style="--i:${i}" ${attr}>${img(n, alt)}<span>${label}</span></button>`;
$("#top").innerHTML = [0, 6, 3, 1, 9]
    .map((i, j) => tile(W[i][0], `data-i="${i}"`, `${W[i][1]}<small>${W[i][2]}</small>`, W[i][3], j))
    .join("");

function grid(f) {
    $("#grid").innerHTML = W.map((w, i) =>
        f && w[5] !== f ? "" : tile(w[0], `data-i="${i}"`, `${w[1]}<small>${w[2]}</small>`, w[3], i),
    ).join("");
}
grid("");
$("#kat").innerHTML = K.map((k, i) => tile(k[1], `data-k="${i}"`, k[0], k[0], i)).join("");
const SP = [
    "PVC / e-money|Print UV|Doff / glossy",
    "Polyester|2 x 90 cm|Stopper|Kait besi",
    "Stainless|Aluminium|Kaca|Plastik|Grafir / UV",
    "Aluminium|Kulit sintetis|Kanvas|Emboss",
    "BPA free|SUS 304|UV / laser",
    "Cotton combed|Lacoste|Drill|Dryfit|Bordir|Sablon",
    "Box premium|Isi bebas pilih|UV / grafir",
    "Kanvas|Kulit|Parasut|Spunbond|Sablon",
    "Art carton 260|Art paper 150|Spiral|Full color",
    "Akrilik|Resin|Stand A5/A4|Payung lipat",
];
$$("img[data-p]").forEach((e) => (e.src = P[e.dataset.p]));

function links() {
    $$("a[data-wa]").forEach((a) => {
        a.href = wa(a.dataset.wa);
        a.target = "_blank";
        a.rel = "noopener";
    });
}
links();