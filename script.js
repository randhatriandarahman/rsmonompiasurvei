/* =========================================================
   PENGATURAN — ubah bagian ini saja
   ========================================================= */
const CONFIG = {
  // Alamat publik website (GitHub Pages). Kosongkan = pakai alamat halaman saat ini.
  // Contoh: 'https://namaanda.github.io/survei-monompia/'
  SITE_URL: '',

  // Pengiriman ke Google Sheets tanpa Apps Script (lewat Google Form).
  // 1) Buat Google Form dengan 16 pertanyaan (15 "Skala linear 1-5", 1 "Paragraf"),
  //    lalu hubungkan ke Google Sheets (tab Tanggapan > ikon Sheets).
  // 2) Ambil alamat form, ganti akhiran /viewform menjadi /formResponse.
  // 3) Ambil kode entry tiap pertanyaan (Form > menu ⋮ > "Dapatkan link isi otomatis").
  FORM_URL: '', // contoh: 'https://docs.google.com/forms/d/e/XXXX/formResponse'
  ENTRIES: [
    // 'entry.111111111', 'entry.222222222', ... total 16 (urutan sama dengan pertanyaan)
  ],

  // PIN untuk membuka halaman laporan. GANTI sebelum dipakai.
  // Catatan: PIN ini hanya penghalang ringan karena tersimpan di kode halaman.
  ADMIN_PIN: '1234',

  STORAGE_KEY: 'monompia_survei_v1'
};

const QUESTIONS = [
  'Apakah petugas memberikan pelayanan dengan ramah dan sopan?',
  'Apakah petugas memberikan informasi dengan jelas?',
  'Apakah proses pendaftaran mudah dilakukan?',
  'Apakah Anda merasa pelayanan diberikan dengan cepat?',
  'Apakah dokter memberikan penjelasan yang mudah dipahami?',
  'Apakah perawat memberikan pelayanan dengan baik dan ramah?',
  'Apakah petugas cepat merespon kebutuhan Anda?',
  'Apakah Anda merasa aman dan nyaman selama mendapatkan pelayanan?',
  'Apakah kebersihan rumah sakit sudah baik?',
  'Apakah fasilitas rumah sakit memadai?',
  'Apakah petugas menjaga privasi dan kerahasiaan Anda?',
  'Apakah proses administrasi/pembayaran mudah?',
  'Apakah Anda puas dengan pelayanan rumah sakit secara keseluruhan?',
  'Apakah Anda bersedia menggunakan kembali pelayanan dari rumah sakit ini?',
  'Apakah Anda bersedia merekomendasikan rumah sakit ini kepada keluarga/kerabat?'
];
const SARAN_LABEL = 'Saran dan masukan';
const LABELS = ['', 'Sangat tidak puas', 'Tidak puas', 'Cukup', 'Puas', 'Sangat puas'];

const $ = (s, r = document) => r.querySelector(s);
const params = new URLSearchParams(location.search);
const MODE = params.get('mode'); // 'online' | 'langsung' | null
let answers = new Array(QUESTIONS.length).fill(0);

/* ---------- Layar selamat datang ---------- */
const splash = $('#splash');
$('#enterBtn').textContent = MODE ? 'Mulai survei' : 'Masuk';
$('#enterBtn').addEventListener('click', () => {
  splash.classList.add('hide');
  document.body.classList.remove('locked');
  if (MODE) setTimeout(() => $('#survei').scrollIntoView({ behavior: 'smooth' }), 300);
});

