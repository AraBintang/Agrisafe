/**
 * AgriSafe AR - Main Application Logic (Finalisasi Minggu 3 & 4)
 * Platform: Web App (WebAR Tanpa Instalasi & PWA)
 * Tim: 4 Mahasiswa Terintegrasi
 */

// ==========================================
// 1. APPLICATION STATE
// ==========================================
const ROUTE_HASH_MAP = {
  'view-home': '#beranda',
  'view-education': '#edukasi',
  'view-ar': '#ar',
  'view-wind': '#angin',
  'view-apd': '#apd',
  'view-quiz': '#kuis',
  'view-evaluation': '#evaluasi',
  'view-profile': '#profil'
};

const HASH_ROUTE_MAP = Object.fromEntries(
  Object.entries(ROUTE_HASH_MAP).map(([k, v]) => [v, k])
);

const appState = {
  currentView: 'view-home',
  cameraStream: null,
  isCameraActive: false,
  showLabelsAR: true,
  materiStep: 0,

  // User Profile & Progress
  user: {
    name: 'Gilang Hanif Yuananta',
    email: 'gilang@gmail.com',
    role: 'Praktisi Pertanian',
    autoCamera: true,
    completedModules: [0],
    scanHistory: [
      { id: 1, title: 'Simulasi AR Petani Lengkap', date: 'Hari ini, 10:15 WIB', type: '3D APD Scan' }
    ],
    quizHistory: [
      { id: 1, score: 80, date: 'Kemarin, 14:30 WIB', badge: 'Bagus! Pemahaman sudah baik' }
    ]
  },

  // Wind Simulation State
  wind: {
    direction: 'right-to-left', // 'right-to-left', 'left-to-right', 'opposing'
    animationId: null,
    particles: [],
    sprayDrops: []
  },

  // Quiz State
  quiz: {
    currentIndex: 0,
    selectedOption: null,
    hasAnswered: false,
    score: 0,
    correctCount: 0,
    wrongCount: 0,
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
  ],

  // Panduan APD Specifications
  apdSpecs: {
    masker: {
      standard: "Standar: NIOSH N95 / Filter Uap Organik",
      title: "1. Masker / Respirator Kimia",
      desc: "Menyaring partikel aerosol dan uap beracun pestisida agar tidak masuk ke paru-paru. Hindari memakai masker kain tipis karena tidak mampu menahan uap kimia."
    },
    goggles: {
      standard: "Standar: ANSI Z87.1 / Anti-Splash Seal",
      title: "2. Kacamata Pelindung (Goggles)",
      desc: "Menutup rapat area sekitar mata untuk mencegah iritasi kornea akibat percikan konsentrat pekat saat mencampur maupun hembusan kabut saat menyemprot."
    },
    gloves: {
      standard: "Standar: EN 374 Karet Nitril / Neoprene",
      title: "3. Sarung Tangan Nitril Tahan Kimia",
      desc: "Kulit telapak tangan menyerap bahan kimia sangat cepat. Gunakan sarung tangan nitril kedap air sepanjang pergelangan—jangan gunakan sarung tangan kain atau kulit."
    },
    suit: {
      standard: "Standar: Coverall Tahan Cairan (Type 5/6)",
      title: "4. Pakaian Pelindung / Wearpack K3",
      desc: "Baju lengan panjang dan celana panjang berbahan rapat tahan rembesan cairan yang menutupi seluruh tubuh serta dilengkapi penutup kepala (hood)."
    },
    boots: {
      standard: "Standar: EN ISO 20345 Boot Karet Anti-Slip",
      title: "5. Sepatu Boot Karet Pelindung",
      desc: "Melindungi kaki dari genangan air bercampur pestisida di lahan sawah. Pastikan ujung celana wearpack menutupi bagian luar leher sepatu boot agar cairan tidak masuk ke dalam."
    }
  }
};

// ==========================================
// 2. INITIALIZATION & PWA REGISTRATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  loadFromLocalStorage();
  initWindCanvas();
  renderMateriModule(0);
  selectApdGuide('masker');
  initQuiz();
  updateOnlineStatus();
  updateProgressUI();
  registerServiceWorker();

  // Support SPA hash navigation on load and back/forward
  const initialHash = window.location.hash;
  if (initialHash && HASH_ROUTE_MAP[initialHash]) {
    navigateTo(HASH_ROUTE_MAP[initialHash], false);
  }
});

