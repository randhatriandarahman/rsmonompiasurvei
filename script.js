/* =========================================
   DATA LAYANAN
   ========================================= */
const SERVICES = [
  { id: "igd",         nama: "Instalasi Gawat Darurat (IGD)" },
  { id: "rajal",       nama: "Rawat Jalan" },
  { id: "ranap",       nama: "Rawat Inap" },
  { id: "pendaftaran", nama: "Pendaftaran & Administrasi" },
  { id: "laboratorium",nama: "Laboratorium" },
  { id: "farmasi",     nama: "Farmasi" },
  { id: "radiologi",   nama: "Radiologi" }
];

/* =========================================
   15 PERTANYAAN (rating 1-5)
   ========================================= */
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

/* =========================================
   KONFIGURASI GOOGLE FORM (tanpa Apps Script)
   Cara: buat Google Form, lalu klik titik tiga > "Dapatkan link yang sudah diisi".
   Isi semua jawaban dummy, salin link, dan ambil nilai "entry.xxxx" tiap pertanyaan.
   Ganti URL dan ID entry di bawah ini.
   ========================================= */
const CONFIG = {
  formUrl: "https://docs.google.com/forms/d/e/GANTI_ID_FORM/formResponse",
  entries: {
    layanan: "entry.LAYANAN",
    q: [
      "entry.Q1", "entry.Q2", "entry.Q3", "entry.Q4", "entry.Q5",
      "entry.Q6", "entry.Q7", "entry.Q8", "entry.Q9", "entry.Q10",
      "entry.Q11", "entry.Q12", "entry.Q13", "entry.Q14", "entry.Q15"
    ],
    saran: "entry.SARAN"
  }
};

const isFormConfigured = !CONFIG.formUrl.includes("GANTI_ID_FORM");

/* =========================================
   HELPER
   ========================================= */
const $ = (selector) => document.querySelector(selector);

/* =========================================
   ISI DROPDOWN LAYANAN
   ========================================= */
function buildServiceSelect() {
  const select = $("#layanan");
  select.innerHTML =
    '<option value="">-- Pilih layanan --</option>' +
    SERVICES.map(s => `<option value="${s.id}">${s.nama}</option>`).join("");

  // Jika datang dari QR (?layanan=igd), layanan otomatis terpilih
  const preset = new URLSearchParams(window.location.search).get("layanan");
  if (preset && SERVICES.some(s => s.id === preset)) {
    select.value = preset;
  }
}

/* =========================================
   ISI 15 PERTANYAAN BINTANG
   ========================================= */
function buildQuestions() {
  $("#questions").innerHTML = QUESTIONS.map((q, i) => {
    const n = i + 1;
    const stars = [1, 2, 3, 4, 5].map(v => `
      <input type="radio" id="q${n}_${v}" name="q${n}" value="${v}">
      <label for="q${n}_${v}" aria-label="${v} bintang">★<small>${v}</small></label>
    `).join("");

    return `
      <fieldset class="q" data-q="${n}">
        <legend>${n}. ${q}</legend>
        <div class="stars">${stars}</div>
      </fieldset>`;
  }).join("");

  // Warnai bintang sampai nilai yang dipilih
  $("#questions").addEventListener("change", (e) => {
    if (e.target.type !== "radio") return;
    const fieldset = e.target.closest("fieldset");
    const value = Number(e.target.value);
    fieldset.querySelectorAll("label").forEach((label, idx) => {
      label.classList.toggle("on", idx < value);
    });
    fieldset.classList.remove("invalid");
  });
}

/* =========================================
   QR CODE PER LAYANAN
   ========================================= */
function buildServiceCards() {
  const grid = $("#serviceGrid");
  const baseUrl = window.location.href.split("?")[0].split("#")[0];

  grid.innerHTML = SERVICES.map(s => `
    <div class="service-card">
      <h3>${s.nama}</h3>
      <div class="qr-box" id="qr-${s.id}"></div>
      <a class="dl" href="#survei" data-layanan="${s.id}">Isi survei layanan ini</a>
    </div>
  `).join("");

  SERVICES.forEach(s => {
    const container = document.getElementById("qr-" + s.id);
    const url = `${baseUrl}?layanan=${s.id}`;

    if (typeof QRCode === "undefined") {
      container.textContent = url; // fallback jika library QR gagal dimuat
      return;
    }

    new QRCode(container, {
      text: url,
      width: 150,
      height: 150,
      colorDark: "#1f3a4d",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.M
    });
  });

  // Klik "Isi survei layanan ini" otomatis memilih layanan di form
  grid.addEventListener("click", (e) => {
    const link = e.target.closest("[data-layanan]");
    if (link) {
      $("#layanan").value = link.dataset.layanan;
    }
  });
}

