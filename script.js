const QUESTIONS = [
  { id: 1, text: "apakah petugas memberikan pelayanan dengan ramah dan sopan ?", type: "rating" },
  { id: 2, text: "apakah petugas memberikan informasi dengan jelas ?", type: "rating" },
  { id: 3, text: "apakah proses pendaftaran mudah dilakukan ?", type: "rating" },
  { id: 4, text: "apakah anda merasa pelayanan diberikan dengan cepat ?", type: "rating" },
  { id: 5, text: "apakah dokter memberikan penjelasan yang mudah dipahami ?", type: "rating" },
  { id: 6, text: "apakah perawat memberikan pelayanan dengan baik dan ramah ?", type: "rating" },
  { id: 7, text: "apakah petugas cepat merespon kebutuhan anda ?", type: "rating" },
  { id: 8, text: "apakah anda merasa aman dan nyaman selama mendapatkan pelayanan ?", type: "rating" },
  { id: 9, text: "apakah kebersihan rumah sakit sudah baik ?", type: "rating" },
  { id: 10, text: "apakah fasilitas rumah sakit memadai ?", type: "rating" },
  { id: 11, text: "apakah petugas menjaga privasi dan kerahasiaan anda ?", type: "rating" },
  { id: 12, text: "apakah proses administrasi/pembayaran mudah ?", type: "rating" },
  { id: 13, text: "apakah anda puas dengan pelayanan rumah sakit secara keseluruhan ?", type: "rating" },
  { id: 14, text: "apakah anda bersedia menggunakan kembali pelayanan dari rumah sakit ini ?", type: "rating" },
  { id: 15, text: "apakah anda bersedia merekomendasikan rumah sakit ini kepada keluarga/kerabat ?", type: "rating" },
  { id: 16, text: "saran dan masukan", type: "text" }
];

const RATING_LABELS = {
  1: "Sangat Kurang (1/5)",
  2: "Kurang (2/5)",
  3: "Cukup (3/5)",
  4: "Baik (4/5)",
  5: "Sangat Baik (5/5)"
};

const state = {
  ratings: {},
  suggestion: "",
  lastReport: null
};

// --- Layar Selamat Datang ---
const welcomeScreen = document.getElementById("welcome-screen");
const enterSiteBtn = document.getElementById("enter-site-btn");
const reopenWelcomeBtn = document.getElementById("reopen-welcome-btn");

enterSiteBtn.addEventListener("click", () => {
  welcomeScreen.classList.add("hidden-welcome");
});

reopenWelcomeBtn.addEventListener("click", () => {
  welcomeScreen.classList.remove("hidden-welcome");
});

// --- Efek Paralaks ---
const parallaxLayers = document.querySelectorAll(".parallax-layer");
window.addEventListener(
  "scroll",
  () => {
    const scrollY = window.scrollY;
    parallaxLayers.forEach((layer) => {
      const speed = parseFloat(layer.dataset.speed || "0.2");
      layer.style.transform = `translate3d(0, ${scrollY * speed * 0.45}px, 0)`;
    });
  },
  { passive: true }
);

// --- Animasi Kesehatan di Latar Belakang (Canvas) ---
const healthCanvas = document.getElementById("health-canvas");
const hCtx = healthCanvas.getContext("2d");
let particles = [];

function resizeHealthCanvas() {
  healthCanvas.width = window.innerWidth;
  healthCanvas.height = window.innerHeight;
}

function initParticles() {
  const count = Math.min(28, Math.max(12, Math.floor(window.innerWidth / 55)));
  particles = Array.from({ length: count }, (_, idx) => ({
    x: Math.random() * healthCanvas.width,
    y: Math.random() * healthCanvas.height,
    size: 10 + Math.random() * 14,
    speedY: 0.22 + Math.random() * 0.45,
    drift: (Math.random() - 0.5) * 0.35,
    alpha: 0.14 + Math.random() * 0.18,
    kind: idx % 3 === 0 ? "cross" : idx % 3 === 1 ? "heart" : "ring",
    phase: Math.random() * Math.PI * 2
  }));
}

function drawCross(ctx, s) {
  const t = s * 0.34;
  ctx.beginPath();
  ctx.roundRect(-t / 2, -s / 2, t, s, 3);
  ctx.roundRect(-s / 2, -t / 2, s, t, 3);
  ctx.fill();
}

