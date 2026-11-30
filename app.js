/**
 * AgriSafe AR - Main Application Logic
 * Platform: Web App (WebAR Tanpa Instalasi)
 * Tim: 4 Mahasiswa Terintegrasi
 */

// ==========================================
// 1. APPLICATION STATE
// ==========================================
const appState = {
  currentView: 'view-home',
  cameraStream: null,
  isCameraActive: false,
  materiStep: 0,
  
  // User Profile
  user: {
    name: 'Gilang Hanif Yuananta',
    email: 'gilang@gmail.com',
    role: 'Praktisi Pertanian',
    scanHistory: [
      { id: 1, title: 'Simulasi AR Petani Lengkap', date: 'Hari ini, 10:15 WIB', type: '3D APD Scan' }
    ],
    quizHistory: [
      { id: 1, score: 80, date: 'Kemarin, 14:30 WIB', badge: 'Bagus! Pemahaman sudah baik' }
    ]
  },

  // Wind Simulation State
  wind: {
    direction: 'right-to-left', // default as in mockup: Dari Kanan ke Kiri
    animationId: null,
    particles: []
  },

  // Quiz State
  quiz: {
    currentIndex: 0,
    selectedOption: null,
    hasAnswered: false,
    score: 0,
    correctCount: 0,
    questions: [
      {
        question: "Apa yang harus dilakukan saat menyemprot pestisida?",
        options: [
          "Menggunakan APD",
          "Menyemprot saat angin kencang",
          "Tidak perlu memakai masker"
        ],
        answer: 0,
        explanation: "Penggunaan APD lengkap (masker/respirator, kacamata, sarung tangan, wearpack, dan boot) adalah kewajiban mutlak sebelum menyemprot."
      },
      {
        question: "Bagaimana posisi tubuh yang aman terhadap hembusan arah angin?",
        options: [
          "Menghadap langsung ke arah hembusan angin",
          "Membelakangi arah angin (angin meniup menjauh)",
          "Bebas tanpa mempedulikan arah angin"
        ],
        answer: 1,
        explanation: "Petani wajib membelakangi angin agar partikel kabut pestisida ditiup menjauhi tubuh dan tidak mengenai wajah."
      },
      {
        question: "Berapa kali botol bekas pestisida wajib dibilas sebelum dilubangi (Metode 3K)?",
        options: [
          "1 kali bilas cepat",
          "3 kali pembilasan (air bilasan dimasukkan tangki)",
          "Tidak perlu dibilas langsung dibuang ke parit"
        ],
        answer: 1,
        explanation: "Metode 3K mewajibkan 3 kali pembilasan, lalu wadah dirusak/dilubangi agar tidak disalahgunakan untuk tempat makan/minum."
      },
      {
        question: "Kapan waktu terbaik untuk melakukan penyemprotan pestisida di lahan sawah?",
        options: [
          "Siang hari saat terik matahari panas (pukul 12.00–14.00)",
          "Pagi hari (06.00–09.00) atau sore hari (15.00–17.00)",
          "Saat hujan lebat sedang turun"
        ],
        answer: 1,
        explanation: "Penyemprotan paling efektif pagi atau sore hari saat suhu sejuk dan angin tenang. Terik matahari membuat larutan menguap terlalu cepat."
      },
      {
        question: "Apa tindakan pertama jika kulit terkena tumpahan larutan pestisida pekat?",
        options: [
          "Segera cuci dengan air mengalir dan sabun selama 15 menit",
          "Dibiarkan saja sampai mengering sendiri",
          "Diusap dengan kain kotor di sawah"
        ],
        answer: 0,
        explanation: "Bilas segera dengan air bersih mengalir dan sabun untuk meminimalkan penyerapan racun kimia melalui pori-pori kulit."
      }
    ]
  },

  // Materi Educational Modules
  materiModules: [
    {
      title: "Pestisida dan Keselamatan Kerja",
      pill: "Modul 1 dari 3",
      desc: "Pestisida adalah bahan kimia untuk mengendalikan hama dan penyakit tanaman. Pengguna perlu memperhatikan cara penggunaan yang aman guna mencegah bahaya keracunan pada manusia dan hewan ternak.",
      bullets: [
        "Pestisida diserap melalui 3 jalur utama: pernapasan, kulit, dan pencernaan.",
        "Gunakan simbol racun pada kemasan (Sangat Beracun, Berbahaya, Perhatian) sebagai panduan risiko.",
        "Jangan makan, minum, atau merokok selama proses penanganan dan aplikasi pestisida."
      ]
    },
    {
      title: "Prinsip 5 Tepat Penyemprotan K3",
      pill: "Modul 2 dari 3",
      desc: "Keberhasilan pengendalian hama dan keselamatan kerja berlandaskan 5 prinsip standar pertanian presisi:",
      bullets: [
        "1. Tepat Sasaran: Target hama tanaman terbidik secara terarah.",
        "2. Tepat Jenis Pestisida: Memilih formulasi yang terdaftar resmi dan sesuai sasaran.",
        "3. Tepat Waktu: Lakukan pada pagi hari (06.00–09.00) atau sore hari saat suhu sejuk.",
        "4. Tepat Dosis: Gunakan takaran konsentrasi sesuai label anjuran resmi.",
        "5. Tepat Cara: Nozel yang presisi dan posisi operator selalu membelakangi angin."
      ]
    },
    {
      title: "Pengelolaan Limbah Wadah (Metode 3K)",
      pill: "Modul 3 dari 3",
      desc: "Limbah wadah pestisida berkategori B3 (Bahan Berbahaya dan Beracun) sehingga dilarang dibuang sembarangan:",
      bullets: [
        "Kuras & Bilas: Bilas botol kosong 3 kali, tuangkan air bilasan ke dalam tangki.",
        "Keringkan & Rusak: Buat lubang di dasar wadah agar tidak dapat digunakan wadah makanan/minuman.",
        "Kubur / Kumpulkan: Serahkan ke pengepul limbah B3 pertanian atau kubur di area terisolir."
      ]
    }
  ]
};