/* ---------- Latar animasi kesehatan / rumah sakit ---------- */
(function healthBackground() {
  const box = $('#bgHealth');
  const icons = [
    '<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="currentColor"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/></svg>',
    '<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/></svg>',
    '<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2s6 7 6 12a6 6 0 0 1-12 0c0-5 6-12 6-12z"/></svg>',
    '<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h5l2-6 4 12 2-6h7"/></svg>',
    '<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="2" y="8" width="20" height="8" rx="4" transform="rotate(-40 12 12)"/><path d="M9.4 8.9l5.2 6.2"/></svg>',
    '<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/></svg>'
  ];
  const tones = ['', 'green', 'gold', 'green'];

  // Gumpalan cahaya lembut (hijau, emas, biru)
  [['g', '-8%', '55%', 420], ['y', '70%', '6%', 320], ['b', '30%', '28%', 380], ['g', '78%', '62%', 300]].forEach(([c, l, t, w]) => {
    const b = document.createElement('span');
    b.className = 'blob ' + c;
    b.style.cssText = `left:${l};top:${t};width:${w}px;height:${w}px;animation-delay:${-Math.random() * 10}s`;
    box.appendChild(b);
  });

  // Salib medis besar yang berdenyut pelan
  box.insertAdjacentHTML('beforeend', '<svg class="bigcross" width="260" height="260" viewBox="0 0 24 24" fill="currentColor"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/></svg>');

  // Garis detak jantung (EKG) yang bergulir
  const tile = x => `M${x} 35 H${x + 120} L${x + 140} 35 L${x + 155} 10 L${x + 175} 60 L${x + 192} 22 L${x + 205} 35 H${x + 400}`;
  const d = [0, 400, 800, 1200].map(tile).join(' ');
  [['16%', '#2fa77a', 16], ['50%', '#c9a227', 22], ['80%', '#7cc7ee', 18]].forEach(([top, col, dur], i) => {
    box.insertAdjacentHTML('beforeend',
      `<svg class="ecg-line" style="top:${top};animation-duration:${dur}s;animation-delay:${-i * 6}s" viewBox="0 0 1600 70" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="${col}"/></svg>`);
  });

  // Ikon kesehatan yang melayang naik
  for (let i = 0; i < 22; i++) {
    const el = document.createElement('span');
    const size = 18 + Math.random() * 28;
    el.className = 'hi ' + tones[i % tones.length];
    el.innerHTML = icons[i % icons.length].split('{s}').join(Math.round(size));
    el.style.left = Math.random() * 100 + '%';
    el.style.animationDuration = 14 + Math.random() * 16 + 's';
    el.style.animationDelay = -Math.random() * 30 + 's';
    box.appendChild(el);
  }
})();

/* ---------- Navigasi ---------- */
const nav = $('#nav'), menu = $('#menu'), burger = $('#burger');
burger.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  burger.setAttribute('aria-expanded', open);
});
menu.addEventListener('click', e => { if (e.target.tagName === 'A') { menu.classList.remove('open'); burger.setAttribute('aria-expanded', false); } });
$('#year').textContent = new Date().getFullYear();

/* ---------- Paralaks ---------- */
const layers = document.querySelectorAll('[data-speed]');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let ticking = false;
function onScroll() {
  const y = window.scrollY;
  nav.classList.toggle('solid', y > 40);
  if (!reduce && y < window.innerHeight * 1.2) {
    layers.forEach(l => { l.style.transform = `translate3d(0,${y * parseFloat(l.dataset.speed)}px,0)`; });
  }
  ticking = false;
}
window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

/* ---------- Survei (akordeon) ---------- */
const qBox = $('#questions');

function starHTML(i) {
  let s = '<div class="stars" role="radiogroup" aria-label="Penilaian bintang 1 sampai 5">';
  for (let n = 1; n <= 5; n++) s += `<button type="button" class="star" data-q="${i}" data-v="${n}" role="radio" aria-checked="false" aria-label="${n} bintang, ${LABELS[n]}">★</button>`;
  return s + '</div><div class="scale"><span>Sangat tidak puas</span><span>Sangat puas</span></div>';
}

function buildQuestions() {
  qBox.innerHTML = '';
  QUESTIONS.forEach((q, i) => {
    qBox.insertAdjacentHTML('beforeend', `
      <div class="q-item" id="qi${i}">
        <button type="button" class="q-head" aria-expanded="false" aria-controls="qb${i}">
          <span class="q-num">${i + 1}</span>
          <span class="q-text">${q}</span>
          <span class="q-val" id="qv${i}"></span>
          <span class="chev"></span>
        </button>
        <div class="q-body" id="qb${i}"><div class="q-inner"><div>${starHTML(i)}</div></div></div>
      </div>`);
  });
  qBox.insertAdjacentHTML('beforeend', `
    <div class="q-item" id="qi15">
      <button type="button" class="q-head" aria-expanded="false" aria-controls="qb15">
        <span class="q-num">16</span>
        <span class="q-text">${SARAN_LABEL} (boleh dikosongkan)</span>
        <span class="chev"></span>
      </button>
      <div class="q-body" id="qb15"><div class="q-inner"><div>
        <label for="saran" class="scale" style="display:block;margin-bottom:.4rem">Tuliskan saran, kritik, atau pengalaman Anda.</label>
        <textarea id="saran" maxlength="1000" placeholder="Ketik di sini..."></textarea>
      </div></div></div>
    </div>`);
}