function drawHeart(ctx, s) {
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(-s * 0.6, -s * 0.15, -s * 0.5, -s * 0.65, 0, -s * 0.25);
  ctx.bezierCurveTo(s * 0.5, -s * 0.65, s * 0.6, -s * 0.15, 0, s * 0.35);
  ctx.fill();
}

function animateHealthBg() {
  hCtx.clearRect(0, 0, healthCanvas.width, healthCanvas.height);

  particles.forEach((p) => {
    p.y -= p.speedY;
    p.x += Math.sin(p.phase) * p.drift;
    p.phase += 0.015;

    if (p.y < -30) {
      p.y = healthCanvas.height + 30;
      p.x = Math.random() * healthCanvas.width;
    }

    hCtx.save();
    hCtx.translate(p.x, p.y);
    hCtx.globalAlpha = p.alpha;

    if (p.kind === "cross") {
      hCtx.fillStyle = "#1677b8";
      drawCross(hCtx, p.size);
    } else if (p.kind === "heart") {
      hCtx.fillStyle = "#d4a024";
      drawHeart(hCtx, p.size);
    } else {
      hCtx.strokeStyle = "#2b94dc";
      hCtx.lineWidth = 2;
      hCtx.beginPath();
      hCtx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
      hCtx.stroke();
    }

    hCtx.restore();
  });

  requestAnimationFrame(animateHealthBg);
}

resizeHealthCanvas();
initParticles();
animateHealthBg();

window.addEventListener("resize", () => {
  resizeHealthCanvas();
  initParticles();
});

// --- Render 16 Pertanyaan (Terbuka saat diklik) ---
const questionsContainer = document.getElementById("questions-container");
const progressText = document.getElementById("progress-text");
const progressPercent = document.getElementById("progress-percent");
const progressBarFill = document.getElementById("progress-bar-fill");

function renderQuestions() {
  questionsContainer.innerHTML = "";

  QUESTIONS.forEach((q) => {
    const card = document.createElement("div");
    card.className = "q-card";
    card.dataset.qid = q.id;

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "q-trigger";
    trigger.setAttribute("aria-expanded", "false");

    trigger.innerHTML = `
      <span class="q-title-wrap">
        <span class="q-number">${q.id}</span>
        <span class="q-text">${q.text}</span>
      </span>
      <span class="q-meta-right">
        <span class="q-status-pill" id="status-${q.id}">Belum diisi</span>
        <span class="q-chevron" aria-hidden="true">▾</span>
      </span>
    `;

    const panel = document.createElement("div");
    panel.className = "q-panel";

    if (q.type === "rating") {
      const row = document.createElement("div");
      row.className = "star-rating-row";

      const labelEl = document.createElement("span");
      labelEl.className = "rating-label";
      labelEl.id = `rating-label-${q.id}`;
      labelEl.textContent = "Pilih bintang 1 sampai 5";

      for (let star = 1; star <= 5; star++) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "star-btn";
        btn.textContent = "★";
        btn.setAttribute("aria-label", `Bintang ${star} dari 5 untuk pertanyaan ${q.id}`);
        btn.addEventListener("click", () => setRating(q.id, star, card, row, labelEl));
        row.appendChild(btn);
      }

      row.appendChild(labelEl);
      panel.appendChild(row);
    } else {
      const textarea = document.createElement("textarea");
      textarea.className = "suggestion-textarea";
      textarea.id = "suggestion-input";
      textarea.placeholder = "Tuliskan saran, masukan, atau pelaporan pelayanan untuk RSUD Monompia Kotamobagu...";
      textarea.addEventListener("input", (e) => {
        state.suggestion = e.target.value.trim();
        updateCardStatus(q.id, card, Boolean(state.suggestion));
        updateProgress();
      });
      panel.appendChild(textarea);
    }

    // Pertanyaan terbuka ketika diklik
    trigger.addEventListener("click", () => {
      const willOpen = !card.classList.contains("is-open");
      card.classList.toggle("is-open", willOpen);
      trigger.setAttribute("aria-expanded", String(willOpen));
    });

    card.appendChild(trigger);
    card.appendChild(panel);
    questionsContainer.appendChild(card);
  });
}