// ==========================================
// 2. INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  loadFromLocalStorage();
  initWindCanvas();
  renderMateriModule(0);
  initQuiz();
});

// ==========================================
// 3. NAVIGATION CONTROLLER
// ==========================================
function navigateTo(viewId) {
  appState.currentView = viewId;

  // Toggle active view
  const views = document.querySelectorAll('.app-view');
  views.forEach(v => v.classList.remove('active'));

  const target = document.getElementById(viewId);
  if (target) {
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Update bottom nav highlighting
  updateBottomNav(viewId);

  // View lifecycle handlers
  if (viewId === 'view-wind') {
    startWindAnimation();
  } else {
    stopWindAnimation();
  }

  if (viewId === 'view-ar') {
    startCameraFeed();
    logScanActivity();
  } else {
    stopCameraFeed();
  }
}

function updateBottomNav(viewId) {
  const map = {
    'view-home': 'nav-btn-home',
    'view-ar': 'nav-btn-scan',
    'view-education': 'nav-btn-katalog',
    'view-apd': 'nav-btn-katalog',
    'view-wind': 'nav-btn-home',
    'view-quiz': 'nav-btn-home',
    'view-evaluation': 'nav-btn-home',
    'view-profile': 'nav-btn-profile'
  };

  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  const activeBtnId = map[viewId];
  if (activeBtnId) {
    const el = document.getElementById(activeBtnId);
    if (el) el.classList.add('active');
  }
}

// ==========================================
// 4. SCREEN 2: MATERI EDUKASI LOGIC
// ==========================================
function renderMateriModule(index) {
  const m = appState.materiModules[index];
  if (!m) return;
  appState.materiStep = index;

  document.getElementById('materiStepPill').innerText = m.pill;
  document.getElementById('materiTitle').innerText = m.title;
  document.getElementById('materiDesc').innerText = m.desc;

  const contentDiv = document.getElementById('materiDynamicContent');
  let html = '<ul class="info-bullet-list">';
  m.bullets.forEach(b => {
    html += `<li>${b}</li>`;
  });
  html += '</ul>';
  contentDiv.innerHTML = html;

  const btnNext = document.getElementById('btnNextMateri');
  if (index === appState.materiModules.length - 1) {
    btnNext.innerText = "Lanjut ke Panduan APD →";
  } else {
    btnNext.innerText = "Selanjutnya →";
  }
}

function nextMateriModule() {
  if (appState.materiStep < appState.materiModules.length - 1) {
    renderMateriModule(appState.materiStep + 1);
  } else {
    navigateTo('view-apd');
  }
}

// ==========================================
// 5. SCREEN 3: SIMULASI WEBAR & CAMERA
// ==========================================
async function startCameraFeed() {
  const video = document.getElementById('arVideoFeed');
  const fallback = document.getElementById('arCameraFallback');
  
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    if (fallback) fallback.style.display = 'block';
    if (video) video.style.display = 'none';
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
    });
    appState.cameraStream = stream;
    appState.isCameraActive = true;
    if (video) {
      video.srcObject = stream;
      video.style.display = 'block';
    }
    if (fallback) fallback.style.display = 'none';
  } catch (err) {
    console.warn("Akses kamera tidak diizinkan atau tidak tersedia di perangkat ini:", err);
    if (fallback) fallback.style.display = 'block';
    if (video) video.style.display = 'none';
  }
}

