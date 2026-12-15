const WEBHOOK_BP = window.BP_WEBHOOK || "";
const MAX_FILES = 3, MAX_SIZE = 8 * 1024 * 1024;

// ---- data listing dari URL ----
const qs = new URLSearchParams(location.search);
if (qs.get('listing')) document.getElementById('listing').value = qs.get('listing');
if (qs.get('tajuk')) document.getElementById('tajuk').value = qs.get('tajuk');
function syncListingBox(){
  const box = document.getElementById('listingBox');
  const v = document.getElementById('listing').value.trim();
  const t = document.getElementById('tajuk').value.trim();
  if (v || t) { box.style.display = 'flex'; document.getElementById('listingLabel').textContent = (v || 'Tanpa rujukan') + (t ? ' · ' + t : ''); }
  else box.style.display = 'none';
}
['listing','tajuk'].forEach(id => document.getElementById(id).addEventListener('input', syncListingBox));
document.getElementById('clearListing').addEventListener('click', () => {
  document.getElementById('listing').value = ''; document.getElementById('tajuk').value = ''; syncListingBox();
});
syncListingBox();

// ---- bahagian bersyarat ----
const jenisRadios = document.querySelectorAll('input[name="jenisPembeli"]');
function renumber(){
  let n = 0;
  document.querySelectorAll('.bp-card[data-step]').forEach(c => {
    if (c.style.display !== 'none') { n += 1; const el = c.querySelector('.num'); if (el) el.textContent = String(n).padStart(2, '0'); }
  });
}
function syncSections(){
  const v = (document.querySelector('input[name="jenisPembeli"]:checked') || {}).value || '';
  const syarikat = v === 'Syarikat / Pemaju' || v === 'Wakil / Ejen / Perunding';
  document.getElementById('secSyarikat').style.display = syarikat ? '' : 'none';
  document.getElementById('secWakil').style.display = v === 'Wakil / Ejen / Perunding' ? '' : 'none';
  renumber();
  syncWarn();
}
jenisRadios.forEach(r => r.addEventListener('change', syncSections));
function syncWarn(){
  const w = document.getElementById('secWakil');
  const mandat = (document.querySelector('input[name="mandat"]:checked') || {}).value || '';
  const warn = document.getElementById('warnWakil');
  const aktif = w.style.display !== 'none';
  warn.classList.toggle('on', aktif && mandat !== 'Ya');
}
document.querySelectorAll('input[name="mandat"]').forEach(r => r.addEventListener('change', syncWarn));
syncSections();

// ---- hantar ----
function msg(ok, text, cls){
  const el = document.getElementById('msgBox');
  el.className = 'msg-box ' + (cls || (ok ? 'msg-ok' : 'msg-err'));
  el.innerHTML = text;
  el.scrollIntoView({behavior:'smooth', block:'center'});
}
function val(id){ return (document.getElementById(id) || {}).value || ''; }
function checkedVal(name){ const e = document.querySelector('input[name="' + name + '"]:checked'); return e ? e.value : ''; }
function fileToB64(file){ return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(file); }); }