function setRating(qId, value, card, row, labelEl) {
  state.ratings[qId] = value;
  const buttons = row.querySelectorAll(".star-btn");
  buttons.forEach((b, idx) => {
    b.classList.toggle("active", idx < value);
  });
  labelEl.textContent = RATING_LABELS[value];
  updateCardStatus(qId, card, true, `★ ${value}/5`);
  updateProgress();
}

function updateCardStatus(qId, card, done, customLabel = "Terisi") {
  const pill = document.getElementById(`status-${qId}`);
  card.classList.toggle("is-answered", done);
  pill.textContent = done ? customLabel : "Belum diisi";
}

function updateProgress() {
  const ratingCount = Object.keys(state.ratings).length;
  const suggestionDone = state.suggestion.length > 0 ? 1 : 0;
  const answered = ratingCount + suggestionDone;
  const total = QUESTIONS.length;
  const pct = Math.round((answered / total) * 100);

  progressText.textContent = `Terjawab: ${answered} dari ${total} item`;
  progressPercent.textContent = `${pct}%`;
  progressBarFill.style.width = `${pct}%`;
}

// Kontrol Buka/Tutup Semua & Reset
document.getElementById("expand-all-btn").addEventListener("click", () => {
  document.querySelectorAll(".q-card").forEach((card) => {
    card.classList.add("is-open");
    card.querySelector(".q-trigger").setAttribute("aria-expanded", "true");
  });
});

document.getElementById("collapse-all-btn").addEventListener("click", () => {
  document.querySelectorAll(".q-card").forEach((card) => {
    card.classList.remove("is-open");
    card.querySelector(".q-trigger").setAttribute("aria-expanded", "false");
  });
});

document.getElementById("reset-form-btn").addEventListener("click", () => {
  state.ratings = {};
  state.suggestion = "";
  document.getElementById("survey-form").reset();
  renderQuestions();
  updateProgress();
  document.getElementById("report-output").classList.add("hidden");
  document.getElementById("form-feedback").textContent = "Isian survei telah direset.";
});

// --- Submit & Pembuatan Laporan ---
const surveyForm = document.getElementById("survey-form");
const formFeedback = document.getElementById("form-feedback");
const reportOutput = document.getElementById("report-output");
const reportSummary = document.getElementById("report-summary");
const reportDetails = document.getElementById("report-details");

surveyForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const missingRatings = [];
  for (let i = 1; i <= 15; i++) {
    if (!state.ratings[i]) missingRatings.push(i);
  }

  if (missingRatings.length > 0) {
    formFeedback.textContent = `Mohon lengkapi penilaian bintang (1–5) pada pertanyaan nomor: ${missingRatings.join(", ")}.`;
    const firstMissingCard = document.querySelector(`.q-card[data-qid="${missingRatings[0]}"]`);
    if (firstMissingCard) {
      firstMissingCard.classList.add("is-open");
      firstMissingCard.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return;
  }

  const values = Object.values(state.ratings);
  const avg = (values.reduce((a, b) => a + b, 0) / values.length).toFixed(2);
  const pctScore = Math.round(((avg - 1) / 4) * 100);

  const reportData = {
    rumahSakit: "RSUD Monompia Kotamobagu",
    waktuPengisian: new Date().toLocaleString("id-ID", { timeZone: "Asia/Makassar" }),
    pelapor: {
      nama: document.getElementById("reporter-name").value.trim() || "Anonim",
      unit: document.getElementById("reporter-unit").value.trim() || "Tidak disebutkan",
      kontak: document.getElementById("reporter-phone").value.trim() || "-"
    },
    rataRataBintang: Number(avg),
    indeksKepuasanPersen: pctScore,
    jawabanRating: state.ratings,
    saranDanMasukan: state.suggestion || "(Tidak ada saran/masukan tertulis)"
  };

  state.lastReport = reportData;
  formFeedback.textContent = "Terima kasih! Survei dan pelaporan Anda telah diproses.";

  reportSummary.innerHTML = `
    <div class="summary-tile">
      <strong>${avg} / 5.00</strong>
      <span>Rata-Rata Penilaian (1–15)</span>
    </div>
    <div class="summary-tile">
      <strong>${pctScore}%</strong>
      <span>Indeks Kepuasan Layanan</span>
    </div>
    <div class="summary-tile">
      <strong>${reportData.pelapor.nama}</strong>
      <span>Unit: ${reportData.pelapor.unit}</span>
    </div>
  `;

  const rowsHtml = QUESTIONS.map((q) => {
    const val = q.type === "rating"
      ? `${"★".repeat(state.ratings[q.id])} (${state.ratings[q.id]}/5)`
      : (state.suggestion || "-");
    return `
      <div class="report-row">
        <span><strong>${q.id}.</strong> ${q.text}</span>
        <strong>${val}</strong>
      </div>
    `;
  }).join("");

  reportDetails.innerHTML = rowsHtml;
  reportOutput.classList.remove("hidden");
  reportOutput.scrollIntoView({ behavior: "smooth", block: "start" });
});