function stopCameraFeed() {
  if (appState.cameraStream) {
    appState.cameraStream.getTracks().forEach(track => track.stop());
    appState.cameraStream = null;
    appState.isCameraActive = false;
  }
}

function toggleCameraAR() {
  if (appState.isCameraActive) {
    stopCameraFeed();
    const fallback = document.getElementById('arCameraFallback');
    const video = document.getElementById('arVideoFeed');
    if (fallback) fallback.style.display = 'block';
    if (video) video.style.display = 'none';
  } else {
    startCameraFeed();
  }
}

function captureARSnapshot() {
  // Capture shutter flash effect
  const viewport = document.querySelector('.ar-camera-viewport');
  viewport.style.filter = 'brightness(1.8)';
  setTimeout(() => {
    viewport.style.filter = 'brightness(1)';
  }, 120);

  // Add scan entry
  const now = new Date();
  const timeStr = `Hari ini, ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')} WIB`;
  appState.user.scanHistory.unshift({
    id: Date.now(),
    title: 'Tangkapan AR Petani APD',
    date: timeStr,
    type: '3D WebAR Snapshot'
  });
  saveToLocalStorage();

  alert("📸 Tangkapan Simulasi WebAR Berhasil!\nTersimpan di Riwayat Scan Profil Anda.");
}

function logScanActivity() {
  saveToLocalStorage();
}

function showApdDetail(key) {
  const panel = document.getElementById('arApdPanel');
  const title = document.getElementById('arPanelTitle');
  const desc = document.getElementById('arPanelDesc');

  const apdData = {
    'goggles': {
      title: 'Kacamata Pelindung & Respirator Kimia',
      desc: 'Melindungi selaput mata dari cipratan kimia pekat dan mencegah uap racun pestisida terhirup ke saluran pernapasan.'
    },
    'suit': {
      title: 'Wearpack Pelindung K3 (Hazmat Tahan Air)',
      desc: 'Menutup seluruh permukaan tubuh untuk mencegah absorpsi zat pestisida cair melalui pori-pori kulit.'
    },
    'gloves': {
      title: 'Sarung Tangan Karet Nitril',
      desc: 'Wajib digunakan saat mengukur, menuang, dan mengaduk pestisida. Hindari sarung tangan kain atau kulit!'
    },
    'boots': {
      title: 'Sepatu Boot Karet Standar K3',
      desc: 'Melindungi kaki dari tumpahan bahan kimia di tanah becek dan genangan air sawah.'
    }
  };

  const item = apdData[key];
  if (item && panel) {
    title.innerText = item.title;
    desc.innerText = item.desc;
    panel.style.display = 'block';
  }
}