/* =========================================
   PARALLAX (ringan, aman di mobile)
   ========================================= */
function initParallax() {
  const layers = document.querySelectorAll("[data-speed]");
  if (!layers.length) return;

  let ticking = false;
  const update = () => {
    const y = window.scrollY;
    layers.forEach(layer => {
      const speed = parseFloat(layer.dataset.speed);
      layer.style.transform = `translate3d(0, ${y * speed}px, 0)`;
    });
    ticking = false;
  };

  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });

  update();
}

/* =========================================
   VALIDASI & KIRIM FORM
   ========================================= */
function validateForm() {
  const layanan = $("#layanan").value;
  if (!layanan) {
    return { ok: false, message: "Silakan pilih layanan terlebih dahulu.", focus: $("#layanan") };
  }

  let firstMissing = null;
  for (let n = 1; n <= 15; n++) {
    const fieldset = document.querySelector(`fieldset[data-q="${n}"]`);
    if (!fieldset.querySelector("input:checked")) {
      fieldset.classList.add("invalid");
      if (!firstMissing) firstMissing = fieldset;
    }
  }

  if (firstMissing) {
    return { ok: false, message: "Mohon isi semua penilaian bintang (pertanyaan 1-15).", focus: firstMissing };
  }

  return { ok: true };
}

function buildPayload() {
  const data = new URLSearchParams();
  data.append(CONFIG.entries.layanan, $("#layanan").value);

  for (let n = 1; n <= 15; n++) {
    const checked = document.querySelector(`input[name="q${n}"]:checked`);
    data.append(CONFIG.entries.q[n - 1], checked.value);
  }

  data.append(CONFIG.entries.saran, $("#saran").value.trim());
  return data;
}

function initForm() {
  const form = $("#surveyForm");
  const msg = $("#formMsg");
  const btn = form.querySelector("button[type='submit']");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg.textContent = "";

    const check = validateForm();
    if (!check.ok) {
      msg.textContent = check.message;
      check.focus.scrollIntoView({ behavior: "smooth", block: "center" });
      if (check.focus.focus) check.focus.focus();
      return;
    }

    const payload = buildPayload();
    btn.disabled = true;
    btn.textContent = "Mengirim...";

    try {
      if (isFormConfigured) {
        // mode no-cors: Google Form menerima data meski respons tidak bisa dibaca browser
        await fetch(CONFIG.formUrl, { method: "POST", mode: "no-cors", body: payload });
      } else {
        console.warn("Google Form belum dikonfigurasi. Data yang akan dikirim:", Object.fromEntries(payload));
      }

      form.classList.add("hidden");
      $("#thanks").classList.remove("hidden");
      $("#thanks").scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (err) {
      msg.textContent = "Gagal mengirim. Periksa koneksi internet Anda lalu coba lagi.";
    } finally {
      btn.disabled = false;
      btn.textContent = "Kirim Survei";
    }
  });

  $("#resetBtn").addEventListener("click", () => {
    form.reset();
    form.querySelectorAll("label.on").forEach(l => l.classList.remove("on"));
    form.querySelectorAll("fieldset.invalid").forEach(f => f.classList.remove("invalid"));
    msg.textContent = "";
    $("#thanks").classList.add("hidden");
    form.classList.remove("hidden");
    $("#survei").scrollIntoView({ behavior: "smooth" });
  });
}

/* =========================================
   INISIALISASI
   ========================================= */
document.addEventListener("DOMContentLoaded", () => {
  $("#year").textContent = new Date().getFullYear();
  buildServiceSelect();
  buildQuestions();
  buildServiceCards();
  initForm();
  initParallax();
});