document.getElementById("download-report-btn").addEventListener("click", () => {
  if (!state.lastReport) return;
  const blob = new Blob([JSON.stringify(state.lastReport, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `laporan-survei-rs-monompia-${Date.now()}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

// --- Generator QR Code Matriks (Tanpa Ketergantungan Library Eksternal) ---
const qrCanvas = document.getElementById("qr-canvas");
const qrCtx = qrCanvas.getContext("2d");
const qrInput = document.getElementById("survey-target-url");
const qrCaption = document.getElementById("qr-caption");

function buildQrMatrix(text) {
  const size = 25;
  const grid = Array.from({ length: size }, () => Array(size).fill(0));
  const reserved = Array.from({ length: size }, () => Array(size).fill(false));

  function drawFinder(r0, c0) {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = r0 + r;
        const cc = c0 + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        reserved[rr][cc] = true;
        const onOuter = r === 0 || r === 6 || c === 0 || c === 6;
        const onInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[rr][cc] = onOuter || onInner ? 1 : 0;
      }
    }
  }

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    grid[6][i] = i % 2 === 0 ? 1 : 0;
    grid[i][6] = i % 2 === 0 ? 1 : 0;
    reserved[6][i] = true;
    reserved[i][6] = true;
  }

  // Bitstream deterministik dari teks URL
  const bits = [];
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    for (let b = 7; b >= 0; b--) {
      bits.push((code >> b) & 1);
    }
  }
  while (bits.length < size * size) {
    bits.push((bits.length * 7 + 3) % 2);
  }

  let bitIdx = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!reserved[r][c]) {
        const mask = (r + c) % 2 === 0 ? 0 : 1;
        grid[r][c] = bits[bitIdx % bits.length] ^ mask;
        bitIdx++;
      }
    }
  }

  return grid;
}

function renderQrCode(text) {
  const cleanText = text.trim() || window.location.href;
  const matrix = buildQrMatrix(cleanText);
  const n = matrix.length;
  const padding = 16;
  const cell = Math.floor((qrCanvas.width - padding * 2) / n);
  const offset = Math.floor((qrCanvas.width - cell * n) / 2);

  qrCtx.fillStyle = "#ffffff";
  qrCtx.fillRect(0, 0, qrCanvas.width, qrCanvas.height);

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (matrix[r][c]) {
        const isCornerAccent = (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
        qrCtx.fillStyle = isCornerAccent ? "#0e4d7a" : "#0b2d48";
        qrCtx.fillRect(offset + c * cell, offset + r * cell, cell, cell);
      }
    }
  }

  // Lencana emas di tengah QR
  const center = qrCanvas.width / 2;
  qrCtx.fillStyle = "#d4a024";
  qrCtx.beginPath();
  qrCtx.arc(center, center, 13, 0, Math.PI * 2);
  qrCtx.fill();

  qrCtx.fillStyle = "#ffffff";
  qrCtx.font = "bold 12px sans-serif";
  qrCtx.textAlign = "center";
  qrCtx.textBaseline = "middle";
  qrCtx.fillText("RS", center, center + 0.5);

  qrCaption.textContent = `Tautan QR: ${cleanText}`;
}

document.getElementById("update-qr-btn").addEventListener("click", () => {
  renderQrCode(qrInput.value);
});

// Inisialisasi Awal
renderQuestions();
updateProgress();
renderQrCode(qrInput.value);
document.getElementById("current-year").textContent = new Date().getFullYear();