function closeApdDetail() {
  const panel = document.getElementById('arApdPanel');
  if (panel) panel.style.display = 'none';
}

// ==========================================
// 6. SCREEN 4: SIMULASI ARAH ANGIN CANVAS
// ==========================================
let windCanvas, windCtx;

function initWindCanvas() {
  windCanvas = document.getElementById('windCanvas');
  if (!windCanvas) return;
  windCtx = windCanvas.getContext('2d');

  appState.wind.particles = [];
  for (let i = 0; i < 45; i++) {
    appState.wind.particles.push({
      x: Math.random() * windCanvas.width,
      y: 40 + Math.random() * 150,
      radius: Math.random() * 2.8 + 1.2,
      speed: Math.random() * 2.5 + 1.5,
      alpha: Math.random() * 0.6 + 0.3
    });
  }
}

function startWindAnimation() {
  if (appState.wind.animationId) return;

  function loop() {
    if (!windCtx) return;
    renderWindFrame();
    appState.wind.animationId = requestAnimationFrame(loop);
  }
  loop();
}

function stopWindAnimation() {
  if (appState.wind.animationId) {
    cancelAnimationFrame(appState.wind.animationId);
    appState.wind.animationId = null;
  }
}

function renderWindFrame() {
  const c = windCtx;
  const w = windCanvas.width;
  const h = windCanvas.height;
  const dir = appState.wind.direction;

  // Background Sky
  c.fillStyle = '#f1f8e9';
  c.fillRect(0, 0, w, h);

  // Far Field Green
  c.fillStyle = '#c8e6c9';
  c.beginPath();
  c.moveTo(0, 150);
  c.quadraticCurveTo(w / 2, 130, w, 155);
  c.lineTo(w, h);
  c.lineTo(0, h);
  c.fill();

  // Near Rice Field
  c.fillStyle = '#a5d6a7';
  c.fillRect(0, 185, w, h - 185);

  // Crop Lines
  c.strokeStyle = '#81c784';
  c.lineWidth = 2;
  for (let y = 195; y < h; y += 15) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(w, y);
    c.stroke();
  }

  // Draw Farmer based on direction
  if (dir === 'right-to-left') {
    // Farmer facing left (spraying to the left, wind blows from right to left -> SAFE!)
    drawFarmerFigure(c, 260, 125, true);
  } else if (dir === 'left-to-right') {
    // Farmer facing right (spraying to the right, wind blows from left to right -> SAFE!)
    drawFarmerFigure(c, 100, 125, false);
  } else {
    // Opposing: Farmer facing right, but wind blows violently against him -> DANGEROUS!
    drawFarmerFigure(c, 120, 125, false);
  }

  // Draw Animated Flow Arrows & Spray Droplets
  drawWindFlowVisuals(c, w, h, dir);
}

function drawFarmerFigure(c, x, y, facingLeft) {
  const scale = facingLeft ? -1 : 1;
  c.save();
  c.translate(x, y);
  c.scale(scale, 1);

  // Backpack Spray Tank (Blue)
  c.fillStyle = '#0288d1';
  c.fillRect(-22, 18, 14, 38);
  c.fillStyle = '#d32f2f';
  c.fillRect(-19, 12, 8, 6);

  // Boots (Black)
  c.fillStyle = '#212121';
  c.fillRect(-10, 68, 9, 16);
  c.fillRect(3, 68, 9, 16);

  // Pants (Yellow)
  c.fillStyle = '#fbc02d';
  c.fillRect(-10, 48, 9, 22);
  c.fillRect(3, 48, 9, 22);

  // Torso / Hazmat Suit
  c.fillStyle = '#ffd54f';
  c.fillRect(-14, 18, 30, 32);
  c.strokeStyle = '#f57f17';
  c.lineWidth = 1.5;
  c.strokeRect(-14, 18, 30, 32);

  // Head & Hood
  c.beginPath();
  c.arc(1, 6, 12, 0, Math.PI * 2);
  c.fillStyle = '#fbc02d';
  c.fill();

  // Mask / Respirator
  c.fillStyle = '#eceff1';
  c.fillRect(4, 5, 8, 7);

  // Arms & Spray Lance
  c.strokeStyle = '#ffd54f';
  c.lineWidth = 7;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(8, 24);
  c.lineTo(24, 34);
  c.stroke();

  // Blue Glove
  c.fillStyle = '#1976d2';
  c.beginPath();
  c.arc(24, 34, 4.5, 0, Math.PI * 2);
  c.fill();

  // Metal Lance
  c.strokeStyle = '#455a64';
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(24, 34);
  c.lineTo(58, 44);
  c.stroke();

  // Nozzle Tip
  c.fillStyle = '#ffca28';
  c.fillRect(57, 42, 4, 4);

  c.restore();
}