qBox.addEventListener('click', e => {
  const head = e.target.closest('.q-head');
  if (head) {
    const item = head.parentElement;
    const open = item.classList.toggle('open');
    head.setAttribute('aria-expanded', open);
    return;
  }
  const star = e.target.closest('.star');
  if (star) setAnswer(+star.dataset.q, +star.dataset.v);
});

function setAnswer(i, v) {
  answers[i] = v;
  const item = $('#qi' + i);
  item.classList.add('done');
  item.querySelectorAll('.star').forEach(s => {
    const on = +s.dataset.v <= v;
    s.classList.toggle('on', on);
    s.setAttribute('aria-checked', +s.dataset.v === v);
  });
  $('#qv' + i).textContent = `${v} ★`;
  updateProgress();
  // Buka pertanyaan berikutnya agar pengisian lebih lancar
  setTimeout(() => {
    item.classList.remove('open');
    item.querySelector('.q-head').setAttribute('aria-expanded', false);
    const next = $('#qi' + (i + 1));
    if (next && !next.classList.contains('done')) {
      next.classList.add('open');
      next.querySelector('.q-head').setAttribute('aria-expanded', true);
    }
  }, 350);
}

function updateProgress() {
  const n = answers.filter(Boolean).length;
  $('#progFill').style.width = (n / QUESTIONS.length * 100) + '%';
  $('#progText').textContent = `${n} dari ${QUESTIONS.length} terjawab`;
}

function resetForm() {
  answers = new Array(QUESTIONS.length).fill(0);
  buildQuestions();
  updateProgress();
  $('#formMsg').textContent = '';
}

/* ---------- Kirim survei ---------- */
const getData = () => { try { return JSON.parse(localStorage.getItem(CONFIG.STORAGE_KEY)) || []; } catch (e) { return []; } };
const setData = d => { try { localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(d)); } catch (e) {} };

async function sendToForm(rec) {
  if (!CONFIG.FORM_URL || CONFIG.ENTRIES.length < 16) return false;
  const fd = new FormData();
  rec.r.forEach((v, i) => fd.append(CONFIG.ENTRIES[i], v));
  fd.append(CONFIG.ENTRIES[15], rec.saran);
  try { await fetch(CONFIG.FORM_URL, { method: 'POST', mode: 'no-cors', body: fd }); return true; }
  catch (e) { return false; }
}