document.getElementById('bpForm').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const btn = document.getElementById('btnHantar');
  const ack = [...document.querySelectorAll('input[name="ack"]')].filter(x => x.checked);
  const errs = [];
  if (!val('nama').trim()) errs.push('nama penuh');
  if (!val('ic').trim()) errs.push('no. MyKad / pasport');
  if (!/^[0-9+\-\s()]{9,}$/.test(val('tel').trim())) errs.push('no. telefon yang sah');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val('emel').trim())) errs.push('emel yang sah');
  if (!checkedVal('jenisPembeli')) errs.push('jenis pembeli');
  const jp = checkedVal('jenisPembeli');
  if (jp === 'Syarikat / Pemaju' || jp === 'Wakil / Ejen / Perunding') {
    if (!val('syarikatNama').trim()) errs.push('nama syarikat');
    if (!/^[0-9A-Za-z\-]{6,}$/.test(val('syarikatSsm').trim())) errs.push('no. pendaftaran SSM syarikat');
  }
  if (jp === 'Wakil / Ejen / Perunding') {
    if (!val('wakilNama').trim()) errs.push('nama wakil');
    if (!val('pembeliSebenar').trim()) errs.push('nama pembeli sebenar');
    if (!checkedVal('mandat')) errs.push('status mandat / surat kuasa');
  }
  if (ack.length < 7) errs.push('semua ' + 7 + ' pengakuan (baru ' + ack.length + ')');
  if (!val('ackName').trim()) errs.push('tandatangan nama');
  if (errs.length) { msg(false, '⚠️ Sila lengkapkan: <b>' + errs.join('</b>, <b>') + '</b>.'); return; }

  const fd = [...document.querySelectorAll('input[name="jenisPembeli"]')].find(r => r.checked).value;
  const files = [];
  const inp = document.getElementById('bpFiles');
  for (const f of [...inp.files].slice(0, MAX_FILES)) {
    if (f.size > MAX_SIZE) { msg(false, '⚠️ Fail terlalu besar: ' + f.name + ' (maks 8MB).'); return; }
    files.push({ name: f.name, mime: f.type || 'application/octet-stream', data: await fileToB64(f) });
  }

  btn.disabled = true;
  btn.textContent = 'Menghantar...';
  const payload = {
    jenis: 'pengesahan-pembeli',
    listing: val('listing').trim(),
    hartanah: { label: val('tajuk').trim() },
    jenisPembeli: fd,
    identiti: { nama: val('nama').trim(), ic: val('ic').trim(), tel: val('tel').trim(),
                emel: val('emel').trim(), alamat: val('alamat').trim(), kerja: val('kerja').trim() },
    syarikat: { nama: val('syarikatNama').trim(), ssm: val('syarikatSsm').trim(),
                alamat: val('syarikatAlamat').trim(), pengarah: val('syarikatPengarah').trim() },
    wakil: { nama: val('wakilNama').trim(), kuasa: val('wakilKuasa').value,
             ejen: val('wakilEjen').trim(), pembeliSebenar: val('pembeliSebenar').trim(),
             keputusan: val('keputusan').trim(), spa: val('spa').trim() },
    tujuan: { tujuan: [...document.querySelectorAll('input[name="tujuan"]:checked')].map(x => x.value).join(', '),
              pihak: checkedVal('pihak'), status: checkedVal('status'), mandat: checkedVal('mandat') },
    kewangan: { bajet: val('bajet'), kaedah: val('kaedah'), sumber: val('sumber'),
                status: val('statusKew'), jangka: val('jangka'), deposit: val('deposit') },
    pengakuan: ack.map(x => ({ label: x.closest('label').querySelector('span').textContent.trim().slice(0, 90), ok: true })),
    ackName: val('ackName').trim(),
    files: files,
  };
  try {
    const resp = await fetch(WEBHOOK_BP, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });
    const data = await resp.json();
    if (data.ok) {
      const emelHantar = val('emel').trim();
      document.getElementById('bpForm').querySelectorAll('input,select,textarea').forEach(el => {
        if (el.type === 'checkbox' || el.type === 'radio') el.checked = false; else if (el.type !== 'file') el.value = '';
      });
      syncSections();
      msg(true, '✅ <b>Borang diterima.</b> Rujukan anda: <b>' + data.ref + '</b>. Salinan ringkasan telah diemel kepada <b>' + emelHantar + '</b>.' +
        '<br><br>Langkah seterusnya: pengesahan identiti, kemudian Perjanjian Kerahsiaan &amp; Non-Circumvention sebelum salinan geran dilepaskan.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      msg(false, '⚠️ ' + (data.error || 'Penghantaran gagal. Sila cuba lagi.'));
    }
  } catch (err) {
    msg(false, '⚠️ Ralat rangkaian. Sila cuba lagi, atau WhatsApp 016-3119076.');
  }
  btn.disabled = false;
  btn.textContent = 'Hantar borang pengesahan';
});

// ---- nav: dropdown (Pembeli / Pemilik & Ejen) ----
document.querySelectorAll('.drop').forEach(function(drop){
  var btn = drop.querySelector('.drop-btn');
  if (!btn) return;
  btn.addEventListener('click', function(e){
    e.stopPropagation();
    var open = drop.getAttribute('data-open') !== 'true';
    document.querySelectorAll('.drop').forEach(function(d){
      d.setAttribute('data-open','false');
      var b = d.querySelector('.drop-btn'); if (b) b.setAttribute('aria-expanded','false');
    });
    drop.setAttribute('data-open', String(open));
    btn.setAttribute('aria-expanded', String(open));
  });
});
document.addEventListener('click', function(e){
  if (e.target.closest && e.target.closest('.drop')) return;
  document.querySelectorAll('.drop').forEach(function(d){
    d.setAttribute('data-open','false');
    var b = d.querySelector('.drop-btn'); if (b) b.setAttribute('aria-expanded','false');
  });
});

// ---- nav mobil ----
const burger = document.getElementById('burger');
if (burger) burger.addEventListener('click', () => {
  const nav = document.querySelector('.nav-l');
  const open = nav ? !nav.classList.contains('is-open') : false;
  if (nav) nav.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  const d = document.getElementById('drawer'); if (d) d.classList.toggle('is-open', open);
});