function drawWindFlowVisuals(c, w, h, dir) {
  appState.wind.particles.forEach(p => {
    c.beginPath();
    c.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

    if (dir === 'right-to-left') {
      // Wind blowing from right to left
      c.fillStyle = `rgba(2, 136, 209, ${p.alpha})`;
      p.x -= p.speed * 1.6;
      p.y += (Math.random() - 0.5) * 0.4;
      if (p.x < 0) p.x = w;
    } else if (dir === 'left-to-right') {
      // Wind blowing from left to right
      c.fillStyle = `rgba(46, 125, 50, ${p.alpha})`;
      p.x += p.speed * 1.6;
      p.y += (Math.random() - 0.5) * 0.4;
      if (p.x > w) p.x = 0;
    } else {
      // Turbulent / Opposing gale
      c.fillStyle = `rgba(211, 47, 47, ${p.alpha})`;
      p.x += (Math.random() - 0.5) * 6;
      p.y += (Math.random() - 0.5) * 6;
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
    }
    c.fill();
  });

  // Draw directional breeze vectors (blue flow arrows)
  c.strokeStyle = dir === 'opposing' ? 'rgba(211, 47, 47, 0.6)' : 'rgba(2, 136, 209, 0.6)';
  c.lineWidth = 3;
  c.lineCap = 'round';

  const arrowYPositions = [65, 95, 125];
  arrowYPositions.forEach(ay => {
    c.beginPath();
    if (dir === 'right-to-left') {
      // Arrow pointing left
      c.moveTo(230, ay);
      c.lineTo(130, ay);
      c.lineTo(142, ay - 6);
      c.moveTo(130, ay);
      c.lineTo(142, ay + 6);
    } else if (dir === 'left-to-right') {
      // Arrow pointing right
      c.moveTo(150, ay);
      c.lineTo(250, ay);
      c.lineTo(238, ay - 6);
      c.moveTo(250, ay);
      c.lineTo(238, ay + 6);
    } else {
      // Opposing swirling arrow hitting farmer
      c.moveTo(260, ay);
      c.lineTo(135, ay);
      c.lineTo(148, ay - 7);
      c.moveTo(135, ay);
      c.lineTo(148, ay + 7);
    }
    c.stroke();
  });
}