$('#submitBtn').addEventListener('click', async () => {
  const msg = $('#formMsg');
  const firstEmpty = answers.findIndex(v => !v);
  if (firstEmpty !== -1) {
    msg.className = 'form-msg err';
    msg.textContent = `Pertanyaan nomor ${firstEmpty + 1} belum dijawab.`;
    const item = $('#qi' + firstEmpty);
    item.classList.add('open');
    item.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  const btn = $('#submitBtn');
  btn.disabled = true; btn.textContent = 'Mengirim...';
  const rec = { waktu: new Date().toISOString(), mode: MODE || 'online', r: answers.slice(), saran: ($('#saran').value || '').trim() };
  const d = getData(); d.push(rec); setData(d);
  await sendToForm(rec);
  btn.disabled = false; btn.textContent = 'Kirim survei';
  showModal(MODE === 'langsung');
});

$('#resetBtn').addEventListener('click', resetForm);

function showModal(autoReset) {
  $('#modalText').textContent = autoReset
    ? 'Survei Anda sudah terkirim. Formulir akan dikosongkan untuk pasien berikutnya.'
    : 'Survei Anda sudah terkirim. Masukan Anda sangat berarti bagi kami.';
  $('#modal').hidden = false;
  resetForm();
  if (autoReset) setTimeout(closeModal, 5000);
}
function closeModal() { $('#modal').hidden = true; window.scrollTo({ top: $('#survei').offsetTop - 60, behavior: 'smooth' }); }
$('#modalClose').addEventListener('click', closeModal);

if (MODE) {
  const b = $('#modeBanner');
  b.hidden = false;
  b.textContent = MODE === 'langsung'
    ? 'Mode isi langsung di rumah sakit. Formulir otomatis kosong setelah terkirim.'
    : 'Mode isi online. Terima kasih sudah meluangkan waktu.';
}

/* ---------- QR Code ---------- */
(function buildQR() {
  const base = (CONFIG.SITE_URL || (location.origin + location.pathname)).split('?')[0].split('#')[0];
  const online = base + '?mode=online';
  const langsung = base + '?mode=langsung';
  $('#linkOnline').href = online;
  $('#linkLangsung').href = langsung;
  if (typeof QRCode === 'undefined') {
    $('#qrNote').textContent = 'QR Code belum tampil karena pustaka belum termuat. Periksa koneksi internet.';
    return;
  }
  const opts = { width: 180, height: 180, colorDark: '#12385a', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.H };
  new QRCode($('#qrOnline'), Object.assign({ text: online }, opts));
  new QRCode($('#qrLangsung'), Object.assign({ text: langsung }, opts));
  if (location.protocol === 'file:' && !CONFIG.SITE_URL) {
    $('#qrNote').textContent = 'Website masih dibuka dari file di perangkat. Isi SITE_URL di script.js dengan alamat GitHub Pages agar QR Code bisa dipindai pasien.';
  }
})();

/* ---------- Laporan ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => n.toFixed(2).replace('.', ',');

$('#pinBtn').addEventListener('click', unlock);
$('#pinInput').addEventListener('keydown', e => { if (e.key === 'Enter') unlock(); });
function unlock() {
  if ($('#pinInput').value === CONFIG.ADMIN_PIN) {
    $('#reportLock').hidden = true;
    $('#reportBody').hidden = false;
    renderReport();
  } else {
    $('#pinMsg').className = 'form-msg err';
    $('#pinMsg').textContent = 'PIN salah. Coba lagi.';
  }
}

function renderReport() {
  const d = getData(), n = d.length;
  const avgs = QUESTIONS.map((_, i) => n ? d.reduce((s, x) => s + x.r[i], 0) / n : 0);
  const all = n ? avgs.reduce((a, b) => a + b, 0) / avgs.length : 0;
  const rec = n ? d.filter(x => x.r[14] >= 4).length / n * 100 : 0;
  $('#stTotal').textContent = n;
  $('#stAvg').textContent = fmt(all);
  $('#stRec').textContent = Math.round(rec) + '%';
  $('#avgList').innerHTML = QUESTIONS.map((q, i) => `
    <div class="avg-row"><p><span>${i + 1}. ${q}</span><b>${fmt(avgs[i])}</b></p>
    <div class="avg-bar"><i style="width:${avgs[i] / 5 * 100}%"></i></div></div>`).join('');
  const sar = d.filter(x => x.saran).slice().reverse();
  $('#sarList').innerHTML = sar.length
    ? sar.map(x => `<li>${esc(x.saran)}<small>${new Date(x.waktu).toLocaleString('id-ID')}</small></li>`).join('')
    : '<li>Belum ada saran masuk.</li>';
}

$('#csvBtn').addEventListener('click', () => {
  const d = getData();
  const head = ['Waktu', 'Mode', ...QUESTIONS.map((_, i) => 'P' + (i + 1)), 'Saran'];
  const q = v => '"' + String(v).replace(/"/g, '""') + '"';
  const rows = d.map(x => [new Date(x.waktu).toLocaleString('id-ID'), x.mode, ...x.r, x.saran].map(q).join(','));
  const csv = '\uFEFF' + [head.map(q).join(','), ...rows].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = 'laporan-survei-rs-monompia.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

$('#clearBtn').addEventListener('click', () => {
  if (confirm('Hapus semua data survei yang tersimpan di perangkat ini? Data di Google Sheets tidak ikut terhapus.')) {
    setData([]); renderReport();
  }
});

/* ---------- Mulai ---------- */
buildQuestions();
updateProgress();
