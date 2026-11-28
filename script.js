/* =========================================================
   SURVEI KEPUASAN PASIEN - RS MONOMPIA KOTAMOBAGU
   ========================================================= */

const QUESTIONS = [
  "Apakah petugas memberikan pelayanan dengan ramah dan sopan?",
  "Apakah petugas memberikan informasi dengan jelas?",
  "Apakah proses pendaftaran mudah dilakukan?",
  "Apakah Anda merasa pelayanan diberikan dengan cepat?",
  "Apakah dokter memberikan penjelasan yang mudah dipahami?",
  "Apakah perawat memberikan pelayanan dengan baik dan ramah?",
  "Apakah petugas cepat merespon kebutuhan Anda?",
  "Apakah Anda merasa aman dan nyaman selama mendapatkan pelayanan?",
  "Apakah kebersihan rumah sakit sudah baik?",
  "Apakah fasilitas rumah sakit memadai?",
  "Apakah petugas menjaga privasi dan kerahasiaan Anda?",
  "Apakah proses administrasi/pembayaran mudah?",
  "Apakah Anda puas dengan pelayanan rumah sakit secara keseluruhan?",
  "Apakah Anda bersedia menggunakan kembali pelayanan dari rumah sakit ini?",
  "Apakah Anda bersedia merekomendasikan rumah sakit ini kepada keluarga/kerabat?"
];

const STORAGE_KEY = "survei_monompia_v1";

/*
  OPSIONAL: kirim data ke Google Sheets tanpa Apps Script.
  1. Buat Google Form, tambahkan pertanyaan q1..q15 (jawaban angka) dan saran (paragraf).
  2. Buka Form > Kirim > ikon <> untuk mendapatkan link prefill,
     lalu isi action dengan URL ".../formResponse" dan entries dengan ID "entry.xxxx".
  3. Hubungkan Form ke Google Sheets (tab Respons > Buat spreadsheet).
  Kosongkan action jika belum ingin mengirim ke Google Sheets.
*/
const GOOGLE_FORM = {
  action: "",
  entries: {
    // q1: "entry.111111111",
    // q2: "entry.222222222",
    // ...
    // saran: "entry.999999999"
  }
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);
const pageUrl = location.href.split("?")[0].split("#")[0];
const mode = new URLSearchParams(location.search).get("mode");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- INIT ---------- */
document.addEventListener("DOMContentLoaded", () => {
  buildQuestions();
  buildHealthBg();
  setupParallax();
  setupQR();
  setupMode();
  bindForm();
  setupProgress();
  bindReportButtons();
  renderReport();
});

/* ---------- PERTANYAAN (ACCORDION) ---------- */
function buildStars(n) {
  // Urutan 5 -> 1 dengan row-reverse di CSS agar tampil 1 -> 5 dari kiri
  return [5, 4, 3, 2, 1].map(v => `
    <input type="radio" id="q${n}-${v}" name="q${n}" value="${v}">
    <label for="q${n}-${v}" title="${v} bintang" aria-label="${v} bintang">★</label>`).join("");
}

function buildQuestions() {
  const box = $("#questions");
  let html = "";

  QUESTIONS.forEach((text, i) => {
    const n = i + 1;
    html += `
      <details class="q-item">
        <summary><span class="num">${n}</span><span>${text}</span></summary>
        <div class="q-body">
          <div class="stars">${buildStars(n)}</div>
          <small>1 = sangat tidak puas &middot; 5 = sangat puas</small>
        </div>
      </details>`;
  });

  // Pertanyaan 16: saran dan masukan (textbox)
  html += `
    <details class="q-item">
      <summary><span class="num">16</span><span>Saran dan masukan</span></summary>
      <div class="q-body">
        <textarea id="saran" rows="4" placeholder="Tuliskan saran Anda di sini..."></textarea>
      </div>
    </details>`;

  box.innerHTML = html;
}

/* ---------- ANIMASI IKON KESEHATAN ---------- */
function buildHealthBg() {
  if (reduceMotion) return;
  const icons = ["✚", "♥", "⚕", "✙", "♡", "✚"];
  $$(".health-bg").forEach(bg => fillHealthBg(bg, icons));
}

function fillHealthBg(bg, icons) {
  for (let i = 0; i < 24; i++) {
    const span = document.createElement("span");
    span.className = "h-icon";
    span.textContent = icons[i % icons.length];
    span.style.left = Math.random() * 100 + "%";
    span.style.fontSize = (14 + Math.random() * 26) + "px";
    span.style.animationDuration = (10 + Math.random() * 10) + "s";
    span.style.animationDelay = -(Math.random() * 15) + "s";
    bg.appendChild(span);
  }
}

/* ---------- PARALLAX ---------- */
function setupParallax() {
  if (reduceMotion) return;
  const layers = $$("[data-speed]");
  let ticking = false;

  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      layers.forEach(el => {
        const speed = parseFloat(el.dataset.speed);
        el.style.transform = `translate3d(0, ${y * speed}px, 0)`;
      });
      ticking = false;
    });
  }, { passive: true });
}

/* ---------- QR CODE ---------- */
function qrSrc(target) {
  return "https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&color=1e3a5f&bgcolor=ffffff&data=" +
    encodeURIComponent(target);
}