function setWindDirection(direction) {
  appState.wind.direction = direction;

  // Update button active state
  document.getElementById('btnWindR2L').classList.remove('active');
  document.getElementById('btnWindL2R').classList.remove('active');
  document.getElementById('btnWindOppose').classList.remove('active');

  const header = document.getElementById('windDirectionHeader');
  const badge = document.getElementById('windSafetyBadge');
  const warnMsg = document.getElementById('windWarningMessage');
  const detail = document.getElementById('windDetailText');

  if (direction === 'right-to-left') {
    document.getElementById('btnWindR2L').classList.add('active');
    header.innerText = "Arah Angin: Dari Kanan ke Kiri";
    badge.className = "badge-safe";
    badge.innerText = "KONDISI AMAN";
    warnMsg.innerText = "Perhatikan arah angin untuk menghindari penyebaran pestisida ke arah tubuh.";
    detail.innerText = "Posisi penyemprotan searah hembusan angin dari kanan ke kiri. Uap kabut pestisida ditiup menjauhi tubuh petani.";
  } else if (direction === 'left-to-right') {
    document.getElementById('btnWindL2R').classList.add('active');
    header.innerText = "Arah Angin: Dari Kiri ke Kanan";
    badge.className = "badge-safe";
    badge.innerText = "KONDISI AMAN";
    warnMsg.innerText = "Petani membelakangi hembusan angin, droplet menyebar optimal ke tanaman target.";
    detail.innerText = "Kondisi ideal di pagi hari. Aliran angin laminar membawa droplet merata tanpa memapar operator semprot.";
  } else {
    document.getElementById('btnWindOppose').classList.add('active');
    header.innerText = "Arah Angin: Melawan Arah (Bahaya!)";
    badge.className = "badge-danger";
    badge.innerText = "SANGAT BERBAHAYA!";
    warnMsg.innerText = "BAHAYA: Angin bertiup langsung ke muka dan badan operator! Tunda penyemprotan sekarang!";
    detail.innerText = "Menyemprot melawan arah angin mengakibatkan lebih dari 80% droplet kimia terhirup pernapasan atau mengenai mata dan pakaian.";
  }
}

function cycleWindDirection() {
  const dirs = ['right-to-left', 'left-to-right', 'opposing'];
  const next = dirs[(dirs.indexOf(appState.wind.direction) + 1) % dirs.length];
  setWindDirection(next);
}

// ==========================================
// 7. SCREEN 5: PANDUAN APD LOGIC
// ==========================================
function selectApdGuide(key) {
  document.querySelectorAll('.apd-badge-card').forEach(c => c.classList.remove('active'));
  const card = document.getElementById(`apd-card-${key}`);
  if (card) card.classList.add('active');
}

// ==========================================
// 8. SCREEN 6 & 7: KUIS & EVALUASI ENGINE
// ==========================================
function initQuiz() {
  renderQuestion(0);
}

function renderQuestion(index) {
  const q = appState.quiz.questions[index];
  if (!q) return;

  appState.quiz.currentIndex = index;
  appState.quiz.selectedOption = null;
  appState.quiz.hasAnswered = false;

  document.getElementById('quizCounterLabel').innerText = `${index + 1}/${appState.quiz.questions.length}`;
  document.getElementById('quizQuestion').innerText = q.question;

  const optContainer = document.getElementById('quizRadioList');
  optContainer.innerHTML = '';

  q.options.forEach((optText, optIdx) => {
    const item = document.createElement('div');
    item.className = 'quiz-radio-item';
    item.id = `quiz-opt-${optIdx}`;
    item.innerHTML = `
      <div class="quiz-radio-circle"></div>
      <div class="quiz-radio-label">${optText}</div>
    `;
    item.onclick = () => selectOption(optIdx);
    optContainer.appendChild(item);
  });

  const fbBox = document.getElementById('quizFeedbackBox');
  fbBox.style.display = 'none';

  const btn = document.getElementById('btnQuizAnswer');
  btn.innerText = "Jawab";
  btn.disabled = false;
}

function selectOption(index) {
  if (appState.quiz.hasAnswered) return;
  appState.quiz.selectedOption = index;

  document.querySelectorAll('.quiz-radio-item').forEach((el, idx) => {
    if (idx === index) {
      el.classList.add('selected');
    } else {
      el.classList.remove('selected');
    }
  });
}

