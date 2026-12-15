#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""bina_pengesahan_pembeli.py — jana halaman borang pengesahan bakal pembeli.

Sumber tema: blok <style> index.html (forest/gold Mr Tanah) + CSS borang tambahan.
Keluaran: mrtanah-site/preview/pengesahan-pembeli.html (preview) atau
          mrtanah-site/pengesahan-pembeli.html (live) melalui argumen --live.
"""
import json
import re
import sys
from pathlib import Path

SITE = Path("/home/ubuntu/mrtanah-site")
INDEX = (SITE / "index.html").read_text(encoding="utf-8")
THEME = INDEX[INDEX.find("<style>") + 7: INDEX.find("</style>")]

CFG = json.loads(Path("/home/ubuntu/zmp-docs/pengesahan-pembeli-config.json").read_text())
WEBHOOK = CFG["webhook"]

# header + footer diambil dari index.html supaya konsisten
HEADER = INDEX[INDEX.find('<header class="hdr" id="hdr">'): INDEX.find("</header>") + 9]
FOOTER = INDEX[INDEX.find("<footer>"): INDEX.find("</footer>") + 9]
FOOTER = FOOTER.replace(
    '<li><a href="serah-dokumen.html">Serah Dokumen</a></li>',
    '<li><a href="serah-dokumen.html">Serah Dokumen</a></li>\n'
    '          <li><a href="pengesahan-pembeli.html">Maklumat Pembeli</a></li>')
HEADER = HEADER.replace('<a href="/" class="is-active" aria-current="page">Utama</a>', '<a href="/">Utama</a>')
# menu 'Pembeli' sudah ada dalam header templat index.html — tiada suntikan tambahan.


FORM_CSS = r"""
/* ---------- BORANG PENGESAHAN PEMBELI ---------- */
.bp-hero{padding:46px 0 26px;position:relative;overflow:hidden}
.bp-hero::before{content:"";position:absolute;inset:-40% -10% auto;height:520px;
  background:radial-gradient(60% 60% at 30% 20%,rgba(94,158,78,.16),transparent 70%),
             radial-gradient(50% 50% at 80% 10%,rgba(107,79,56,.22),transparent 70%);pointer-events:none}
.bp-hero .eyebrow{margin-bottom:14px}
.bp-h1{font-size:clamp(1.65rem,4.2vw,2.5rem);max-width:20ch;letter-spacing:-.03em}
.bp-h1 em{font-style:normal;color:var(--gold-pale)}
.bp-lead{color:var(--silver);font-size:1rem;max-width:62ch;margin:16px 0 0}
.bp-ladder{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:26px;max-width:880px}
.bp-step{background:var(--glass);border:1px solid var(--line);border-radius:var(--r);
  padding:14px 16px;position:relative}
.bp-step .n{font-family:var(--head);font-size:.72rem;letter-spacing:.18em;color:var(--gold);
  text-transform:uppercase}
.bp-step strong{display:block;font-size:.98rem;margin:5px 0 3px;color:var(--warm-white)}
.bp-step span{font-size:.82rem;color:var(--muted);line-height:1.5;display:block}
.bp-step.is-now{border-color:rgba(155,219,133,.5);box-shadow:0 0 0 1px rgba(155,219,133,.18),0 14px 34px rgba(0,0,0,.35)}
@media(max-width:720px){.bp-ladder{grid-template-columns:1fr;gap:9px}.bp-step{padding:11px 13px}}

.form-wrap{max-width:900px;margin:0 auto;padding:10px 24px 70px}
.bp-card{background:linear-gradient(160deg,rgba(19,45,33,.62),rgba(8,20,17,.86));
  border:1px solid var(--line);border-radius:var(--r-lg);padding:24px 26px;margin-bottom:18px;
  box-shadow:0 12px 34px rgba(0,0,0,.22)}
@media(max-width:640px){.bp-card{padding:18px 16px;border-radius:var(--r)}.form-wrap{padding:6px 14px 60px}}
.bp-card-h{display:flex;gap:12px;align-items:flex-start;margin-bottom:6px}
.bp-card-h .num{flex:0 0 34px;height:34px;border-radius:10px;display:grid;place-items:center;
  background:rgba(94,158,78,.14);border:1px solid rgba(94,158,78,.4);
  color:var(--gold-pale);font-family:var(--head);font-weight:800;font-size:.85rem}
