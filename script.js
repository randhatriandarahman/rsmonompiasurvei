/* ============================================================
   Kuisioner Kepuasan — RS Monompia Kotamobagu
   Fitur: rating bintang, progres, validasi, ringkasan hasil,
   paralaks gulir, animasi reveal, dan penyimpanan lokal.
   ============================================================ */

"use strict";

/* ---------- Data pertanyaan ---------- */
const QUESTIONS = [
  "Apakah petugas memberikan pelayanan dengan ramah dan sopan?",
  "Apakah petugas memberikan informasi dengan jelas?",
  "Apakah proses pendaftaran mudah dilakukan?",
  "Apakah Anda merasa pelayanan diberikan dengan cepat?",
  "Apakah dokter memberikan penjelasan yang mudah dipahami?",
  "Apakah perawat memberikan pelayanan dengan baik dan ramah?",
  "Apakah petugas cepat merespons kebutuhan Anda?",
  "Apakah Anda merasa aman dan nyaman selama mendapatkan pelayanan?",
  "Apakah kebersihan rumah sakit sudah baik?",
  "Apakah fasilitas rumah sakit memadai?",
  "Apakah petugas menjaga privasi dan kerahasiaan Anda?",
  "Apakah proses administrasi/pembayaran mudah?",
  "Apakah Anda puas dengan pelayanan rumah sakit secara keseluruhan?",
  "Apakah Anda bersedia menggunakan kembali pelayanan dari rumah sakit ini?",
  "Apakah Anda bersedia merekomendasikan rumah sakit ini kepada keluarga/kerabat?"
];

const RATING_LABELS = [
  "",
  "1 — Sangat Tidak Puas",
  "2 — Kurang Puas",
  "3 — Cukup Puas",
  "4 — Puas",
  "5 — Sangat Puas"
];

const STAR_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.94 6.32 6.92.62-5.23 4.57 1.55 6.84L12 17.68l-6.18 3.27 1.55-6.84L2.14 9.54l6.92-.62L12 2.6z"/></svg>';

/* ---------- State ---------- */
const state = {
  answers: {} // key: "q1".."q15", value: 1..5
};

/* ---------- Elemen DOM ---------- */
const listEl = document.getElementById("questionList");
const formEl = document.getElementById("surveyForm");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");
const progressPct = document.getElementById("progressPct");
const formError = document.getElementById("formError");
const resultCard = document.getElementById("resultCard");

/* ============================================================
   Render daftar pertanyaan (15 bintang + 1 textarea)
   ============================================================ */
function renderQuestions() {
  QUESTIONS.forEach((text, idx) => {
    const q = idx + 1;
    const card = document.createElement("article");
    card.className = "question-card reveal";
    card.dataset.qid = "q" + q;
    card.innerHTML = `
      <div class="q-badge" aria-hidden="true">${q}</div>
      <div class="q-body">
        <p class="q-text">${q}. ${text}</p>
        <div class="stars" role="radiogroup" aria-label="Penilaian bintang untuk pertanyaan ${q}">
          ${[1, 2, 3, 4, 5].map(v => `
            <button type="button" class="star-btn" role="radio"
              data-q="q${q}" data-v="${v}" aria-checked="false"
              aria-label="Bintang ${v}, ${RATING_LABELS[v].split(" — ")[1]}">
              ${STAR_SVG}
            </button>`).join("")}
        </div>
        <p class="rating-label" data-label="q${q}">Belum dinilai</p>
      </div>`;
    listEl.appendChild(card);
  });

  /* Pertanyaan 16: saran dan masukan */
  const saranCard = document.createElement("article");
  saranCard.className = "question-card suggestion-card reveal";
  saranCard.dataset.qid = "q16";
  saranCard.innerHTML = `
    <div class="q-badge" aria-hidden="true">16</div>
    <div class="q-body">
      <p class="q-text">16. Saran dan masukan Anda untuk Rumah Sakit Monompia</p>
      <label class="field">
        <span>Tuliskan saran, harapan, atau kritik yang membangun</span>
        <textarea id="suggestionText" maxlength="600"
          placeholder="Contoh: Pelayanan poliklinik sudah ramah, hanya saja waktu tunggu masih bisa dipercepat…"></textarea>
      </label>
      <p class="char-count"><span id="charCount">0</span>/600 karakter</p>
    </div>`;
  listEl.appendChild(saranCard);

  /* Event: klik bintang */
  listEl.querySelectorAll(".star-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const q = btn.dataset.q;
      const v = Number(btn.dataset.v);
      state.answers[q] = v;
      paintStars(q, v);
      updateProgress();
    });
  });

  /* Event: teks saran + counter */
  const ta = document.getElementById("suggestionText");
  ta.addEventListener("input", () => {
    document.getElementById("charCount").textContent = ta.value.length;
  });
}

/* ---------- Gambar bintang terpilih ---------- */
function paintStars(q, value) {
  const card = listEl.querySelector(`[data-qid="${q}"]`);
  card.querySelectorAll(".star-btn").forEach(btn => {
    const on = Number(btn.dataset.v) <= value;
    btn.classList.toggle("on", on);
    btn.setAttribute("aria-checked", on && Number(btn.dataset.v) === value ? "true" : "false");
  });
  const label = card.querySelector(".rating-label");
  label.textContent = RATING_LABELS[value];
  label.classList.add("chosen");
  card.classList.add("answered");
}

/* ---------- Progres pengisian ---------- */
function updateProgress() {
  const count = QUESTIONS.filter((_, i) => state.answers["q" + (i + 1)]).length;
  const pct = Math.round((count / QUESTIONS.length) * 100);
  progressFill.style.width = pct + "%";
  progressPct.textContent = pct + "%";
  progressText.textContent = `${count} dari ${QUESTIONS.length} pertanyaan terjawab`;
  return count;
}