function handleQuizButtonClick() {
  const q = appState.quiz.questions[appState.quiz.currentIndex];
  const btn = document.getElementById('btnQuizAnswer');

  // If question not yet answered, evaluate selection
  if (!appState.quiz.hasAnswered) {
    if (appState.quiz.selectedOption === null) {
      alert("Silakan pilih salah satu opsi jawaban terlebih dahulu!");
      return;
    }

    appState.quiz.hasAnswered = true;
    const isCorrect = appState.quiz.selectedOption === q.answer;
    const fbBox = document.getElementById('quizFeedbackBox');

    if (isCorrect) {
      appState.quiz.correctCount++;
      fbBox.className = "quiz-feedback-box feedback-correct";
      fbBox.innerHTML = `<strong>✓ Benar!</strong> ${q.explanation}`;
    } else {
      fbBox.className = "quiz-feedback-box feedback-wrong";
      fbBox.innerHTML = `<strong>✕ Kurang Tepat.</strong> Jawaban benar: <em>${q.options[q.answer]}</em>. ${q.explanation}`;
    }
    fbBox.style.display = 'block';

    if (appState.quiz.currentIndex === appState.quiz.questions.length - 1) {
      btn.innerText = "Lihat Hasil Evaluasi";
    } else {
      btn.innerText = "Soal Selanjutnya →";
    }
  } else {
    // Advance to next question or evaluation
    if (appState.quiz.currentIndex < appState.quiz.questions.length - 1) {
      renderQuestion(appState.quiz.currentIndex + 1);
    } else {
      finishQuiz();
    }
  }
}

function finishQuiz() {
  const total = appState.quiz.questions.length;
  const score = Math.round((appState.quiz.correctCount / total) * 100);
  appState.quiz.score = score;

  // Update Evaluation View
  document.getElementById('evalScoreDisplay').innerText = `${score} / 100`;

  const badgeMsg = document.getElementById('evalBadgeMessage');
  const subtext = document.getElementById('evalSubtext');

  if (score >= 80) {
    badgeMsg.innerText = "Bagus! Pemahaman Anda sudah baik.";
    subtext.innerText = "Anda telah menguasai SOP keselamatan kerja pestisida dan siap mengaplikasikannya di lahan pertanian.";
  } else if (score >= 60) {
    badgeMsg.innerText = "Cukup! Perlu peningkatan di aspek teknis.";
    subtext.innerText = "Pemahaman dasar APD sudah baik, namun perhatikan kembali prosedur arah angin dan penanganan limbah 3K.";
  } else {
    badgeMsg.innerText = "Perlu Belajar Ulang!";
    subtext.innerText = "Sangat disarankan membaca ulang Materi Edukasi K3 demi keselamatan Anda saat bekerja di sawah.";
  }

  // Save to history
  const now = new Date();
  const dateStr = `Hari ini, ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')} WIB`;
  appState.user.quizHistory.unshift({
    id: Date.now(),
    score: score,
    date: dateStr,
    badge: badgeMsg.innerText
  });
  saveToLocalStorage();

  navigateTo('view-evaluation');
}

function restartQuiz() {
  appState.quiz.currentIndex = 0;
  appState.quiz.correctCount = 0;
  appState.quiz.score = 0;
  renderQuestion(0);
  navigateTo('view-quiz');
}

// ==========================================
// 9. SCREEN 8: PROFIL & LOCALSTORAGE
// ==========================================
function loadFromLocalStorage() {
  try {
    const raw = localStorage.getItem('agrisafe_db_v2');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.user) appState.user = { ...appState.user, ...parsed.user };
    }
  } catch (e) {
    console.warn("LocalStorage tidak aktif:", e);
  }

  // Sync Profile Text
  document.getElementById('profileNameDisplay').innerText = appState.user.name;
  document.getElementById('profileEmailDisplay').innerText = appState.user.email;
}

function saveToLocalStorage() {
  try {
    localStorage.setItem('agrisafe_db_v2', JSON.stringify({
      user: appState.user
    }));
  } catch (e) {
    console.warn("Gagal menyimpan ke LocalStorage:", e);
  }
}

