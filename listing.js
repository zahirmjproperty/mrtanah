// Zahir MJ Property — listing.js (halaman butiran: galeri, specs, peta, unit serupa)
const SITE = window.SITE || {};
const DATA = (window.LISTINGS || []).filter(l => l.active !== false);
const PHONE = (SITE.phone || "012-2310119").replace(/[-\s]/g, "");
const WA = SITE.whatsapp || "60" + PHONE.replace(/^0/, "");

function fmt(n) { return "RM" + Number(n).toLocaleString("en-MY"); }

// Google Maps iframe src for a listing.
// Prefers an exact coordinate pair carried in the listing's own map_url (Notion `Peta`)
// over the `location` area label — an agent-supplied pin is the most precise thing we have.
// Deliberately coordinate-only: map_url place names are frequently LESS specific than
// `location` (state qualifier dropped), so preferring them wholesale would degrade pins.
function mapEmbed(l) {
  const m = /(-?\d{1,2}\.\d{3,})\s*,\s*(-?\d{1,3}\.\d{3,})/.exec(l.map_url || "");
  const q = m ? m[1] + "," + m[2] : (l.location || "");
  // Escape !'()* too — encodeURIComponent leaves them literal, Python's quote(safe="")
  // does not. Keeps the client render byte-identical to the static one.
  const enc = encodeURIComponent(q).replace(/[!'()*]/g, c => "%" + c.charCodeAt(0).toString(16).toUpperCase());
  return "https://www.google.com/maps?q=" + enc + "&output=embed";
}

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
const typeIcon = l => TYPE_ICON[l.type] || "🏠";
const typeGrad = l => TYPE_GRAD[l.type] || "g-teres";

// Urusan tunggal ("JUAL") atau jamak (["JUAL","SEWA"]) — papar kedua-dua info jual & sewa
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

// Video promosi YouTube — terima URL watch/youtu.be/embed/shorts atau ID mentah
function ytId(u) {
  if (!u) return "";
  const m = String(u).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/))([A-Za-z0-9_-]{11})/);
  if (m) return m[1];
  return /^[A-Za-z0-9_-]{11}$/.test(String(u).trim()) ? String(u).trim() : "";
}
function videoHTML(l) {
  const vids = (Array.isArray(l.videos) && l.videos.length ? l.videos : [l.video])
    .map(ytId).filter(Boolean);
  if (!vids.length) return "";
  const facade = v => `<div class="video-wrap" data-yt="${v}" data-tajuk="Video ${l.title}">
        <img loading="lazy" decoding="async" src="https://i.ytimg.com/vi/${v}/maxresdefault.jpg" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${v}/hqdefault.jpg'" alt="Video ${l.title}" width="1280" height="720">
        <button class="video-play" type="button" aria-label="Mainkan video">&#9654;</button>
        <span class="video-src">YouTube</span>
      </div>`;
  if (vids.length === 1) {
    return `<section class="detail-section">
      <h2>Video</h2>
      ${facade(vids[0])}
    </section>`;
  }
  return `<section class="detail-section">
      <h2>Video (${vids.length})</h2>
      <div class="video-grid">
      ${vids.map(facade).join("\n      ")}
      </div>
    </section>`;
}

// --- Galeri / Lightbox ---
let lbIndex = 0, lbImgs = [], mainIdx = 0;

function openLightbox(i) {
  if (!lbImgs.length) return;
  lbIndex = i;
  const lb = document.getElementById("lightbox");
  lb.hidden = false;
  updateLightbox();
  document.body.style.overflow = "hidden";
}
function updateLightbox() {
  const img = document.getElementById("lbImg");
  const cap = document.getElementById("lbCaption");
  img.src = lbImgs[lbIndex];
  cap.textContent = `Gambar ${lbIndex + 1} / ${lbImgs.length}`;
}
function closeLightbox() {
  document.getElementById("lightbox").hidden = true;
  document.body.style.overflow = "";
}