.bp-card-h h2{font-size:1.12rem;margin:3px 0 0;color:var(--warm-white)}
.bp-card-h .sub{color:var(--muted);font-size:.85rem;margin:3px 0 0;font-weight:400;line-height:1.5}
.bp-sec-note{font-size:.82rem;color:var(--tan);background:rgba(107,79,56,.16);
  border-left:2px solid rgba(155,219,133,.5);border-radius:0 8px 8px 0;
  padding:9px 12px;margin:10px 0 4px}
.f-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:16px}
@media(max-width:680px){.f-grid{grid-template-columns:1fr;gap:12px}}
.f-field{display:flex;flex-direction:column;gap:6px;min-width:0}
.f-field.full{grid-column:1/-1}
.f-field label{font-family:var(--head);font-size:.82rem;font-weight:600;color:var(--silver);
  letter-spacing:.01em}
.f-field label .req{color:#F08A7A}
.f-field input[type=text],.f-field input[type=tel],.f-field input[type=email],
.f-field input[type=number],.f-field select,.f-field textarea{
  width:100%;background:rgba(5,15,13,.55);border:1px solid rgba(170,159,144,.28);
  border-radius:11px;padding:11px 13px;color:var(--warm-white);font-size:.94rem;font-family:var(--sans)}
.f-field input::placeholder,.f-field textarea::placeholder{color:#7E8A7C}
.f-field select{appearance:none;background-image:linear-gradient(45deg,transparent 50%,var(--gold-pale) 50%),
  linear-gradient(135deg,var(--gold-pale) 50%,transparent 50%);
  background-position:calc(100% - 18px) 52%,calc(100% - 13px) 52%;
  background-size:5px 5px,5px 5px;background-repeat:no-repeat}
.f-field select option{background:#0F241B;color:var(--warm-white)}
.f-field input:focus,.f-field select:focus,.f-field textarea:focus{
  outline:none;border-color:var(--gold);box-shadow:0 0 0 3px rgba(94,158,78,.22)}
.f-hint{font-size:.76rem;color:var(--muted);line-height:1.5}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:4px}
.chip{position:relative;display:inline-flex;align-items:center;gap:8px;cursor:pointer;
  border:1px solid rgba(170,159,144,.28);border-radius:10px;padding:9px 13px;
  font-size:.85rem;color:var(--silver);background:rgba(5,15,13,.35);transition:.15s}
.chip:hover{border-color:rgba(155,219,133,.55);color:var(--warm-white)}
.chip input{accent-color:var(--gold);width:15px;height:15px;margin:0}
.chip:has(input:checked){border-color:var(--gold);background:rgba(94,158,78,.16);color:var(--warm-white)}
.chips.wide{flex-direction:column;align-items:stretch}
.chips.wide .chip{width:100%}
.ack{display:flex;gap:11px;align-items:flex-start;padding:11px 13px;border-radius:11px;
  border:1px solid rgba(170,159,144,.20);background:rgba(5,15,13,.32);margin-bottom:9px;
  font-size:.86rem;color:var(--silver);line-height:1.6;cursor:pointer}
.ack:hover{border-color:rgba(155,219,133,.4)}
.ack input{flex:0 0 auto;margin-top:3px;width:17px;height:17px;accent-color:var(--gold)}
.ack:has(input:checked){border-color:rgba(94,158,78,.55);background:rgba(94,158,78,.10)}
.ack b{color:var(--warm-white)}
.bp-actions{display:flex;flex-direction:column;gap:10px;margin-top:6px}
.btn-submit{width:100%;padding:15px;border-radius:13px;border:0;cursor:pointer;
  background:linear-gradient(135deg,var(--gold-pale),var(--gold) 62%,var(--gold-dark));
  color:#0A1510;font-family:var(--head);font-weight:800;font-size:1rem;letter-spacing:.01em;
  box-shadow:0 12px 28px rgba(74,124,63,.32)}
.btn-submit:disabled{opacity:.6;cursor:not-allowed;box-shadow:none}
.bp-fine{font-size:.76rem;color:var(--muted);text-align:center;line-height:1.6}
.msg-box{border-radius:12px;padding:14px 16px;font-size:.9rem;margin-top:14px;display:none;line-height:1.6}
.msg-ok{display:block;background:rgba(57,255,136,.10);border:1px solid rgba(57,255,136,.45);color:#CFF8DF}
.msg-err{display:block;background:rgba(240,138,122,.10);border:1px solid rgba(240,138,122,.5);color:#FFD9D2}
.msg-warn{display:block;background:rgba(232,131,46,.10);border:1px solid rgba(232,131,46,.45);color:#FFE2C6}
.notice{background:rgba(94,158,78,.09);border:1px solid rgba(94,158,78,.32);border-radius:12px;
  padding:12px 14px;font-size:.83rem;color:var(--silver);line-height:1.65}
.notice b{color:var(--gold-pale)}
.warn-inline{display:none;background:rgba(232,131,46,.10);border:1px solid rgba(232,131,46,.4);
  color:#FFE2C6;border-radius:10px;padding:10px 12px;font-size:.8rem;margin-top:10px;line-height:1.55}
.warn-inline.on{display:block}
.bp-listing{display:flex;align-items:center;gap:10px;background:rgba(5,15,13,.5);
  border:1px dashed rgba(155,219,133,.35);border-radius:11px;padding:10px 13px;margin-top:14px;
  font-size:.86rem;color:var(--silver)}
.bp-listing b{color:var(--gold-pale)}
.bp-listing button{margin-left:auto;background:none;border:0;color:var(--muted);font-size:.78rem;
  cursor:pointer;text-decoration:underline}
.opt{font-size:.72rem;color:var(--tan);border:1px solid rgba(170,159,144,.3);border-radius:20px;
  padding:1px 8px;margin-left:6px;vertical-align:middle;letter-spacing:.02em}
.pdp{font-size:.78rem;color:var(--muted);line-height:1.65;margin-top:12px}
.pdp a{color:var(--gold-pale);text-decoration:underline}
"""


def field(name, label, *, typ="text", ph="", req=False, full=False, hint="", attrs=""):
    r = ' <span class="req">*</span>' if req else ""
    pha = f' placeholder="{ph}"' if ph else ""
    h = f'<span class="f-hint">{hint}</span>' if hint else ""
    return f"""      <div class="f-field{' full' if full else ''}">
        <label for="{name}">{label}{r}</label>
        <input type="{typ}" id="{name}" name="{name}"{pha} {attrs}>
        {h}
      </div>"""


def options(name, opts, *, multiple=False, wide=False, hint=""):
    t = "checkbox" if multiple else "radio"
    items = "".join(
        f'\n          <label class="chip"><input type="{t}" name="{name}" value="{v}"> {lbl}</label>'
        for v, lbl in opts)
    h = f'<span class="f-hint">{hint}</span>' if hint else ""
    return f'        <div class="chips{" wide" if wide else ""}">{items}\n        </div>\n        {h}'


MOBILE_NAV_CSS = """
/* Nav mobil halaman borang (dark header) — guna corak yang sama seperti laman lain:
   submenu dilipat sebagai senarai bertingkat; caret disembunyikan. */
@media (max-width:1024px){
  .nav-l.is-open{
    display:flex;position:absolute;top:100%;left:0;right:0;z-index:500;
    flex-direction:column;align-items:stretch;gap:0;
    padding:8px 16px 16px;border-top:1px solid rgba(179,140,74,.22);
    border-bottom:1px solid rgba(179,140,74,.22);
    background:rgba(5,15,13,.985);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);
    box-shadow:0 26px 50px rgba(0,0,0,.6);max-height:80vh;overflow:auto;
  }
  .nav-l.is-open a{border-radius:10px}
  .hdr{position:relative}
  .nav-l .drop{position:static;width:100%}
  .nav-l .drop-btn{
    width:100%;justify-content:space-between;padding:12px 10px;
    font-size:.72rem;letter-spacing:.14em;text-transform:uppercase;color:var(--gold);
    border-top:1px solid rgba(179,140,74,.22);border-radius:0;background:none;
  }
  .nav-l .drop-btn .caret{display:none}
  .nav-l .drop-menu{
    position:static;opacity:1;visibility:visible;transform:none;
    min-width:0;border:0;box-shadow:none;padding:0 0 4px 8px;background:none;
    display:none;
  }
  .nav-l .drop[data-open="true"] .drop-menu{display:block}
  .nav-l .drop-menu a{padding:10px 12px}
}
"""


HTML = f"""<!DOCTYPE html>
<html lang="ms">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex, follow">
<title>Borang Pengesahan Bakal Pembeli — Mr Tanah</title>
<meta name="description" content="Borang pengesahan bakal pembeli Mr Tanah: sahkan identiti, tujuan dan kesediaan anda sebelum salinan geran tanah dikongsikan. Melindungi pembeli serius dan pemilik tanah.">
<link rel="canonical" href="https://mrtanah.com/preview/pengesahan-pembeli.html">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Mr Tanah">
<meta property="og:title" content="Borang Pengesahan Bakal Pembeli — Mr Tanah">
<meta property="og:description" content="Sahkan identiti, tujuan dan kesediaan pembelian sebelum salinan geran dikongsikan.">
<meta property="og:url" content="https://mrtanah.com/pengesahan-pembeli.html">
<meta property="og:image" content="https://mrtanah.com/assets/og-card.jpg">
<meta property="og:locale" content="ms_MY">
<meta name="theme-color" content="#0A1510">
<link rel="icon" type="image/png" href="/assets/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@500;600;700;800&family=Inter:wght@400;500;600;700&family=Cormorant+Garamond:ital,wght@0,600;1,500&display=swap" rel="stylesheet">
<style>
{THEME}
{FORM_CSS}
{MOBILE_NAV_CSS}
</style>
</head>
<body>
{HEADER}

<main>
<section class="bp-hero">
  <div class="wrap">
    <p class="eyebrow">Pengesahan Bakal Pembeli</p>
    <h1 class="bp-h1">Sebelum salinan <em>geran</em> dikongsikan</h1>
    <p class="bp-lead">Kami hanya berkongsi salinan geran dan dokumen hakmilik dengan pembeli yang telah disahkan.
      Borang ini mengambil masa <strong>3–5 minit</strong>. Ia melindungi tiga pihak: pemilik tanah, pembeli serius,
      dan ejen yang memperkenalkan hartanah ini.</p>

    <div class="bp-ladder">
      <div class="bp-step">
        <span class="n">Peringkat 1</span>
        <strong>Maklumat asas</strong>
        <span>Lokasi, keluasan, harga indikatif dan gambar. Tiada dokumen hakmilik.</span>
      </div>
      <div class="bp-step is-now">
        <span class="n">Peringkat 2 · sekarang</span>
        <strong>Pengesahan pembeli</strong>
        <span>Borang ini, semakan identiti dan pengakuan bertulis.</span>
      </div>
      <div class="bp-step">
        <span class="n">Peringkat 3</span>
        <strong>Pembeli disahkan</strong>
        <span>Salinan geran berwatermark, atau terus kepada peguam anda.</span>
      </div>
    </div>
  </div>
</section>

<div class="form-wrap">
<form id="bpForm" novalidate>

  <div class="bp-card">
    <div class="bp-card-h">
      <div class="num">01</div>
      <div>
        <h2>Hartanah yang diminta</h2>
        <p class="sub">Rujukan listing yang anda minati. Jika tidak pasti, biarkan kosong.</p>
      </div>
    </div>
    <div class="bp-listing" id="listingBox" style="display:none">
      <span>🏷️ Listing: <b id="listingLabel"></b></span>
      <button type="button" id="clearListing">Kosongkan</button>
    </div>
    <div class="f-grid">
{field("listing", "No. rujukan listing", ph="Contoh: MTCOA-0028", hint="Tertera pada halaman hartanah atau mesej WhatsApp kami.")}
{field("tajuk", "Nama / lokasi hartanah", ph="Contoh: Tanah Janda Baik 2.8 ekar")}
    </div>
  </div>

  <div class="bp-card">
    <div class="bp-card-h">
      <div class="num">02</div>
      <div>
        <h2>Anda mendaftar sebagai</h2>
        <p class="sub">Pilih satu. Bahagian seterusnya akan menyesuaikan mengikut pilihan anda.</p>
      </div>
    </div>
{options("jenisPembeli", [
    ("Individu", "Individu (atas nama sendiri)"),
    ("Syarikat / Pemaju", "Syarikat / Pemaju"),
    ("Wakil / Ejen / Perunding", "Wakil / Ejen / Perunding"),
], wide=True)}
  </div>

  <div class="bp-card">
    <div class="bp-card-h">
      <div class="num">03</div>
      <div>
        <h2>Identiti anda</h2>
        <p class="sub">Untuk pengesahan identiti. No. Kad Pengenalan tidak dipaparkan kepada pemilik tanah.</p>
      </div>
    </div>
    <div class="f-grid">
{field("nama", "Nama penuh (seperti dalam MyKad / pasport)", req=True, full=True, ph="Nama penuh")}
{field("ic", "No. MyKad / Pasport", req=True, ph="Contoh: 850101-14-5567")}
{field("tel", "No. telefon (WhatsApp)", typ="tel", req=True, ph="Contoh: 012-3456789")}
{field("emel", "Emel", typ="email", req=True, ph="nama@email.com")}
{field("kerja", "Pekerjaan / jenis perniagaan", ph="Contoh: Kontraktor / Pengurus kilang")}
{field("alamat", "Alamat surat-menyurat", full=True, ph="Alamat penuh")}
    </div>
  </div>

  <div class="bp-card" id="secSyarikat" style="display:none">
    <div class="bp-card-h">
      <div class="num">04</div>
      <div>
        <h2>Maklumat syarikat</h2>
        <p class="sub">Wajib lengkap jika pembelian dibuat atas nama syarikat, Sdn Bhd atau pemaju.</p>
      </div>
    </div>
    <div class="f-grid">
{field("syarikatNama", "Nama penuh syarikat", ph="Contoh: ABC Development Sdn Bhd")}
{field("syarikatSsm", "No. pendaftaran SSM", ph="Contoh: 202301234567 (1234567-X)")}
{field("syarikatAlamat", "Alamat berdaftar", full=True, ph="Alamat berdaftar di SSM")}
{field("syarikatPengarah", "Nama pengarah / pegawai diberi kuasa", full=True)}
    </div>
  </div>

  <div class="bp-card" id="secWakil" style="display:none">
    <div class="bp-card-h">
      <div class="num">05</div>
      <div>
        <h2>Wakil, ejen dan pembeli sebenar</h2>
        <p class="sub">Bahagian paling penting. Kami perlu tahu siapa yang benar-benar membeli dan siapa yang membuat keputusan.</p>
      </div>
    </div>
    <div class="f-grid">
{field("wakilNama", "Nama wakil yang berurusan", ph="Nama individu yang mengisi borang")}
      <div class="f-field">
        <label for="wakilKuasa">Asas kuasa mewakili</label>
        <select id="wakilKuasa" name="wakilKuasa">
          <option value="">— Pilih —</option>
          <option>Surat kuasa (Letter of Authority)</option>
          <option>Surat lantikan syarikat</option>
          <option>Pengarah / pemegang saham</option>
          <option>Ejen hartanah berdaftar (REN/REA)</option>
          <option>Belum ada / akan disediakan</option>
        </select>
        <span class="f-hint">Dokumen kuasa akan diminta sebelum dokumen hakmilik dilepaskan.</span>
      </div>
{field("wakilEjen", "Ejen / REN / agensi anda (jika ada)", full=True, ph="Contoh: Nama agensi · REN 12345")}
{field("pembeliSebenar", "Siapa pembeli sebenar?", full=True, ph="Nama individu / syarikat yang akan memiliki tanah")}
{field("keputusan", "Siapa membuat keputusan akhir?", ph="Nama")}
{field("spa", "Siapa akan menandatangani SPA?", ph="Nama")}
    </div>
    <div class="warn-inline" id="warnWakil">Anda mendaftar sebagai wakil. Sila pastikan nama pembeli sebenar, pembuat keputusan dan dokumen kuasa diisi: tanpa ini kami tidak dapat melepaskan salinan geran.</div>
  </div>

  <div class="bp-card">
    <div class="bp-card-h">
      <div class="num">06</div>
      <div>
        <h2>Tujuan pembelian</h2>
        <p class="sub">Membantu kami padankan hartanah dengan keperluan sebenar anda.</p>
      </div>
    </div>
{options("tujuan", [
    ("Pelaburan", "Pelaburan / simpan nilai"),
    ("Pembangunan perumahan", "Pembangunan perumahan"),
    ("Pembangunan komersial", "Pembangunan komersial"),
    ("Perindustrian / kilang", "Perindustrian / kilang"),
    ("Pertanian", "Pertanian / kebun"),
    ("Kegunaan sendiri", "Kegunaan sendiri"),
    ("Lain-lain", "Lain-lain"),
], multiple=True, hint="Boleh pilih lebih daripada satu.")}

    <div class="f-grid">
      <div class="f-field full">
        <label>Pembelian untuk siapa?</label>
{options("pihak", [("Sendiri", "Untuk diri sendiri"), ("Pihak ketiga (syarikat)", "Pihak ketiga / syarikat")]).replace('class="chips"', 'class="chips" style="margin-top:4px"')}
      </div>
      <div class="f-field full">
        <label>Status anda dalam urus niaga ini</label>
{options("status", [
    ("Pembeli akhir", "Pembeli akhir (end buyer)"),
    ("Pelabur", "Pelabur"),
    ("Pemaju", "Pemaju"),
    ("Wakil syarikat", "Wakil syarikat"),
    ("Perunding hartanah", "Perunding hartanah"),
    ("Broker / introducer", "Broker / introducer"),
    ("Ejen pembeli", "Ejen yang mewakili pembeli"),
]).replace('class="chips"', 'class="chips" style="margin-top:4px"')}
      </div>
      <div class="f-field full">
        <label>Adakah anda sudah mempunyai mandat / arahan rasmi daripada pihak pembeli?</label>
{options("mandat", [("Ya", "Ya, ada"), ("Tidak", "Belum ada"), ("Tidak berkaitan", "Tidak berkaitan (saya pembeli sendiri)")]).replace('class="chips"', 'class="chips" style="margin-top:4px"')}
      </div>
    </div>
  </div>

  <div class="bp-card">
    <div class="bp-card-h">
      <div class="num">07</div>
      <div>
        <h2>Keupayaan kewangan</h2>
        <p class="sub">Anggaran sahaja. Kami tidak meminta penyata bank pada peringkat ini.</p>
      </div>
    </div>
    <div class="f-grid">
      <div class="f-field">
        <label for="bajet">Anggaran bajet</label>
        <select id="bajet" name="bajet">
          <option value="">— Pilih —</option>
          <option>Bawah RM500 ribu</option>
          <option>RM500 ribu – RM1 juta</option>
          <option>RM1 juta – RM5 juta</option>
          <option>RM5 juta – RM10 juta</option>
          <option>Melebihi RM10 juta</option>
          <option>Belum ditentukan</option>
        </select>
      </div>
      <div class="f-field">
        <label for="kaedah">Kaedah pembayaran</label>
        <select id="kaedah" name="kaedah">
          <option value="">— Pilih —</option>
          <option>Tunai</option>
          <option>Pinjaman bank</option>
          <option>Gabungan tunai + pinjaman</option>
          <option>Pelabur / Joint Venture</option>
          <option>Belum ditentukan</option>
        </select>
      </div>
      <div class="f-field">
        <label for="sumber">Sumber pembiayaan</label>
        <select id="sumber" name="sumber">
          <option value="">— Pilih —</option>
          <option>Dana sendiri</option>
          <option>Bank</option>
          <option>Pelabur / rakan kongsi</option>
          <option>Gabungan</option>
          <option>Belum ditentukan</option>
        </select>
      </div>
      <div class="f-field">
        <label for="statusKew">Status pembiayaan</label>
        <select id="statusKew" name="statusKew">
          <option value="">— Pilih —</option>
          <option>Sedia ada (dana / kelulusan)</option>
          <option>Dalam permohonan</option>
          <option>Belum dibuat</option>
        </select>
      </div>
      <div class="f-field">
        <label for="jangka">Jangka masa pembelian</label>
        <select id="jangka" name="jangka">
          <option value="">— Pilih —</option>
          <option>30 hari</option>
          <option>60 hari</option>
          <option>90 hari</option>
          <option>Lebih 90 hari</option>
        </select>
      </div>
      <div class="f-field">
        <label for="deposit">Kesediaan bayar deposit (earnest deposit)</label>
        <select id="deposit" name="deposit">
          <option value="">— Pilih —</option>
          <option>Ya, bersedia</option>
          <option>Boleh dibincang</option>
          <option>Tidak</option>
        </select>
      </div>
    </div>
  </div>

  <div class="bp-card">
    <div class="bp-card-h">
      <div class="num">08</div>
      <div>
        <h2>Pengakuan &amp; persetujuan</h2>
        <p class="sub">Bacaan 30 saat. Semua kotak perlu ditanda sebelum borang dihantar.</p>
      </div>
    </div>
    <div id="ackList">
      <label class="ack"><input type="checkbox" name="ack" data-ack="1"><span><b>Maklumat benar.</b> Segala maklumat yang saya berikan adalah benar dan tepat, termasuk identiti pembeli sebenar.</span></label>
      <label class="ack"><input type="checkbox" name="ack" data-ack="2"><span><b>Tujuan terhad.</b> Salinan geran dan dokumen yang diberikan kepada saya hanya untuk penilaian dan pertimbangan pembelian hartanah ini.</span></label>
      <label class="ack"><input type="checkbox" name="ack" data-ack="3"><span><b>Tidak disebarkan.</b> Saya tidak akan menyalin, menyebar atau mendedahkan dokumen tersebut kepada pihak lain tanpa kebenaran bertulis.</span></label>
      <label class="ack"><input type="checkbox" name="ack" data-ack="4"><span><b>Komunikasi melalui Mr Tanah.</b> Segala urusan mengenai hartanah ini melalui Mr Tanah selaku ejen yang memperkenalkan hartanah.</span></label>
      <label class="ack"><input type="checkbox" name="ack" data-ack="5"><span><b>Tidak memintas ejen.</b> Saya tidak akan menggunakan maklumat ini untuk memintas Mr Tanah, berurusan terus dengan pemilik, atau mengelak pembayaran komisen yang dipersetujui.</span></label>
      <label class="ack"><input type="checkbox" name="ack" data-ack="6"><span><b>Pihak berkaitan didedahkan.</b> Jika pembelian dibuat melalui syarikat berkaitan, nominee, rakan kongsi atau pihak ketiga, saya akan memaklumkan perkara itu kepada Mr Tanah.</span></label>
      <label class="ack"><input type="checkbox" name="ack" data-ack="7"><span><b>Data peribadi.</b> Saya bersetuju maklumat saya diproses untuk pengesahan pembeli dan pengurusan urus niaga mengikut <a href="https://www.pdp.gov.my/" target="_blank" rel="noopener" style="color:var(--gold-pale)">Akta Perlindungan Data Peribadi 2010</a>.</span></label>
    </div>

    <div class="f-grid">
{field("ackName", "Tandatangan: tulis nama penuh anda", req=True, full=True, ph="Nama penuh sebagai tandatangan elektronik", hint="Menandatangani secara elektronik dengan menaip nama penuh anda.")}
    </div>

    <div class="notice" style="margin-top:14px">
      <b>Muat naik dokumen (pilihan).</b> Salinan MyKad atau dokumen SSM mempercepatkan pengesahan. Jika anda lebih selesa,
      tunjukkan dokumen melalui WhatsApp <a href="https://wa.me/60163119076?text=Salam%2C%20saya%20hantar%20borang%20pengesahan%20pembeli" target="_blank" rel="noopener" style="color:var(--gold-pale)">016-3119076</a>.
    </div>
    <div class="f-grid">
      <div class="f-field full">
        <label for="bpFiles">Dokumen sokongan (maks 3 fail, setiap satu 8MB)</label>
        <input type="file" id="bpFiles" accept=".pdf,.jpg,.jpeg,.png,.webp" multiple>
        <span class="f-hint">Disimpan dalam folder peribadi urusan anda, bukan di laman web.</span>
      </div>
    </div>

    <div class="bp-actions">
      <button type="submit" class="btn-submit" id="btnHantar">Hantar borang pengesahan</button>
      <p class="bp-fine">Tiada bayaran. Tiada komitmen membeli. Menghantar borang tidak bermakna hartanah ditempah untuk anda.</p>
    </div>
    <div class="msg-box" id="msgBox"></div>

    <p class="pdp">Notis privasi: maklumat yang anda hantar disimpan dalam sistem Mr Tanah (Google Workspace, akses terhad)
      untuk pengesahan pembeli, pengurusan urus niaga dan rekod pendedahan dokumen hakmilik. Untuk akses, pembetulan atau
      pemadaman, hubungi <a href="https://wa.me/60163119076">016-3119076</a>. Borang ini bukan perjanjian kerahsiaan;
      dokumen NDA &amp; Non-Circumvention berasingan akan disediakan sebelum salinan geran dilepaskan.</p>
  </div>

</form>
</div>
</main>

{FOOTER}

<a class="wa-float" href="https://wa.me/60163119076?text=Salam%2C%20saya%20berminat%20dengan%20hartanah" target="_blank" rel="noopener" aria-label="WhatsApp Mr Tanah">
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.4A10 10 0 1 0 12 2Zm5.1 14.2c-.2.6-1.2 1.2-1.7 1.2-.4 0-1 .1-3.4-.9-2.4-1-3.9-3.5-4-3.7-.2-.2-1-1.4-1-2.6 0-1.2.6-1.8.9-2.1.2-.2.5-.3.6-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.3.3.5l-.4.5-.3.3c-.1.1-.2.2-.1.4.1.2.6 1 1.3 1.6.9.8 1.6 1 1.8 1.1.2.1.4.1.5 0l.7-.8c.2-.2.3-.2.5-.1l1.8.9c.2.1.4.2.4.3.1.2.1.7-.1 1.3Z"/></svg>
</a>

<script>window.BP_WEBHOOK = "{WEBHOOK}";</script>
<script src="pengesahan-pembeli.js?v=8"></script>
</body>
</html>
"""

LIVE = "--live" in sys.argv
target = SITE / ("pengesahan-pembeli.html" if LIVE else "preview/pengesahan-pembeli.html")

import re as _re, json as _json
_cfg = _json.load(open("/home/ubuntu/zmp-docs/pengesahan-pembeli-config.json"))
HTML = HTML.replace("{WEBHOOK}", _cfg["webhook"])
# nombor bahagian dinamik (JS renumber() kendalikan bahagian tersembunyi)
_n = [0]
def _step(m):
    _n[0] += 1
    return '<div class="bp-card" data-step="%d"' % _n[0]
HTML = _re.sub(r'<div class="bp-card"', _step, HTML)
# preview: pautan relatif mesti rujuk akar laman (preview/ tiada subfolder site)
if not LIVE:
    HTML = HTML.replace('<script src="pengesahan-pembeli.js?v=8">',
                        '<script src="/preview/pengesahan-pembeli.js?v=8">')
    HTML = HTML.replace('<a role="menuitem" href="pengesahan-pembeli.html">',
                        '<a role="menuitem" href="/preview/pengesahan-pembeli.html">')
    HTML = HTML.replace('<li><a href="pengesahan-pembeli.html">',
                        '<li><a href="/preview/pengesahan-pembeli.html">')
    HTML = HTML.replace("<head>", '<head>\n<base href="/">', 1)

target.parent.mkdir(parents=True, exist_ok=True)
if LIVE:
    HTML = HTML.replace("https://mrtanah.com/preview/pengesahan-pembeli.html", "https://mrtanah.com/pengesahan-pembeli.html")
target.write_text(HTML, encoding="utf-8")
print("tulis:", target, len(HTML), "bait")
