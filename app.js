// Zahir MJ Property — app.js (laman utama: cari, filter, susun, render)
const SITE = window.SITE || {};
const DATA = (window.LISTINGS || []).filter(l => l.active !== false);
const PHONE = (SITE.phone || "012-2310119").replace(/[-\s]/g, "");
// --- Pengumpulan projek (berbilang unit dalam hartanah sama, cth projek 3 lot/2 unit) ---
function projSlug(l) {
  if (l.project) return String(l.project).trim().toLowerCase();
  return (l.title || "").toLowerCase()
    .replace(/\blevel\s*\d+/g, " ").replace(/\bblok\s*\d+/g, " ")
    .replace(/\bunit\s*[\w-]+/g, " ").replace(/\b\d{3,4}\s*sqft\b/g, " ")
    .replace(/\s+/g, " ").trim();
}
// Slug URL fail projek (sempang) — mesti padan penamaan gen_site_seo.py (cth bungalow-lot-sungai-merab)
function urlSlug(s) {
  return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
function sameSpec(a, b) {
  return a.price === b.price && a.land_area === b.land_area
    && a.bedrooms === b.bedrooms && a.bathrooms === b.bathrooms;
}
function buildProjects(list) {
  const groups = {};
  for (const l of list) {
    const k = projSlug(l);
    (groups[k] = groups[k] || []).push(l);
  }
  const out = [];
  for (const k in groups) {
    const g = groups[k];
    if (g.length >= 2 && !g.slice(1).every(x => sameSpec(g[0], x))) out.push(g);
  }
  return out;
}
const PROJECTS = buildProjects(DATA);
function projectOf(l) {
  return PROJECTS.find(p => p.some(u => u.tracking === l.tracking));
}
const WA = SITE.whatsapp || "60" + PHONE.replace(/^0/, "");

function fmt(n) {
  return "RM" + Number(n).toLocaleString("en-MY");
}

// Placeholder bila tiada gambar (ganti automatik bila images[] diisi)
const TYPE_ICON = {
  "Rumah Teres": "🏠", "Rumah Semi-D": "🏡", "Rumah": "🏠",
  "Tanah": "🌳", "Komersial": "🏢", "Bangunan Komersial": "🏢",
  "Apartment": "🏢", "Kondo": "🏢"
};
const TYPE_GRAD = {
  "Rumah Teres": "g-teres", "Rumah Semi-D": "g-semid", "Rumah": "g-teres",
  "Tanah": "g-tanah", "Komersial": "g-komersial", "Bangunan Komersial": "g-komersial",
  "Apartment": "g-komersial", "Kondo": "g-komersial"
};
function typeIcon(l) { return TYPE_ICON[l.type] || "🏠"; }
function typeGrad(l) { return TYPE_GRAD[l.type] || "g-teres"; }

// Urusan boleh tunggal ("JUAL") atau jamak (["JUAL","SEWA"]) — cth tanah dijual & disewa
function dealsOf(l) {
  const j = l.jenis;
  if (Array.isArray(j)) return j.length ? j.slice() : ["JUAL"];
  return j ? [j] : [];
}
function isDual(l) {
  return l.sewa_label && dealsOf(l).some(d => String(d).toUpperCase() === "SEWA");
}
function rentHTML(l) {
  return isDual(l) ? `<div class="price-rent">🔑 Sewa: ${l.sewa_label}</div>` : "";
}
function waPrice(l) {
  return isDual(l) ? `Jual ${l.price_label} / Sewa ${l.sewa_label}` : (l.price_label || "");
}

function mediaHTML(l, link, extra = []) {
  const img = l.images && l.images.length ? l.images[0] : "";
  const badges = [];
  dealsOf(l).forEach(d => badges.push(`<span class="badge badge-${String(d).toLowerCase()}">${d}</span>`));
  // Arahan Zahir 28 Dis 2026: listing SEWA yang sudah disewa guna TELAH DISEWAKAN, bukan SOLD.
  const sewaSahaja = dealsOf(l).some(d => String(d).trim().toUpperCase() === "SEWA")
    && !dealsOf(l).some(d => /JUAL/i.test(String(d)));
  if (l.sold) badges.push(`<span class="badge badge-sold">🔴 ${sewaSahaja ? "TELAH DISEWAKAN" : "SOLD"}</span>`);
  if (l.booked) badges.push('<span class="badge badge-booked">🟡 BOOKED</span>');
  if (l.status === "BARU") badges.push('<span class="badge badge-baru">BARU</span>');
  if (l.status === "PROMOSI") badges.push('<span class="badge badge-promo">⚡ PROMOSI</span>');
  badges.push(...extra);
  const inner = img
    ? `<img src="${img}" alt="${l.title}" loading="lazy">`
    : `<div class="placeholder ${typeGrad(l)}"><span class="ph-icon">${typeIcon(l)}</span><span class="ph-text">${l.type || "Hartanah"}</span></div>`;
  const pPart = String(l.location || "").split(",").map(t => t.trim()).filter(Boolean);
  const pShort = pPart.length >= 2 ? pPart[pPart.length - 2] : (pPart[0] || "");
  const chipHarga = l.price_label ? `<span class="price-chip">${l.price_label}${pShort ? " · " + pShort : ""}</span>` : "";
  return `<a class="card-media" href="${link}" aria-label="${l.title}">
    ${inner}
    <div class="badges">${badges.join("")}</div>
    ${(l.images && l.images.length > 1) ? `<span class="phcount">📷 ${l.images.length}</span>` : ""}
    ${chipHarga}
  </a>`;
}

function card(l) {
  const url = "listing/" + encodeURIComponent(l.tracking) + ".html";
  const waMsg = encodeURIComponent(`Assalamualaikum dan salam sejahtera, saya berminat dengan listing ${l.tracking} - ${l.title} (${waPrice(l)}). Adakah masih tersedia?`);
  const specs = [];
  if (l.bedrooms > 0) specs.push(`🛏️ ${l.bedrooms} bilik`);
  if (l.bathrooms > 0) specs.push(`🚿 ${l.bathrooms} bilik air`);
  const STRATA = ['Flat', 'Apartmen', 'Kondo', 'Kondominium', 'Apartment'];
  if (STRATA.includes(l.type)) {
    const binaan = (l.built_up && l.built_up !== "-") ? l.built_up : ((l.land_area && l.land_area !== "-") ? l.land_area : "");
    if (binaan) specs.push(`🏗️ ${binaan}`);
  } else {
    if (l.land_area && l.land_area !== "-") specs.push(`📐 ${l.land_area}`);
    if (l.built_up && l.built_up !== "-") specs.push(`🏗️ ${l.built_up}`);
  }
  if (l.tenure && l.tenure !== "-") specs.push(`📜 ${l.tenure}`);
  if (l.sekatan && l.sekatan !== "-" && l.sekatan !== "Tidak dinyatakan") specs.push(`🔖 ${l.sekatan}`);
  if (l.zoning && l.zoning !== "Tidak dinyatakan") specs.push(`🏷️ ${l.zoning}`);
  if (l.kategori) specs.push(`🌾 ${l.kategori}`);

  const oldPrice = l.price_old ? `<span class="price-old">${fmt(l.price_old)}</span>` : "";

  return `
  <article class="card${l.sold ? " card-sold" : ""}${l.booked ? " card-booked" : ""}">
    ${mediaHTML(l, url)}
    <div class="card-body">
      <h3 class="card-title"><a href="${url}">${l.title}</a></h3>
      <p class="card-loc">📍 ${l.location}</p>
      <div class="price-row"><span class="price">${l.price_label}</span>${l.psf ? `<span class="price-psf"> · RM${l.psf.toLocaleString("en-MY")}/sqft</span>` : ""}${oldPrice}</div>
      ${rentHTML(l)}
      ${specs.length ? `<div class="specs">${specs.join("")}</div>` : ""}
      <div class="card-actions">
        <a class="btn btn-wa-card" href="https://wa.me/${WA}?text=${waMsg}" target="_blank" rel="noopener">WhatsApp</a>
        <a class="btn btn-call" href="tel:+${WA}">Panggil</a>
        <a class="btn btn-detail" href="${url}">Butiran →</a>
      </div>
      <div class="card-foot">${l.tracking} · ${l.date || ""}</div>
    </div>
  </article>`;
}

// Kad projek — gabungan N unit dalam hartanah sama → 1 kad, harga "Dari"
function projectCard(units) {
  const sorted = [...units].sort((a, b) => (a.price || 0) - (b.price || 0));
  const best = sorted[0];
  const slug = best.project || projSlug(best);
  const url = "projek/" + urlSlug(slug) + ".html";
  const name = best.project_name || best.title;
  const count = units.length;
  const minP = best.price_label || fmt(best.price);
  const maxP = sorted[sorted.length - 1].price_label || fmt(sorted[sorted.length - 1].price);
  const waMsg = encodeURIComponent(`Assalamualaikum dan salam sejahtera, saya berminat dengan projek ${name} (Dari ${minP}). Unit mana yang masih tersedia?`);
  const specs = [];
  if (best.bedrooms > 0) specs.push(`🛏️ ${best.bedrooms} bilik`);
  if (best.bathrooms > 0) specs.push(`🚿 ${best.bathrooms} bilik air`);
  if (best.tenure && best.tenure !== "-") specs.push(`📜 ${best.tenure}`);
  specs.push(`🏠 ${count} unit tersedia`);
  const unitLabels = sorted.map(u => u.unit || u.tracking).filter(Boolean).join(" · ");

  return `
  <article class="card card-proj">
    ${mediaHTML(best, url, [`<span class="badge badge-proj">${count} UNIT</span>`])}
    <div class="card-body">
      <h3 class="card-title"><a href="${url}">${name}</a></h3>
      <p class="card-loc">📍 ${best.location}</p>
      <p class="card-desc">${count} unit tersedia: ${unitLabels}. Bandingkan harga, saiz & ciri setiap unit.</p>
      <div class="price-row"><span class="price">Dari ${minP}</span>${maxP !== minP ? `<span class="price-range">hingga ${maxP}</span>` : ""}</div>
      ${specs.length ? `<div class="specs">${specs.join("")}</div>` : ""}
      <div class="card-actions">
        <a class="btn btn-wa-card" href="https://wa.me/${WA}?text=${waMsg}" target="_blank" rel="noopener">WhatsApp</a>
        <a class="btn btn-call" href="tel:+${WA}">Panggil</a>
        <a class="btn btn-detail" href="${url}">Lihat Unit →</a>
      </div>
      <div class="card-foot">${count} unit · ${best.type} · pelbagai pilihan</div>
    </div>
  </article>`;
}

// --- Filter & sort ---
const params = new URLSearchParams(location.search);
let state = params.get("state") || "";
let type = params.get("type") || "";
let deal = (params.get("deal") || "").toUpperCase();
if (!["JUAL", "SEWA", "JV"].includes(deal)) deal = "";
const DEAL_LABEL = { JUAL: "Jual", SEWA: "Sewa", JV: "JV" };
let q = params.get("q") || "";
let min = params.get("min") || "";
let max = params.get("max") || "";
let bed = params.get("bed") || "";
let ten = params.get("tenure") || "";
let sort = params.get("sort") || "newest";

// --- Pagination "Tunjuk Lagi" ---
const PER_PAGE = 24;          // bilangan kad setiap batch
let shownCount = PER_PAGE;    // bilangan kad yang sedang dipapar
let lastSig = null;           // tandatangan penapis — reset bila penapis berubah

function renderMore(total) {
  const grid = document.getElementById("listingGrid");
  if (!grid || !grid.parentNode) return;
  let wrap = document.getElementById("moreWrap");
  if (!wrap) {
    wrap = document.createElement("div");
    wrap.id = "moreWrap";
    wrap.style.cssText = "text-align:center;margin:26px 0 0";
    grid.parentNode.insertBefore(wrap, grid.nextSibling);
  }
  const baki = total - shownCount;
  if (baki <= 0) { wrap.innerHTML = ""; wrap.style.display = "none"; return; }
  wrap.style.display = "block";
  wrap.innerHTML = '<button type="button" id="moreBtn" class="btn btn-gold" style="padding:13px 30px">'
    + 'Tunjuk Lagi <span style="opacity:.75;font-weight:600">(' + baki + ' lagi)</span></button>';
  const btn = document.getElementById("moreBtn");
  if (btn) btn.addEventListener("click", () => {
    shownCount += PER_PAGE;
    apply();
  });
}

function apply() {
  const items = DATA.filter(l => {
    if (state && l.state !== state) return false;
    if (type && l.type !== type) return false;
    if (deal && !dealsOf(l).some(d => String(d).toUpperCase() === deal)) return false;
    const hay = (l.title + " " + l.location + " " + (l.description || "") + " " + l.tracking).toLowerCase();
    if (q && !hay.includes(q.toLowerCase())) return false;
    if (min !== "" && !(l.price >= Number(min))) return false;
    if (max !== "" && !(l.price <= Number(max))) return false;
    if (bed !== "" && !(Number(l.bedrooms || 0) >= Number(bed))) return false;
    if (ten && String(l.tenure || "").toLowerCase() !== ten.toLowerCase()) return false;
    return true;
  });
  if (sort === "priceAsc") items.sort((a, b) => (a.price || 0) - (b.price || 0));
  else if (sort === "priceDesc") items.sort((a, b) => (b.price || 0) - (a.price || 0));
  else items.sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  // Gabungkan unit projek jadi satu kad projek (dedupe ikut projek)
  const seenProj = new Set();
  const merged = [];
  for (const l of items) {
    const p = projectOf(l);
    if (!p) { merged.push(l); continue; }
    const key = p[0].project || projSlug(p[0]);
    if (seenProj.has(key)) continue;
    seenProj.add(key);
    merged.push({ __proj: p });
  }

  const grid = document.getElementById("listingGrid");
  const empty = document.getElementById("emptyMsg");

  // Reset batch bila penapis/susunan berubah (bukan bila "Tunjuk Lagi" diklik)
  const sig = [q, state, type, deal, min, max, bed, ten, sort].join("|");
  if (sig !== lastSig) { lastSig = sig; shownCount = PER_PAGE; }

  const visible = merged.slice(0, shownCount);
  grid.innerHTML = visible.map(x => x.__proj ? projectCard(x.__proj) : card(x)).join("");

  const count = document.getElementById("resultCount");
  const dealNote = deal ? ` · ${DEAL_LABEL[deal] || deal}` : "";
  count.textContent = merged.length
    ? (visible.length < merged.length
        ? `Menunjuk ${visible.length} daripada ${merged.length} listing`
        : `${merged.length} listing dijumpai`)
      + (state ? ` · ${state}` : "") + (type ? ` · ${type}` : "") + dealNote
    : "Tiada hasil";
  empty.style.display = merged.length ? "none" : "block";
  renderMore(merged.length);

  const p = new URLSearchParams();
  if (q) p.set("q", q);
  if (state) p.set("state", state);
  if (type) p.set("type", type);
  if (deal) p.set("deal", deal);
  if (min) p.set("min", min);
  if (max) p.set("max", max);
  if (bed) p.set("bed", bed);
  if (ten) p.set("tenure", ten);
  if (sort && sort !== "newest") p.set("sort", sort);
  const qs = p.toString();
  history.replaceState(null, "", location.pathname + (qs ? "?" + qs : ""));
}

// --- Init (hanya jika elemen grid wujud) ---
const gridEl = document.getElementById("listingGrid");
if (gridEl) {
  const stSel = document.getElementById("stateFilter");
  const tySel = document.getElementById("typeFilter");
  const states = [...new Set(DATA.map(l => l.state).filter(Boolean))].sort();
  states.forEach(s => { const o = document.createElement("option"); o.value = s; o.textContent = s; stSel.appendChild(o); });
  const types = [...new Set(DATA.map(l => l.type).filter(Boolean))].sort();
  types.forEach(t => { const o = document.createElement("option"); o.value = t; o.textContent = t; tySel.appendChild(o); });

  const setVal = (sel, v) => { if (v) sel.value = v; };
  setVal(stSel, state); setVal(tySel, type);
  const dealBtns = [...document.querySelectorAll(".deal-tab")];
  const setDealTab = () => dealBtns.forEach(b => b.classList.toggle("active", b.dataset.deal === deal));
  setDealTab();
  document.getElementById("searchInput").value = q;
  const minI0 = document.getElementById("minPrice"), maxI0 = document.getElementById("maxPrice");
  if (minI0) minI0.value = min;
  if (maxI0) maxI0.value = max;

  // Harga maksima (borang hero) — bucket ikut tab urus niaga (JUAL vs SEWA)
  const MAX_BUCKETS_JUAL = [
    { v: "300000", lbl: "RM300k dan ke bawah" },
    { v: "500000", lbl: "RM500k" },
    { v: "750000", lbl: "RM750k" },
    { v: "1000000", lbl: "RM1 juta" },
    { v: "1500000", lbl: "RM1.5 juta" },
    { v: "2000000", lbl: "RM2 juta" },
    { v: "3000000", lbl: "RM3 juta" },
    { v: "5000000", lbl: "RM5 juta" },
    { v: "10000000", lbl: "RM10 juta" },
    { v: "20000000", lbl: "RM20 juta" }
  ];
  const MAX_BUCKETS_SEWA = [
    { v: "2000", lbl: "RM2,000" },
    { v: "5000", lbl: "RM5,000" },
    { v: "10000", lbl: "RM10,000" },
    { v: "20000", lbl: "RM20,000" },
    { v: "50000", lbl: "RM50,000" }
  ];
  const maxSel = document.getElementById("maxPrice");
  const isiMaxPrice = () => {
    if (!maxSel) return;
    const cur = max;
    maxSel.innerHTML = '<option value="">Harga Maks</option>';
    (deal === "SEWA" ? MAX_BUCKETS_SEWA : MAX_BUCKETS_JUAL).forEach(b => {
      const o = document.createElement("option");
      o.value = b.v; o.textContent = b.lbl;
      maxSel.appendChild(o);
    });
    maxSel.value = [...maxSel.options].some(o => o.value === cur) ? cur : "";
  };
  isiMaxPrice();
  const sortI0 = document.getElementById("sortSelect");
  if (sortI0) sortI0.value = sort;

  const sync = () => {
    q = document.getElementById("searchInput").value.trim();
    state = stSel.value; type = tySel.value;
    const mn = document.getElementById("minPrice"), mx = document.getElementById("maxPrice");
    if (mn) min = mn.value;
    if (mx) max = mx.value;
    const srt = document.getElementById("sortSelect");
    if (srt) sort = srt.value;
    apply();
  };
  const bind = (id, ev) => { const n = document.getElementById(id); if (n) n.addEventListener(ev, sync); };
  bind("searchInput", "input"); bind("stateFilter", "change"); bind("typeFilter", "change");
  bind("minPrice", "change"); bind("maxPrice", "change"); bind("sortSelect", "change");
  dealBtns.forEach(b => b.addEventListener("click", () => {
    deal = b.dataset.deal || "";
    setDealTab();
    // Tukar tab urus niaga: kosongkan harga & isi semula bucket harga maksima
    min = max = "";
    const mnR = document.getElementById("minPrice"), mxR = document.getElementById("maxPrice");
    if (mnR) mnR.value = "";
    if (mxR) mxR.value = "";
    isiMaxPrice();
    apply();
  }));
  document.getElementById("clearBtn").addEventListener("click", () => {
    document.getElementById("searchInput").value = "";
    stSel.value = ""; tySel.value = "";
    const mn = document.getElementById("minPrice"), mx = document.getElementById("maxPrice");
    if (mn) mn.value = ""; if (mx) mx.value = "";
    const srt = document.getElementById("sortSelect"); if (srt) srt.value = "newest";
    state = type = q = min = max = ""; sort = "newest";
    deal = ""; setDealTab();
    apply();
  });
  apply();
}

// Mobile nav toggle (dikongsi semua halaman)
const toggle = document.getElementById("navToggle");
const nav = document.getElementById("nav");
if (toggle) toggle.addEventListener("click", () => {
  const mp = document.getElementById("menuPanel");
  if (mp) { mp.classList.add("buka"); } else { nav.classList.toggle("open"); }
});
const menuPanel = document.getElementById("menuPanel");
if (menuPanel) menuPanel.addEventListener("click", (e) => { if (e.target === menuPanel) menuPanel.classList.remove("buka"); });

// Angka statistik hidup — elak angka tetap (hardcoded) jadi basi di laman utama
(() => {
  const el = document.getElementById("statAktif");
  if (el) el.textContent = DATA.length;
})();

// === FASA 2 (13/9/2026): penapis bilik & pegangan + chip julat harga ===
(() => {
  const bedSel = document.getElementById("bedFilter");
  if (bedSel) {
    const vals = [...new Set(DATA.map(l => Number(l.bedrooms || 0)).filter(n => n > 0))].sort((a, b) => a - b);
    vals.forEach(n => { const o = document.createElement("option"); o.value = n; o.textContent = "≥ " + n + " bilik"; bedSel.appendChild(o); });
    if (vals.length < 4) bedSel.style.display = "none";   // laman tanah: penapis bilik tidak relevan
    bedSel.value = bed;
    bedSel.addEventListener("change", () => { bed = bedSel.value; apply(); });
  }
  const tenSel = document.getElementById("tenureFilter");
  if (tenSel) {
    const vals = [...new Set(DATA.map(l => String(l.tenure || "").trim()).filter(t => t && t !== "-"))].sort();
    vals.forEach(t => { const o = document.createElement("option"); o.value = t; o.textContent = t; tenSel.appendChild(o); });
    tenSel.value = ten;
    tenSel.addEventListener("change", () => { ten = tenSel.value; apply(); });
  }
  const chipSet = document.getElementById("priceChips");
  const minI = document.getElementById("minPrice"), maxI = document.getElementById("maxPrice");
  const PRESET = [
    { lbl: "Bawah RM500k", min: "", max: "500000" },
    { lbl: "RM500k–1j", min: "500000", max: "1000000" },
    { lbl: "RM1j–2j", min: "1000000", max: "2000000" },
    { lbl: "Atas RM2j", min: "2000000", max: "" }
  ];
  const tandaChip = () => { if (!chipSet) return; [...chipSet.children].forEach(c => c.classList.toggle("active", c.dataset.min === min && c.dataset.max === max)); };
  if (chipSet && minI && maxI) {
    PRESET.forEach(p => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "chipf2"; b.textContent = p.lbl;
      b.dataset.min = p.min; b.dataset.max = p.max;
      b.addEventListener("click", () => { minI.value = p.min; maxI.value = p.max; min = p.min; max = p.max; tandaChip(); apply(); });
      chipSet.appendChild(b);
    });
    tandaChip();
  }
  const clr = document.getElementById("clearBtn");
  if (clr) clr.addEventListener("click", () => { if (bedSel) bedSel.value = ""; if (tenSel) tenSel.value = ""; bed = ""; ten = ""; tandaChip(); });
  if (minI) minI.addEventListener("input", tandaChip);
  if (maxI) maxI.addEventListener("input", tandaChip);
})();