function openProfileHistory(type) {
  const modal = document.getElementById('profileModal');
  const title = document.getElementById('modalTitle');
  const body = document.getElementById('modalBody');

  if (type === 'scan') {
    title.innerText = "Riwayat Simulasi WebAR";
    if (appState.user.scanHistory.length === 0) {
      body.innerHTML = "<p style='color:#757575;'>Belum ada aktivitas simulasi AR yang tersimpan.</p>";
    } else {
      let html = "";
      appState.user.scanHistory.forEach(item => {
        html += `
          <div class="history-item-row">
            <div>
              <strong>${item.title}</strong>
              <div style="font-size:11px;color:#757575;">${item.date}</div>
            </div>
            <span style="font-size:11px;background:#e8f5e9;color:#2e7d32;padding:3px 8px;border-radius:10px;">${item.type}</span>
          </div>
        `;
      });
      body.innerHTML = html;
    }
  } else if (type === 'quiz') {
    title.innerText = "Riwayat Pengerjaan Kuis";
    if (appState.user.quizHistory.length === 0) {
      body.innerHTML = "<p style='color:#757575;'>Belum ada riwayat kuis.</p>";
    } else {
      let html = "";
      appState.user.quizHistory.forEach(item => {
        html += `
          <div class="history-item-row">
            <div>
              <strong>Skor: ${item.score}/100</strong>
              <div style="font-size:11px;color:#757575;">${item.date}</div>
              <div style="font-size:11px;color:#2e7d32;">${item.badge}</div>
            </div>
          </div>
        `;
      });
      body.innerHTML = html;
    }
  }
  modal.style.display = 'flex';
}

function openProfileSettings() {
  const modal = document.getElementById('profileModal');
  const title = document.getElementById('modalTitle');
  const body = document.getElementById('modalBody');

  title.innerText = "Pengaturan Aplikasi";
  body.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <label style="display:flex;justify-content:space-between;align-items:center;font-size:13px;">
        <span>Mode Kamera WebAR Otomatis</span>
        <input type="checkbox" checked>
      </label>
      <label style="display:flex;justify-content:space-between;align-items:center;font-size:13px;">
        <span>Animasi Canvas Dinamis</span>
        <input type="checkbox" checked>
      </label>
      <button class="btn btn-outline btn-full mt-2" onclick="clearAppData()">
        🗑️ Bersihkan Riwayat Belajar
      </button>
    </div>
  `;
  modal.style.display = 'flex';
}

function openAboutApp() {
  const modal = document.getElementById('profileModal');
  const title = document.getElementById('modalTitle');
  const body = document.getElementById('modalBody');

  title.innerText = "Tentang AgriSafe AR";
  body.innerHTML = `
    <div style="font-size:12.5px;color:#37474f;line-height:1.5;">
      <p><strong>AgriSafe AR v1.2.0 (Minggu 2 Deliverable)</strong></p>
      <p style="margin-top:6px;">Aplikasi Edukasi Keselamatan Kerja dan Teknik Penyemprotan Pestisida Berbasis WebAR Tanpa Instalasi.</p>
      <hr style="margin:10px 0;border:none;border-top:1px solid #e0ede0;">
      <p><strong>Tim Pengembang:</strong></p>
      <ul style="padding-left:18px;margin-top:4px;">
        <li>Orang 1: Frontend &amp; Edukasi (Menu 1, 2, 5)</li>
        <li>Orang 2: Core WebAR &amp; Simulasi (Menu 3, 4)</li>
        <li>Orang 3: Logika Kuis &amp; Evaluasi (Menu 6, 7)</li>
        <li>Orang 4: Data Profil &amp; QA Testing (Menu 8)</li>
      </ul>
      <p style="margin-top:10px;">Platform: GitHub Pages &bull; WebXR &bull; Google Model-Viewer</p>
    </div>
  `;
  modal.style.display = 'flex';
}

function closeProfileModal() {
  const modal = document.getElementById('profileModal');
  if (modal) modal.style.display = 'none';
}

function clearAppData() {
  if (confirm("Apakah Anda yakin ingin menghapus semua riwayat scan dan kuis?")) {
    localStorage.removeItem('agrisafe_db_v2');
    appState.user.scanHistory = [];
    appState.user.quizHistory = [];
    closeProfileModal();
    alert("Riwayat berhasil dibersihkan.");
  }
}