function setupQR() {
  $("#qrOnline").src = qrSrc(pageUrl + "?mode=online#survei");
  $("#qrLangsung").src = qrSrc(pageUrl + "?mode=langsung#survei");
}

/* ---------- MODE (online / langsung) ---------- */
function setupMode() {
  const badge = $("#modeBadge");
  if (mode === "langsung") {
    badge.textContent = "Mode: Isi Langsung di Rumah Sakit";
  } else if (mode === "online") {
    badge.textContent = "Mode: Isi Online";
  }
}

/* ---------- PENYIMPANAN ---------- */
function getRecords() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch (e) {
    return [];
  }
}

function saveRecord(record) {
  const records = getRecords();
  records.push(record);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch (e) {
    console.warn("Penyimpanan lokal tidak tersedia", e);
  }
}

function sendToGoogle(record) {
  if (!GOOGLE_FORM.action) return;
  const body = new URLSearchParams();
  Object.keys(GOOGLE_FORM.entries).forEach(key => {
    body.append(GOOGLE_FORM.entries[key], record[key] ?? "");
  });
  fetch(GOOGLE_FORM.action, { method: "POST", mode: "no-cors", body }).catch(() => {});
}

/* ---------- FORM SUBMIT ---------- */
function bindForm() {
  const form = $("#surveyForm");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const msg = $("#formMsg");
    msg.textContent = "";

    const record = {
      waktu: new Date().toLocaleString("id-ID"),
      mode: mode || "umum"
    };

    const missing = [];
    for (let n = 1; n <= QUESTIONS.length; n++) {
      const checked = form.querySelector(`input[name="q${n}"]:checked`);
      if (checked) {
        record["q" + n] = Number(checked.value);
      } else {
        missing.push(n);
      }
    }

    if (missing.length) {
      msg.textContent = "Mohon isi pertanyaan nomor: " + missing.join(", ");
      const item = $$(".q-item")[missing[0] - 1];
      item.open = true;
      item.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    record.saran = $("#saran").value.trim();

    saveRecord(record);
    sendToGoogle(record);

    form.reset();
    form.dispatchEvent(new Event("change"));
    $$(".q-item").forEach(d => d.open = false);
    form.classList.add("hidden");
    $("#thanks").classList.remove("hidden");
    $("#thanks").scrollIntoView({ behavior: "smooth", block: "center" });
    renderReport();

    // Untuk perangkat di lokasi: form kembali otomatis untuk responden berikutnya
    setTimeout(() => {
      $("#thanks").classList.add("hidden");
      form.classList.remove("hidden");
      $("#survei").scrollIntoView({ behavior: "smooth" });
    }, 6000);
  });
}

/* ---------- PROGRESS ---------- */
function setupProgress() {
  const form = $("#surveyForm");
  const update = () => {
    let done = 0;
    for (let n = 1; n <= QUESTIONS.length; n++) {
      if (form.querySelector(`input[name="q${n}"]:checked`)) done++;
    }
    $("#progressBar").style.width = Math.round((done / QUESTIONS.length) * 100) + "%";
    $("#progressText").textContent = `${done} dari ${QUESTIONS.length} pertanyaan terjawab`;
  };
  form.addEventListener("change", update);
  update();
}

/* ---------- LAPORAN ---------- */
function averageFor(records, key) {
  const values = records.map(r => r[key]).filter(v => typeof v === "number");
  if (!values.length) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function renderReport() {
  const records = getRecords();
  const tbody = $("#reportBody");
  $("#totalResp").textContent = records.length;

  let rows = "";
  const averages = [];

  QUESTIONS.forEach((text, i) => {
    const avg = averageFor(records, "q" + (i + 1));
    if (avg !== null) averages.push(avg);
    rows += `
      <tr>
        <td>${i + 1}</td>
        <td>${text}</td>
        <td>${avg === null ? "-" : avg.toFixed(2)}</td>
      </tr>`;
  });

  tbody.innerHTML = rows;

  const overall = averages.length
    ? (averages.reduce((a, b) => a + b, 0) / averages.length).toFixed(2)
    : "-";
  $("#avgAll").textContent = overall;
}

function bindReportButtons() {
  $("#btnCsv").addEventListener("click", downloadCsv);
  $("#btnClear").addEventListener("click", () => {
    if (confirm("Hapus semua data survei yang tersimpan di perangkat ini?")) {
      localStorage.removeItem(STORAGE_KEY);
      renderReport();
    }
  });
}

function csvEscape(value) {
  const s = value === undefined || value === null ? "" : String(value);
  return `"${s.replace(/"/g, '""')}"`;
}

function downloadCsv() {
  const records = getRecords();
  if (!records.length) {
    alert("Belum ada data survei untuk diunduh.");
    return;
  }

  const header = ["waktu", "mode"];
  for (let n = 1; n <= QUESTIONS.length; n++) header.push("q" + n);
  header.push("saran");

  const lines = [header.map(csvEscape).join(",")];
  records.forEach(r => {
    const row = [r.waktu, r.mode];
    for (let n = 1; n <= QUESTIONS.length; n++) row.push(r["q" + n]);
    row.push(r.saran);
    lines.push(row.map(csvEscape).join(","));
  });

  const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "laporan-survei-rs-monompia.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