window.addEventListener('hashchange', () => {
  const target = HASH_ROUTE_MAP[window.location.hash];
  if (target && target !== appState.currentView) {
    navigateTo(target, false);
  }
});

window.addEventListener('online', updateOnlineStatus);
window.addEventListener('offline', updateOnlineStatus);

function updateOnlineStatus() {
  const badge = document.getElementById('systemStatusBadge');
  if (!badge) return;
  if (navigator.onLine) {
    badge.innerText = 'Online';
    badge.classList.remove('offline');
  } else {
    badge.innerText = 'Offline';
    badge.classList.add('offline');
  }
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('./sw.js').catch(err => {
      console.warn('ServiceWorker registration skipped:', err);
    });
  }
}

// ==========================================
// 3. NAVIGATION CONTROLLER (SPA)
// ==========================================
function navigateTo(viewId, updateHash = true) {
  appState.currentView = viewId;

  const views = document.querySelectorAll('.app-view');
  views.forEach(v => v.classList.remove('active'));

  const target = document.getElementById(viewId);
  if (target) {
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  if (updateHash && ROUTE_HASH_MAP[viewId]) {
    history.replaceState(null, '', ROUTE_HASH_MAP[viewId]);
  }

  updateBottomNav(viewId);

  if (viewId === 'view-wind') {
    resizeWindCanvas();
    startWindAnimation();
  } else {
    stopWindAnimation();
  }

  if (viewId === 'view-ar') {
    if (appState.user.autoCamera) {
      startCameraFeed();
    }
    updateProgressUI();
  } else {
    stopCameraFeed();
  }

  if (viewId === 'view-profile' || viewId === 'view-home') {
    updateProgressUI();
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

function updateProgressUI() {
  const completedCount = appState.user.completedModules ? appState.user.completedModules.length : 0;
  const bestQuiz = appState.user.quizHistory.length > 0
    ? Math.max(...appState.user.quizHistory.map(q => q.score))
    : null;
  const scanCount = appState.user.scanHistory.length;

  // Overall learning progress (3 modules + 1 AR scan + 1 quiz passed)
  let pct = Math.round((completedCount / 3) * 50);
  if (scanCount > 0) pct += 20;
  if (bestQuiz !== null && bestQuiz >= 60) pct += 30;
  pct = Math.min(100, pct);

  const homePill = document.getElementById('homeProgressPill');
  if (homePill) homePill.innerText = `Progres: ${pct}%`;

  const statMateri = document.getElementById('statMateriCount');
  const statScore = document.getElementById('statHighScore');
  const statScan = document.getElementById('statScanCount');

  if (statMateri) statMateri.innerText = `${completedCount}/3`;
  if (statScore) statScore.innerText = bestQuiz !== null ? `${bestQuiz}` : '-';
  if (statScan) statScan.innerText = `${scanCount}`;
}

// ==========================================
// 4. TOAST NOTIFICATION HELPER
// ==========================================
function showToast(message, isWarn = false) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast-item ${isWarn ? 'toast-warn' : ''}`;
  toast.innerText = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = 'all 0.2s ease';
    setTimeout(() => toast.remove(), 220);
  }, 2600);
}

// ==========================================
// 5. SCREEN 2: MATERI EDUKASI LOGIC
// ==========================================
function renderMateriModule(index) {
  const m = appState.materiModules[index];
  if (!m) return;
  appState.materiStep = index;

  // Track module as read
  if (!appState.user.completedModules) appState.user.completedModules = [];
  if (!appState.user.completedModules.includes(index)) {
    appState.user.completedModules.push(index);
    saveToLocalStorage();
    updateProgressUI();
  }

  // Update tabs
  document.querySelectorAll('.materi-tab').forEach((tab, idx) => {
    tab.classList.toggle('active', idx === index);
  });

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
// 6. SCREEN 3: SIMULASI WEBAR & CAMERA
// ==========================================
async function startCameraFeed() {
  const video = document.getElementById('arVideoFeed');
  const fallback = document.getElementById('arCameraFallback');
  const camBtn = document.getElementById('btnCamToggle');

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    if (fallback) fallback.style.display = 'block';
    if (video) video.style.display = 'none';
    if (camBtn) camBtn.classList.remove('active-state');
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
    if (camBtn) camBtn.classList.add('active-state');
  } catch (err) {
    console.warn("Akses kamera tidak tersedia, menggunakan mode studio virtual:", err);
    if (fallback) fallback.style.display = 'block';
    if (video) video.style.display = 'none';
    if (camBtn) camBtn.classList.remove('active-state');
  }
}

function stopCameraFeed() {
  const camBtn = document.getElementById('btnCamToggle');
  if (appState.cameraStream) {
    appState.cameraStream.getTracks().forEach(track => track.stop());
    appState.cameraStream = null;
    appState.isCameraActive = false;
  }
  if (camBtn) camBtn.classList.remove('active-state');
}

function toggleCameraAR() {
  if (appState.isCameraActive) {
    stopCameraFeed();
    const fallback = document.getElementById('arCameraFallback');
    const video = document.getElementById('arVideoFeed');
    if (fallback) fallback.style.display = 'block';
    if (video) video.style.display = 'none';
    showToast("Mode Studio 3D Virtual diaktifkan.");
  } else {
    startCameraFeed();
    showToast("Mengaktifkan kamera WebAR...");
  }
}

function toggleLabelsAR() {
  const viewer = document.getElementById('petaniModelViewer');
  const btn = document.getElementById('btnLabelsAR');
  if (!viewer) return;

  appState.showLabelsAR = !appState.showLabelsAR;
  if (appState.showLabelsAR) {
    viewer.classList.remove('hide-labels');
    if (btn) btn.classList.add('active-state');
    showToast("Petunjuk label APD ditampilkan.");
  } else {
    viewer.classList.add('hide-labels');
    if (btn) btn.classList.remove('active-state');
    showToast("Petunjuk label APD disembunyikan.");
  }
}

function resetCameraAR() {
  const viewer = document.getElementById('petaniModelViewer');
  if (!viewer) return;
  viewer.cameraOrbit = '22deg 78deg 2.85m';
  viewer.cameraTarget = '0m 0.78m 0.08m';
  showToast("Posisi kamera 3D direset ke tampilan awal.");
}

function captureARSnapshot() {
  const viewport = document.getElementById('arViewport');
  if (viewport) {
    viewport.style.filter = 'brightness(1.75)';
    setTimeout(() => {
      viewport.style.filter = 'brightness(1)';
    }, 130);
  }

  const now = new Date();
  const timeStr = `Hari ini, ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')} WIB`;
  appState.user.scanHistory.unshift({
    id: Date.now(),
    title: 'Tangkapan AR Petani APD',
    date: timeStr,
    type: appState.isCameraActive ? 'Live Camera AR' : '3D Studio AR'
  });
  saveToLocalStorage();
  updateProgressUI();

  showToast("📸 Tangkapan Simulasi WebAR disimpan ke Riwayat Scan!");
}

function showApdDetail(key) {
  const panel = document.getElementById('arApdPanel');
  const title = document.getElementById('arPanelTitle');
  const desc = document.getElementById('arPanelDesc');

  const apdData = {
    'goggles': {
      title: 'Kacamata Pelindung (Goggles K3)',
      desc: 'Melindungi selaput mata dari cipratan konsentrat pestisida pekat dan kabut semprotan.'
    },
    'masker': {
      title: 'Respirator Kimia Filter Ganda',
      desc: 'Menyaring uap kimia dan partikel aerosol beracun agar tidak terhirup ke saluran pernapasan.'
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

function openHiroMarkerModal() {
  const modal = document.getElementById('profileModal');
  const title = document.getElementById('modalTitle');
  const body = document.getElementById('modalBody');

  title.innerText = "Marker Hiro (Mode AR.js Barcode)";
  body.innerHTML = `
    <div style="text-align:center;">
      <p style="font-size:12px;color:#455a64;margin-bottom:12px;">
        Gunakan pola Marker Hiro ini jika perangkat menggunakan pelacakan berbasis marker (AR.js).
      </p>
      <div style="display:inline-block;padding:14px;background:#ffffff;border:1px solid #d7ecd7;border-radius:12px;margin-bottom:12px;">
        <svg width="160" height="160" viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
          <rect x="0" y="0" width="160" height="160" fill="#000000"/>
          <rect x="28" y="28" width="104" height="104" fill="#ffffff"/>
          <text x="80" y="92" font-family="Arial, sans-serif" font-weight="900" font-size="32" fill="#000000" text-anchor="middle">HIRO</text>
        </svg>
      </div>
      <p style="font-size:11px;color:#757575;">
        Untuk perangkat modern (Chrome Android / Safari iOS), cukup gunakan tombol <strong>Munculkan di Ruangan (WebXR)</strong> tanpa memerlukan marker cetak.
      </p>
    </div>
  `;
  modal.style.display = 'flex';
}

// ==========================================
// 7. SCREEN 4: SIMULASI ARAH ANGIN CANVAS
// ==========================================
let windCanvas, windCtx;
const LOGICAL_W = 380;
const LOGICAL_H = 250;

function initWindCanvas() {
  windCanvas = document.getElementById('windCanvas');
  if (!windCanvas) return;
  windCtx = windCanvas.getContext('2d');
  resizeWindCanvas();

  appState.wind.particles = [];
  for (let i = 0; i < 42; i++) {
    appState.wind.particles.push({
      x: Math.random() * LOGICAL_W,
      y: 30 + Math.random() * 150,
      radius: Math.random() * 2.4 + 1.2,
      speed: Math.random() * 2.2 + 1.4,
      alpha: Math.random() * 0.55 + 0.25
    });
  }

  appState.wind.sprayDrops = [];
  for (let i = 0; i < 28; i++) {
    appState.wind.sprayDrops.push({
      progress: Math.random(),
      spread: (Math.random() - 0.5) * 32,
      size: Math.random() * 2.5 + 1.5
    });
  }
}

function resizeWindCanvas() {
  if (!windCanvas || !windCtx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  windCanvas.width = LOGICAL_W * dpr;
  windCanvas.height = LOGICAL_H * dpr;
  windCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
  const w = LOGICAL_W;
  const h = LOGICAL_H;
  const dir = appState.wind.direction;

  // Sky Background
  c.fillStyle = dir === 'opposing' ? '#fff3e0' : '#effaf0';
  c.fillRect(0, 0, w, h);

  // Far Hills
  c.fillStyle = '#c8e6c9';
  c.beginPath();
  c.moveTo(0, 152);
  c.quadraticCurveTo(w / 2, 132, w, 156);
  c.lineTo(w, h);
  c.lineTo(0, h);
  c.fill();

  // Rice Field Ground
  c.fillStyle = '#81c784';
  c.fillRect(0, 185, w, h - 185);

  // Crop Rows
  c.strokeStyle = '#66bb6a';
  c.lineWidth = 2;
  for (let y = 196; y < h; y += 14) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(w, y);
    c.stroke();
  }

  // Farmer position & nozzle coordinates
  let farmerX = 260;
  let facingLeft = true;
  let nozzleX = 200;
  const nozzleY = 169;

  if (dir === 'right-to-left') {
    farmerX = 260;
    facingLeft = true;
    nozzleX = farmerX - 58;
  } else if (dir === 'left-to-right') {
    farmerX = 110;
    facingLeft = false;
    nozzleX = farmerX + 58;
  } else {
    // Opposing: farmer sprays right, wind blows right-to-left onto farmer!
    farmerX = 120;
    facingLeft = false;
    nozzleX = farmerX + 58;
  }

  drawFarmerFigure(c, farmerX, 125, facingLeft);
  drawSprayMistPlume(c, nozzleX, nozzleY, dir);
  drawWindFlowVisuals(c, w, h, dir);
}

function drawSprayMistPlume(c, nx, ny, dir) {
  appState.wind.sprayDrops.forEach(d => {
    d.progress += dir === 'opposing' ? 0.025 : 0.018;
    if (d.progress > 1) {
      d.progress = 0;
      d.spread = (Math.random() - 0.5) * 34;
    }

    let dx, dy;
    if (dir === 'right-to-left') {
      // Sprays left and drifts further left safely
      dx = nx - d.progress * 115;
      dy = ny + d.spread * d.progress + d.progress * 16;
      c.fillStyle = `rgba(46, 125, 50, ${(1 - d.progress) * 0.65})`;
    } else if (dir === 'left-to-right') {
      // Sprays right and drifts further right safely
      dx = nx + d.progress * 115;
      dy = ny + d.spread * d.progress + d.progress * 16;
      c.fillStyle = `rgba(46, 125, 50, ${(1 - d.progress) * 0.65})`;
    } else {
      // Opposing wind blows mist backward directly onto farmer's face and torso!
      dx = nx + (1 - d.progress) * 18 - d.progress * 95;
      dy = ny - d.progress * 32 + d.spread * d.progress * 0.8;
      c.fillStyle = `rgba(211, 47, 47, ${(1 - d.progress * 0.4) * 0.78})`;
    }

    c.beginPath();
    c.arc(dx, dy, d.size + d.progress * 2.2, 0, Math.PI * 2);
    c.fill();
  });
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

  // Goggles + Mask
  c.fillStyle = '#263238';
  c.fillRect(4, 1, 9, 5);
  c.fillStyle = '#eceff1';
  c.fillRect(4, 7, 8, 6);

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
      c.fillStyle = `rgba(2, 136, 209, ${p.alpha})`;
      p.x -= p.speed * 1.6;
      p.y += (Math.random() - 0.5) * 0.4;
      if (p.x < 0) p.x = w;
    } else if (dir === 'left-to-right') {
      c.fillStyle = `rgba(2, 136, 209, ${p.alpha})`;
      p.x += p.speed * 1.6;
      p.y += (Math.random() - 0.5) * 0.4;
      if (p.x > w) p.x = 0;
    } else {
      c.fillStyle = `rgba(211, 47, 47, ${p.alpha})`;
      p.x -= p.speed * 2.5;
      p.y += (Math.random() - 0.5) * 2.2;
      if (p.x < 0) p.x = w;
    }
    c.fill();
  });

  c.strokeStyle = dir === 'opposing' ? 'rgba(211, 47, 47, 0.65)' : 'rgba(2, 136, 209, 0.65)';
  c.lineWidth = 3;
  c.lineCap = 'round';

  const arrowYPositions = [58, 86, 114];
  arrowYPositions.forEach(ay => {
    c.beginPath();
    if (dir === 'right-to-left') {
      c.moveTo(240, ay);
      c.lineTo(130, ay);
      c.lineTo(142, ay - 6);
      c.moveTo(130, ay);
      c.lineTo(142, ay + 6);
    } else if (dir === 'left-to-right') {
      c.moveTo(130, ay);
      c.lineTo(240, ay);
      c.lineTo(228, ay - 6);
      c.moveTo(240, ay);
      c.lineTo(228, ay + 6);
    } else {
      c.moveTo(295, ay);
      c.lineTo(150, ay);
      c.lineTo(164, ay - 7);
      c.moveTo(150, ay);
      c.lineTo(164, ay + 7);
    }
    c.stroke();
  });
}

function setWindDirection(direction) {
  appState.wind.direction = direction;

  document.getElementById('btnWindR2L').classList.remove('active');
  document.getElementById('btnWindL2R').classList.remove('active');
  document.getElementById('btnWindOppose').classList.remove('active');

  const header = document.getElementById('windDirectionHeader');
  const speedLbl = document.getElementById('windSpeedLabel');
  const badge = document.getElementById('windSafetyBadge');
  const warnMsg = document.getElementById('windWarningMessage');
  const detail = document.getElementById('windDetailText');

  if (direction === 'right-to-left') {
    document.getElementById('btnWindR2L').classList.add('active');
    header.innerText = "Arah Angin: Dari Kanan ke Kiri";
    speedLbl.innerText = "Kecepatan Angin: 8 km/jam (Ideal)";
    badge.className = "badge-safe";
    badge.innerText = "KONDISI AMAN";
    warnMsg.innerText = "Perhatikan arah angin untuk menghindari penyebaran pestisida ke arah tubuh.";
    detail.innerText = "Posisi penyemprotan searah hembusan angin dari kanan ke kiri. Uap kabut pestisida ditiup menjauhi tubuh petani.";
  } else if (direction === 'left-to-right') {
    document.getElementById('btnWindL2R').classList.add('active');
    header.innerText = "Arah Angin: Dari Kiri ke Kanan";
    speedLbl.innerText = "Kecepatan Angin: 10 km/jam (Ideal)";
    badge.className = "badge-safe";
    badge.innerText = "KONDISI AMAN";
    warnMsg.innerText = "Petani membelakangi hembusan angin, droplet menyebar optimal ke tanaman target.";
    detail.innerText = "Kondisi ideal di pagi hari. Aliran angin laminar membawa droplet merata tanpa memapar operator semprot.";
  } else {
    document.getElementById('btnWindOppose').classList.add('active');
    header.innerText = "Arah Angin: Melawan Arah (Bahaya!)";
    speedLbl.innerText = "Kecepatan Angin: >18 km/jam (Terlalu Kencang)";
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
// 8. SCREEN 5: PANDUAN APD LOGIC
// ==========================================
function selectApdGuide(key) {
  document.querySelectorAll('.apd-badge-card').forEach(c => c.classList.remove('active'));
  const card = document.getElementById(`apd-card-${key}`);
  if (card) card.classList.add('active');

  const spec = appState.apdSpecs[key];
  if (spec) {
    const stdEl = document.getElementById('apdSpecStandard');
    const titleEl = document.getElementById('apdSpecTitle');
    const descEl = document.getElementById('apdSpecDesc');
    if (stdEl) stdEl.innerText = spec.standard;
    if (titleEl) titleEl.innerText = spec.title;
    if (descEl) descEl.innerText = spec.desc;
  }
}

// ==========================================
// 9. SCREEN 6 & 7: KUIS & EVALUASI ENGINE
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

  const total = appState.quiz.questions.length;
  document.getElementById('quizCounterLabel').innerText = `${index + 1}/${total}`;
  const bar = document.getElementById('quizProgressBar');
  if (bar) bar.style.width = `${((index + 1) / total) * 100}%`;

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
    el.classList.toggle('selected', idx === index);
  });
}

function handleQuizButtonClick() {
  const q = appState.quiz.questions[appState.quiz.currentIndex];
  const btn = document.getElementById('btnQuizAnswer');

  if (!appState.quiz.hasAnswered) {
    if (appState.quiz.selectedOption === null) {
      showToast("Silakan pilih salah satu jawaban terlebih dahulu!", true);
      return;
    }

    appState.quiz.hasAnswered = true;
    const isCorrect = appState.quiz.selectedOption === q.answer;
    const fbBox = document.getElementById('quizFeedbackBox');

    // Highlight correct & wrong option rows
    const selectedEl = document.getElementById(`quiz-opt-${appState.quiz.selectedOption}`);
    const correctEl = document.getElementById(`quiz-opt-${q.answer}`);
    if (correctEl) correctEl.classList.add('correct-opt');

    if (isCorrect) {
      appState.quiz.correctCount++;
      fbBox.className = "quiz-feedback-box feedback-correct";
      fbBox.innerHTML = `<strong>✓ Benar!</strong> ${q.explanation}`;
    } else {
      appState.quiz.wrongCount++;
      if (selectedEl) selectedEl.classList.add('wrong-opt');
      fbBox.className = "quiz-feedback-box feedback-wrong";
      fbBox.innerHTML = `<strong>✕ Kurang Tepat.</strong> Jawaban benar: <em>${q.options[q.answer]}</em>. ${q.explanation}`;
    }
    fbBox.style.display = 'block';

    btn.innerText = (appState.quiz.currentIndex === appState.quiz.questions.length - 1)
      ? "Lihat Hasil Evaluasi"
      : "Soal Selanjutnya →";
  } else {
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

  document.getElementById('evalScoreDisplay').innerText = `${score} / 100`;
  document.getElementById('evalCorrectCount').innerText = appState.quiz.correctCount;
  document.getElementById('evalWrongCount').innerText = appState.quiz.wrongCount;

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

  const now = new Date();
  const dateStr = `Hari ini, ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')} WIB`;
  appState.user.quizHistory.unshift({
    id: Date.now(),
    score: score,
    date: dateStr,
    badge: badgeMsg.innerText
  });
  saveToLocalStorage();
  updateProgressUI();

  navigateTo('view-evaluation');
}

function restartQuiz() {
  appState.quiz.currentIndex = 0;
  appState.quiz.correctCount = 0;
  appState.quiz.wrongCount = 0;
  appState.quiz.score = 0;
  renderQuestion(0);
  navigateTo('view-quiz');
}

// ==========================================
// 10. SCREEN 8: PROFIL & LOCALSTORAGE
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
  syncProfileDisplay();
}

function syncProfileDisplay() {
  const nameEl = document.getElementById('profileNameDisplay');
  const emailEl = document.getElementById('profileEmailDisplay');
  if (nameEl) nameEl.innerText = appState.user.name;
  if (emailEl) emailEl.innerText = appState.user.email;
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

  title.innerText = "Pengaturan Profil & Aplikasi";
  body.innerHTML = `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div class="modal-input-group">
        <label for="inputProfileName">Nama Lengkap</label>
        <input type="text" id="inputProfileName" class="modal-input" value="${escapeHtml(appState.user.name)}">
      </div>
      <div class="modal-input-group">
        <label for="inputProfileEmail">Email</label>
        <input type="email" id="inputProfileEmail" class="modal-input" value="${escapeHtml(appState.user.email)}">
      </div>
      <label style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;">
        <span>Aktifkan Kamera WebAR Otomatis</span>
        <input type="checkbox" id="chkAutoCamera" ${appState.user.autoCamera ? 'checked' : ''}>
      </label>
      <button class="btn btn-primary btn-full" onclick="saveProfileSettings()">
        Simpan Perubahan
      </button>
      <button class="btn btn-danger-outline btn-full" id="btnClearHistory" onclick="confirmClearAppData(this)">
        🗑️ Bersihkan Riwayat Belajar
      </button>
    </div>
  `;
  modal.style.display = 'flex';
}

function saveProfileSettings() {
  const nameInput = document.getElementById('inputProfileName');
  const emailInput = document.getElementById('inputProfileEmail');
  const camChk = document.getElementById('chkAutoCamera');

  if (nameInput && nameInput.value.trim()) {
    appState.user.name = nameInput.value.trim();
  }
  if (emailInput && emailInput.value.trim()) {
    appState.user.email = emailInput.value.trim();
  }
  if (camChk) {
    appState.user.autoCamera = camChk.checked;
  }

  saveToLocalStorage();
  syncProfileDisplay();
  closeProfileModal();
  showToast("Pengaturan profil berhasil disimpan.");
}

function confirmClearAppData(btn) {
  if (!btn.dataset.armed) {
    btn.dataset.armed = '1';
    btn.innerText = "⚠️ Ketuk sekali lagi untuk konfirmasi hapus";
    return;
  }
  localStorage.removeItem('agrisafe_db_v2');
  appState.user.scanHistory = [];
  appState.user.quizHistory = [];
  appState.user.completedModules = [];
  saveToLocalStorage();
  updateProgressUI();
  closeProfileModal();
  showToast("Riwayat belajar telah dibersihkan.");
}

function openAboutApp() {
  const modal = document.getElementById('profileModal');
  const title = document.getElementById('modalTitle');
  const body = document.getElementById('modalBody');

  title.innerText = "Tentang AgriSafe AR";
  body.innerHTML = `
    <div style="font-size:12.5px;color:#37474f;line-height:1.5;">
      <p><strong>AgriSafe AR v1.4.0 (Finalisasi Minggu ke-4)</strong></p>
      <p style="margin-top:6px;">Aplikasi Edukasi Keselamatan Kerja dan Teknik Penyemprotan Pestisida Berbasis WebAR Tanpa Instalasi (PWA Ready).</p>
      <hr style="margin:10px 0;border:none;border-top:1px solid #e0ede0;">
      <p><strong>Tim Pengembang (4 Anggota):</strong></p>
      <ul style="padding-left:18px;margin-top:4px;">
        <li>Orang 1: Frontend &amp; Edukasi (Menu 1, 2, 5)</li>
        <li>Orang 2: Core WebAR &amp; Simulasi (Menu 3, 4)</li>
        <li>Orang 3: Logika Kuis &amp; Evaluasi (Menu 6, 7)</li>
        <li>Orang 4: Data Profil, QA &amp; SUS Testing (Menu 8)</li>
      </ul>
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:12px;">
        <a href="docs/laporan_akhir_qa.html" target="_blank" class="btn btn-outline btn-full" style="text-decoration:none;">
          📄 Buka Laporan QA, Black Box &amp; SUS (Bab 1–5)
        </a>
        <a href="presentasi_asistensi.html" target="_blank" class="btn btn-primary btn-full" style="text-decoration:none;">
          🎤 Buka Slide Presentasi Asistensi
        </a>
      </div>
    </div>
  `;
  modal.style.display = 'flex';
}

function closeProfileModal() {
  const modal = document.getElementById('profileModal');
  if (modal) modal.style.display = 'none';
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