function setMain(i) {
  if (!lbImgs.length) return;
  mainIdx = (i + lbImgs.length) % lbImgs.length;
  const img = document.getElementById("mainImg");
  if (img) img.src = lbImgs[mainIdx];
  const c = document.querySelector(".g-counter");
  if (c) c.textContent = (mainIdx + 1) + " / " + lbImgs.length;
  document.querySelectorAll(".gallery-thumbs .thumb").forEach(t => {
    const on = Number(t.dataset.i) === mainIdx;
    t.classList.toggle("active", on);
    if (on) t.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  });
}

function galleryHTML(l) {
  const imgs = (l.images || []).filter(Boolean);
  if (!imgs.length) {
    return `<div class="gallery gallery-empty">
      <div class="placeholder ph-large ${typeGrad(l)}">
        <span class="ph-icon">${typeIcon(l)}</span>
        <span class="ph-text">${l.type || "Hartanah"} — gambar akan dikemaskini</span>
      </div>
      <p class="ph-note">Foto sebenar unit akan dimuatkan sebaik sahaja tersedia.</p>
    </div>`;
  }
  lbImgs = imgs;
  mainIdx = 0;
  const multi = imgs.length > 1;
  const thumbs = imgs.map((src, i) =>
    `<button class="thumb${i === 0 ? " active" : ""}" data-i="${i}" aria-label="Gambar ${i + 1}"><img src="${src}" alt="Gambar ${i + 1}" loading="lazy"></button>`
  ).join("");
  return `<div class="gallery">
    <div class="gallery-main">
      <img src="${imgs[0]}" alt="${l.title}" id="mainImg">
      ${multi ? `<button class="g-nav g-prev" id="gPrev" type="button" aria-label="Gambar sebelumnya">&#10094;</button>
      <button class="g-nav g-next" id="gNext" type="button" aria-label="Gambar seterusnya">&#10095;</button>` : ""}
      <span class="g-zoom" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg></span>
      <span class="g-counter">1 / ${imgs.length}</span>
    </div>
    <div class="gallery-thumbs">${thumbs}</div>
  </div>`;
}

function specsTable(l) {
  // Jadual spesifikasi khusus tanah/bangunan/kilang — baris hanya dipapar jika ada data
  const rows = [["Jenis", l.type || "-"]];
  if (l.land_area && l.land_area !== "-" && l.land_area !== "") rows.push(["Keluasan Tanah", l.land_area]);
  if (l.built_up && l.built_up !== "-" && l.built_up !== "") rows.push(["Keluasan Binaan", l.built_up]);
  if (l.bedrooms > 0) rows.push(["Bilik Tidur", l.bedrooms + " bilik"]);
  if (l.bathrooms > 0) rows.push(["Bilik Air", l.bathrooms + " bilik"]);
  if (l.tenure && l.tenure !== "-" && l.tenure !== "Tidak pasti") rows.push(["Hakmilik", l.tenure]);
  if (l.sekatan && l.sekatan !== "-" && l.sekatan !== "Tidak dinyatakan") rows.push(["Sekatan", l.sekatan]);
  if (l.kategori) rows.push(["Kategori", l.kategori]);
  if (l.zoning && l.zoning !== "Tidak dinyatakan") rows.push(["Zoning", l.zoning]);
  if (l.psf) rows.push(["Harga Tanah (psf)", "RM" + l.psf.toLocaleString("en-MY") + "/sqft"]);
  // Fasa 1: medan teknikal baharu — papar jika ada, tandakan jika belum ada rekod
  const baharu = [["Jenis Geran", l.jenis_geran], ["Syarat Nyata", l.syarat_nyata],
                  ["Topografi", l.topografi], ["Akses Jalan", l.akses_jalan],
                  ["Kemudahan Asas", l.utiliti], ["Tanaman Sedia Ada", l.tanaman]];
  const kurang = [];
  baharu.forEach(function (b) {
    if (b[1] === "" || b[1] === "-" || b[1]) { if (b[1]) rows.push(b); else kurang.push(b[0]); }
    else kurang.push(b[0]);
  });
  const isTanah = (l.type === "Tanah");
  const jadual = `<table class="${isTanah ? "spec-table" : "spec-table"}">${rows.map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join("")}</table>`;
  if (isTanah && kurang.length) {
    return `<div class="tech-f1"><div class="hd">Jadual Data Teknikal Tanah <span>Disemak ${l.date || ""}</span></div>` +
      jadual +
      `<div class="verify"><span>✓ Data asas di atas telah disemak oleh ejen berdaftar (PEA 2684). Maklumat teknikal terperinci — jenis geran, syarat nyata, topografi dan akses jalan — disediakan atas permintaan.</span></div></div>`;
  }
  if (isTanah) {
    return `<div class="tech-f1"><div class="hd">Jadual Data Teknikal Tanah <span>Disemak ${l.date || ""}</span></div>` + jadual +
      `<div class="verify"><span>✅ Maklumat hakmilik &amp; status listing disemak oleh ejen berdaftar (PEA 2684).</span></div></div>`;
  }
  return jadual;
}

function chipList(items) {
  return items && items.length ? `<div class="chips">${items.map(i => `<span class="chip">${i}</span>`).join("")}</div>` : "";
}

function renderDetail(l) {
  document.title = l.title + " — " + (SITE.name || "Zahir MJ Property");
  const waMsg = encodeURIComponent(`Assalamualaikum dan salam sejahtera, saya berminat dengan listing ${l.tracking} - ${l.title} (${waPrice(l)}). Boleh kongsi maklumat lanjut?`);
  const shareMsg = encodeURIComponent(`${l.title} - ${waPrice(l)} — ${(SITE.domain || "").replace(/\/?$/, "/")}listing/${encodeURIComponent(l.tracking)}.html`);
  const badges = [];
  dealsOf(l).forEach(d => badges.push(`<span class="badge badge-${String(d).toLowerCase()}">${d}</span>`));
  // Arahan Zahir 28 Dis 2026: listing SEWA yang sudah disewa guna TELAH DISEWAKAN, bukan SOLD.
  const sewaSahaja = dealsOf(l).some(d => String(d).trim().toUpperCase() === "SEWA")
    && !dealsOf(l).some(d => /JUAL/i.test(String(d)));
  if (l.sold) badges.push(`<span class="badge badge-sold">🔴 ${sewaSahaja ? "TELAH DISEWAKAN" : "SOLD"}</span>`);
  if (l.booked) badges.push('<span class="badge badge-booked">🟡 BOOKED</span>');
  const notisTamat = l.sold
    ? `<div class="notis-tamat" role="status"><span class="notis-tamat-ikon" aria-hidden="true">⚠️</span><span><strong>${sewaSahaja ? "TELAH DISEWAKAN" : "TELAH SOLD"}</strong> — ${sewaSahaja ? "Unit ini telah disewakan dan tidak lagi tersedia untuk disewa." : "Listing ini telah dijual (SOLD) dan tidak lagi tersedia."} Lihat listing lain yang masih tersedia di senarai kami.</span></div>`
    : (l.booked ? `<div class="notis-tamat" role="status"><span class="notis-tamat-ikon" aria-hidden="true">⚠️</span><span><strong>BOOKED</strong> — Listing ini sedang ditempah dan belum pasti selesai. Lihat listing lain yang masih tersedia di senarai kami.</span></div>` : "");
  if (l.status === "BARU") badges.push('<span class="badge badge-baru">BARU</span>');
  if (l.status === "PROMOSI") badges.push('<span class="badge badge-promo">⚡ PROMOSI</span>');
  const oldPrice = l.price_old ? `<p class="price-old-line">Harga asal: ${fmt(l.price_old)}</p>` : "";
  const mapSrc = mapEmbed(l);

  // Unit serupa: sama jenis dulu, kemudian sama negeri
  const related = DATA.filter(x => x.tracking !== l.tracking && (x.type === l.type || x.state === l.state)).slice(0, 3);
  const relatedHTML = related.length ? `
    <section class="detail-section">
      <h2>Unit Serupa</h2>
      <div class="grid grid-3">${related.map(x => `
        <article class="card card-mini">
          ${x.images && x.images.length
            ? `<a class="card-media" href="listing/${encodeURIComponent(x.tracking)}.html"><img src="${x.images[0]}" alt="${x.title}" loading="lazy"></a>`
            : `<a class="card-media" href="listing/${encodeURIComponent(x.tracking)}.html"><div class="placeholder ${typeGrad(x)}"><span class="ph-icon">${typeIcon(x)}</span></div></a>`}
          <div class="card-body">
            <h3 class="card-title"><a href="listing/${encodeURIComponent(x.tracking)}.html">${x.title}</a></h3>
            <p class="card-loc">📍 ${x.location}</p>
            <div class="price">${x.price_label}</div>
          </div>
        </article>`).join("")}
      </div>
    </section>` : "";

  document.getElementById("detailRoot").innerHTML = `
  <article class="detail">
    ${notisTamat}
    <div class="detail-top">
      <div class="detail-gallery">${galleryHTML(l)}</div>
      <div class="detail-info">
        <div class="badges">${badges.join("")}</div>
        <h1>${l.title}</h1>
        <p class="card-loc">📍 ${l.location}</p>
        <div class="detail-price">
          <span class="price price-lg">${l.price_label}</span>
          ${l.psf ? `<span class="price-psf"> · RM${l.psf.toLocaleString("en-MY")}/sqft</span>` : ""}
          ${oldPrice}
          ${rentHTML(l)}
        </div>
        <div class="detail-specs">${specsTable(l)}</div>
        <div class="detail-actions">
          <a class="btn btn-wa btn-block" href="https://wa.me/${WA}?text=${waMsg}" target="_blank" rel="noopener">📲 WhatsApp Saya — ${SITE.phone}</a>
          <a class="btn btn-call btn-block" href="tel:+${WA}">📞 Panggil ${SITE.phone}</a>
          <a class="btn btn-share" href="https://wa.me/?text=${shareMsg}" target="_blank" rel="noopener">↗️ Kongsi Listing Ini</a>
        </div>
        <p class="detail-id">Rujukan: ${l.tracking}${l.date ? " · Dikemaskini " + l.date : ""}</p>
      </div>
    </div>

    ${l.description ? `<section class="detail-section">
      <h2>Deskripsi</h2>
      <p class="detail-desc">${l.description}</p>
    </section>` : ""}

    ${l.butiran && l.butiran.length ? `<section class="detail-section">
      <h2>Butiran Hartanah</h2>
      <ul class="detail-list">${l.butiran.map(b => `<li>${b}</li>`).join("")}</ul>
    </section>` : ""}

    ${l.pelan && l.pelan.length ? `<section class="detail-section">
      <h2>Pelan Bangunan</h2>
      <div class="pelan-grid">${l.pelan.map(p => `<figure class="pelan-card"><img src="${p.url}" alt="${p.tajuk}" loading="lazy"><figcaption>${p.tajuk}</figcaption></figure>`).join("")}</div>
    </section>` : ""}

    ${videoHTML(l)}

    ${l.highlights && l.highlights.length ? `<section class="detail-section">
      <h2>Ciri Utama</h2>
      <ul class="detail-list">${l.highlights.map(h => `<li>${h}</li>`).join("")}</ul>
    </section>` : ""}

    ${l.amenities && l.amenities.length ? `<section class="detail-section">
      <h2>Kemudahan Sekitar</h2>
      ${chipList(l.amenities)}
    </section>` : ""}

    ${l.nearby && l.nearby.length ? `<section class="detail-section">
      <h2>Berdekatan</h2>
      ${chipList(l.nearby)}
    </section>` : ""}

    <section class="detail-section">
      <h2>Lokasi</h2>
      <div class="map-wrap">
        <iframe src="${mapSrc}" title="Peta lokasi ${l.title}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
      </div>
    </section>

    <section class="cta-card">
      <h2>Berminat Dengan Listing Ini?</h2>
      <p>Hubungi kami untuk maklumat lanjut, jadual tinjauan (viewing), atau semak status hakmilik &amp; kelayakan pembiayaan anda.</p>
      <div class="cta-actions">
        <a class="btn btn-wa" href="https://wa.me/${WA}?text=${waMsg}" target="_blank" rel="noopener">📲 WhatsApp Sekarang</a>
        <a class="btn btn-outline" href="tel:+${WA}">📞 Panggil</a>
      </div>
    </section>

    ${relatedHTML}
  </article>`;

}

// Ikat interaksi galeri pada markup yang SUDAH ada dalam HTML.
// Halaman listing dijana sebagai HTML statik (SEO) — kandungan tidak lagi dijana JS,
// jadi kita hanya perlu ikat event. Jika markup lama (JS) yang wujud, lbImgs sudah diisi.
function bindGallery() {
  if (!lbImgs.length) {
    const thumbs = Array.from(document.querySelectorAll(".gallery-thumbs .thumb img"))
      .map(i => String(i.getAttribute("src") || "").replace(/=w\d+$/, "=w1600"));
    if (thumbs.length) lbImgs = thumbs;
    else {
      const m = document.getElementById("mainImg");
      if (m) lbImgs = [String(m.getAttribute("src") || "").replace(/=w\d+$/, "=w1600")];
    }
  }
  const mainImg = document.getElementById("mainImg");
  if (mainImg) mainImg.addEventListener("click", () => openLightbox(mainIdx));
  const gPrev = document.getElementById("gPrev");
  const gNext = document.getElementById("gNext");
  if (gPrev) gPrev.addEventListener("click", e => { e.stopPropagation(); setMain(mainIdx - 1); });
  if (gNext) gNext.addEventListener("click", e => { e.stopPropagation(); setMain(mainIdx + 1); });
  document.querySelectorAll(".gallery-thumbs .thumb").forEach(t => {
    t.addEventListener("click", () => setMain(Number(t.dataset.i)));
  });
}

// --- Init ---
const root = document.getElementById("detailRoot");
if (root) {
  const id = new URLSearchParams(location.search).get("id") || (location.pathname.match(/listing\/([^/]+)\.html/) || [])[1] || "";
  const l = DATA.find(x => x.tracking === id);
  const adaStatik = !root.querySelector(".loading");
  if (adaStatik) {
    // kandungan sudah dalam HTML (SEO) — cuma ikat interaksi
    bindGallery();
  } else if (!l) {
    root.innerHTML = `<div class="empty">
      <p>Listing tidak dijumpai atau telah dikemaskini.</p>
      <a class="btn btn-wa" href="/">← Lihat Semua Listing</a>
    </div>`;
  } else {
    // canonical ke halaman static (SEO)
    const canon = document.createElement("link");
    canon.rel = "canonical";
    canon.href = (SITE.domain || "").replace(/\/?$/, "/") + "listing/" + encodeURIComponent(l.tracking) + ".html";
    document.head.appendChild(canon);
    renderDetail(l);
    bindGallery();
  }

  // Lightbox events
  document.getElementById("lbClose").addEventListener("click", closeLightbox);
  document.getElementById("lbPrev").addEventListener("click", e => { e.stopPropagation(); if (lbImgs.length) { lbIndex = (lbIndex - 1 + lbImgs.length) % lbImgs.length; updateLightbox(); } });
  document.getElementById("lbNext").addEventListener("click", e => { e.stopPropagation(); if (lbImgs.length) { lbIndex = (lbIndex + 1) % lbImgs.length; updateLightbox(); } });
  document.getElementById("lightbox").addEventListener("click", e => { if (e.target.id === "lightbox") closeLightbox(); });
  document.addEventListener("keydown", e => {
    if (document.getElementById("lightbox").hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") document.getElementById("lbPrev").click();
    if (e.key === "ArrowRight") document.getElementById("lbNext").click();
  });
}

// Mobile nav toggle (dikongsi semua halaman)
const toggle = document.getElementById("navToggle");
const nav = document.getElementById("nav");
if (toggle) toggle.addEventListener("click", () => nav.classList.toggle("open"));

// --- Video promosi: facade YouTube (iframe dimuat hanya bila diklik) ---
document.querySelectorAll(".video-wrap").forEach(function (f) {
  f.addEventListener("click", function () {
    var id = f.getAttribute("data-yt");
    if (!id) return;
    var w = document.createElement("iframe");
    w.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
    w.setAttribute("title", f.getAttribute("data-tajuk") || "Video");
    w.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture");
    w.setAttribute("allowfullscreen", "");
    w.style.cssText = "position:absolute;inset:0;width:100%;height:100%;border:0";
    f.innerHTML = "";
    f.appendChild(w);
  }, { once: true });
});