/* ============================================================
   Validasi & kirim
   ============================================================ */
formEl.addEventListener("submit", (e) => {
  e.preventDefault();
  formError.hidden = true;

  const missing = [];
  QUESTIONS.forEach((_, i) => {
    if (!state.answers["q" + (i + 1)]) missing.push(i + 1);
  });

  if (missing.length) {
    formError.textContent =
      `Masih ada ${missing.length} pertanyaan belum diberi bintang: nomor ${missing.join(", ")}. Silakan lengkapi terlebih dahulu.`;
    formError.hidden = false;
    const firstCard = listEl.querySelector(`[data-qid="q${missing[0]}"]`);
    firstCard.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  submitSurvey();
});

function getLevel(avg) {
  if (avg >= 4.5) return "Sangat Puas";
  if (avg >= 3.5) return "Puas";
  if (avg >= 2.5) return "Cukup Puas";
  if (avg >= 1.5) return "Kurang Puas";
  return "Sangat Tidak Puas";
}

function submitSurvey() {
  const values = QUESTIONS.map((_, i) => state.answers["q" + (i + 1)]);
  const avg = values.reduce((a, b) => a + b, 0) / values.length;

  /* Data identitas (opsional) */
  const f = document.getElementById("identityForm");
  const identity = {
    nama: f.nama.value.trim(),
    umur: f.umur.value.trim(),
    jk: f.jk.value,
    layanan: f.layanan.value,
    tanggal: f.tanggal.value
  };
  const saran = document.getElementById("suggestionText").value.trim();
  const now = new Date();

  /* Simpan ke penyimpanan lokal perangkat */
  try {
    const log = JSON.parse(localStorage.getItem("rsm_kuesioner_responses") || "[]");
    log.push({
      waktu: now.toISOString(),
      rataRata: Number(avg.toFixed(2)),
      level: getLevel(avg),
      jawaban: { ...state.answers },
      saran,
      identitas: identity
    });
    localStorage.setItem("rsm_kuesioner_responses", JSON.stringify(log));
  } catch (err) { /* penyimpanan lokal tidak tersedia; lanjut menampilkan hasil */ }

  renderResult(avg, identity, saran, now);
  resultCard.hidden = false;
  resultCard.scrollIntoView({ behavior: "smooth", block: "start" });
}

function renderResult(avg, identity, saran, now) {
  document.getElementById("avgScore").textContent = avg.toFixed(1);
  document.getElementById("resultLevel").textContent =
    `Tingkat Kepuasan: ${getLevel(avg)}`;

  /* Bintang hasil */
  const starWrap = document.getElementById("resultStars");
  starWrap.innerHTML = "";
  const full = Math.round(avg);
  for (let i = 1; i <= 5; i++) {
    const span = document.createElement("span");
    span.innerHTML = STAR_SVG;
    if (i > full) span.classList.add("off");
    starWrap.appendChild(span);
  }

  /* Rincian */
  const detail = document.getElementById("resultDetail");
  const rows = [
    ["Tanggal Pengisian", now.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })],
    ["Responden", identity.nama || "Tidak diisi (anonim)"]
  ];
  if (identity.layanan) rows.push(["Jenis Pelayanan", identity.layanan]);
  if (identity.umur) rows.push(["Umur", `${identity.umur} tahun`]);
  rows.push(["Pertanyaan Terjawab", `${QUESTIONS.length} dari ${QUESTIONS.length}`]);
  if (saran) rows.push(["Saran & Masukan", saran.length > 90 ? saran.slice(0, 90) + "…" : saran]);

  detail.innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
}

/* ---------- Tombol reset & cetak ---------- */
document.getElementById("resetBtn").addEventListener("click", () => {
  state.answers = {};
  document.getElementById("identityForm").reset();
  document.getElementById("suggestionText").value = "";
  document.getElementById("charCount").textContent = "0";

  listEl.querySelectorAll(".question-card").forEach(card => {
    card.classList.remove("answered");
    card.querySelectorAll(".star-btn").forEach(b => {
      b.classList.remove("on");
      b.setAttribute("aria-checked", "false");
    });
    const label = card.querySelector(".rating-label");
    if (label) { label.textContent = "Belum dinilai"; label.classList.remove("chosen"); }
  });

  updateProgress();
  formError.hidden = true;
  resultCard.hidden = true;
  document.getElementById("kuisioner").scrollIntoView({ behavior: "smooth", block: "start" });
});

document.getElementById("printBtn").addEventListener("click", () => window.print());

/* ============================================================
   Paralaks gulir (requestAnimationFrame)
   ============================================================ */
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const layers = document.querySelectorAll("[data-parallax]");

function applyParallax() {
  const y = window.scrollY;
  layers.forEach(layer => {
    const speed = Number(layer.dataset.parallax);
    layer.style.transform = `translate3d(0, ${y * speed}px, 0)`;
  });
}

if (!reducedMotion) {
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(() => {
        applyParallax();
        ticking = false;
      });
    }
  }, { passive: true });
  applyParallax();
}

/* ============================================================
   Render legenda bintang di bagian petunjuk
   ============================================================ */
document.querySelectorAll(".scale-stars").forEach(el => {
  const n = Number(el.dataset.stars);
  el.innerHTML = Array.from({ length: n }, () => STAR_SVG).join("");
});

/* ---------- Prefill tanggal kunjungan = hari ini ---------- */
(function prefillDate() {
  const input = document.getElementById("tanggalKunjungan");
  const today = new Date();
  const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  input.value = iso;
  input.max = iso;
})();

/* ---------- Tahun footer ---------- */
document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Inisialisasi ---------- */
renderQuestions();
updateProgress();
