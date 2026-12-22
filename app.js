/**
 * AgriSafe Kids — logika aplikasi
 * Edukasi K3 pertanian untuk anak TK & SD:
 * materi pestisida, APD Pak Tani AR 3D, simulasi arah angin,
 * pertolongan pertama (P3K), kuis pintar, dan profil bintang.
 */
'use strict';

/* ================= Data ================= */

const APD_DETAILS = {
  hat: {
    icon: 'i-caping',
    title: 'Caping Pelindung',
    desc: 'Caping melindungi kepala Pak Tani dari panas matahari dan percikan cairan dari atas. Bentuknya lebar seperti payung kecil!'
  },
  goggles: {
    icon: 'i-glasses',
    title: 'Kacamata Pelindung',
    desc: 'Kacamata menjaga mata Pak Tani agar tidak perih atau kemasukan kabut semprotan pestisida.'
  },
  mask: {
    icon: 'i-mask',
    title: 'Masker Pelindung',
    desc: 'Masker menutup hidung dan mulut supaya bau dan uap pestisida tidak terhirup masuk ke badan.'
  },
  clothes: {
    icon: 'i-shirt',
    title: 'Baju & Celana Panjang',
    desc: 'Baju lengan panjang dan celana panjang menutupi kulit tangan, badan, dan kaki agar tidak langsung terkena cairan pestisida.'
  },
  gloves: {
    icon: 'i-glove',
    title: 'Sarung Tangan Karet',
    desc: 'Sarung tangan melindungi jari dan telapak tangan Pak Tani saat memegang botol atau alat semprot.'
  },
  boots: {
    icon: 'i-boot',
    title: 'Sepatu Bot Karet',
    desc: 'Sepatu bot menjaga kaki tetap kering dan aman dari genangan air atau lumpur di sawah.'
  }
};

const APD_KEYS = Object.keys(APD_DETAILS);

const QUIZ_QUESTIONS = [
  {
    question: 'Bolehkan anak-anak menyentuh atau bermain dengan botol pestisida di kebun?',
    options: [
      'Boleh, kalau botolnya berwarna bagus',
      'Tidak boleh! Botol pestisida beracun dan berbahaya',
      'Boleh dipakai untuk wadah air minum'
    ],
    answer: 1,
    explanation: 'Botol pestisida isinya racun untuk hama. Anak-anak tidak boleh menyentuhnya — kalau melihat botol seperti itu, panggil orang dewasa ya!'
  },
  {
    question: 'Pelindung apa yang dipakai Pak Tani agar uap pestisida tidak terhirup hidung?',
    options: ['Sepatu bot', 'Caping', 'Masker'],
    answer: 2,
    explanation: 'Masker menutup hidung dan mulut, jadi uap pestisida tidak masuk ke badan Pak Tani.'
  },
  {
    question: 'Kapan waktu yang paling baik untuk menyemprot tanaman?',
    options: [
      'Pagi atau sore hari saat tidak terlalu panas',
      'Siang bolong saat matahari sangat terik',
      'Saat angin bertiup sangat kencang'
    ],
    answer: 0,
    explanation: 'Pagi dan sore hari udaranya sejuk, jadi Pak Tani tidak kepanasan dan semprotannya bekerja dengan baik.'
  },
  {
    question: 'Bagaimana posisi Pak Tani yang aman terhadap arah angin saat menyemprot?',
    options: [
      'Menghadap ke arah datangnya angin',
      'Membelakangi angin agar kabut menjauh dari wajah',
      'Berputar-putar di tempat'
    ],
    answer: 1,
    explanation: 'Kalau membelakangi angin, kabut semprotan terbang menjauh ke depan dan tidak mengenai wajah Pak Tani.'
  },
  {
    question: 'Jika mata tidak sengaja terkena percikan pestisida, apa yang harus dilakukan?',
    options: [
      'Dikucek-kucek dengan tangan',
      'Bilas dengan air bersih mengalir selama 15 menit',
      'Dibiarkan saja sambil tidur'
    ],
    answer: 1,
    explanation: 'Mata harus segera dibilas air bersih mengalir selama 15 menit. Jangan dikucek, nanti matanya makin perih!'
  },
  {
    question: 'Jika ada yang tidak sengaja menelan pestisida, apa tindakan yang benar?',
    options: [
      'Jangan dipaksa muntah, segera bawa ke Dokter atau Puskesmas!',
      'Diberi minum air garam supaya muntah',
      'Disuruh lari keliling rumah'
    ],
    answer: 0,
    explanation: 'Memaksa muntah itu berbahaya. Segera bawa ke Dokter atau Puskesmas, dan jangan lupa bawa botol pestisidanya!'
  }
];

const WIND_INFO = {
  'left-to-right': {
    status: 'Angin dari Belakang (Aman)',
    badge: 'AMAN',
    safe: true,
    text: 'Angin bertiup dari belakang Pak Tani, sehingga kabut pestisida menjauh ke depan dan tidak mengenai tubuh.'
  },
  'right-to-left': {
    status: 'Angin dari Depan (Bahaya!)',
    badge: 'BAHAYA',
    safe: false,
    text: 'Jangan menyemprot melawan angin! Kabut pestisida akan terbang berbalik mengenai wajah dan mata Pak Tani.'
  },
  opposing: {
    status: 'Angin Kencang / Berputar',
    badge: 'TUNDA DULU',
    safe: false,
    text: 'Saat angin terlalu kencang, Pak Tani harus berhenti menyemprot karena kabut bisa terbang ke mana-mana.'
  }
};

const ROUTES = {
  'view-home': '#/beranda',
  'view-education': '#/materi',
  'view-apd-game': '#/apd',
  'view-wind': '#/angin',
  'view-firstaid': '#/p3k',
  'view-quiz': '#/kuis',
  'view-evaluation': '#/hasil',
  'view-profile': '#/profil'
};

const VIEW_BY_HASH = {};
Object.keys(ROUTES).forEach((viewId) => {
  VIEW_BY_HASH[ROUTES[viewId]] = viewId;
});

const NAV_BY_VIEW = {
  'view-home': 'nav-btn-home',
  'view-education': 'nav-btn-education',
  'view-apd-game': 'nav-btn-apd',
  'view-firstaid': 'nav-btn-firstaid',
  'view-profile': 'nav-btn-profile'
};

const STORAGE_KEY = 'agrisafe_kids_user';
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ================= State ================= */

function defaultUser() {
  return {
    name: 'Sahabat Tani Cilik',
    role: 'Siswa TK / SD',
    highScore: null,
    apdExplored: [],
    apdCompleted: false,
    progress: {
      materi: false,
      anginP3k: false,
      kuis: false,
      visitedWind: false,
      visitedP3k: false,
      triedWind: false
    }
  };
}

const state = {
  currentView: 'view-home',
  user: defaultUser(),
  arMode: 'benar',
  windDirection: 'left-to-right',
  quiz: {
    currentIndex: 0,
    selectedOption: null,
    answered: false,
    correctCount: 0,
    wrongCount: 0,
    finished: false,
    results: []
  }
};

/* ================= Penyimpanan ================= */

function loadUserData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    const parsed = JSON.parse(saved);
    const base = defaultUser();
    state.user = {
      ...base,
      ...parsed,
      apdExplored: Array.isArray(parsed.apdExplored)
        ? parsed.apdExplored.filter((key) => APD_KEYS.includes(key))
        : [],
      progress: { ...base.progress, ...(parsed.progress || {}) }
    };
    // Data lama: apdCompleted dulu menyala hanya karena kamera menyala.
    // Sekarang selesai hanya kalau keenam APD benar-benar sudah dibuka.
    state.user.apdCompleted = state.user.apdExplored.length >= APD_KEYS.length;
  } catch (err) {
    console.warn('Data tersimpan tidak bisa dibaca:', err);
  }
}

function saveUserData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.user));
  } catch (err) {
    console.warn('Data tidak bisa disimpan:', err);
  }
  renderProgress();
}

/* ================= Progres & tampilan bersama ================= */

function adventureDone() {
  return {
    materi: state.user.progress.materi,
    apd: state.user.apdExplored.length >= APD_KEYS.length,
    anginP3k: state.user.progress.anginP3k,
    kuis: state.user.progress.kuis
  };
}

function adventureCount() {
  const done = adventureDone();
  return Object.keys(done).filter((key) => done[key]).length;
}

function renderProgress() {
  const done = adventureDone();
  document.querySelectorAll('[data-stop]').forEach((stop) => {
    stop.classList.toggle('is-done', Boolean(done[stop.dataset.stop]));
  });

  const countEl = document.getElementById('adventureCount');
  if (countEl) countEl.textContent = adventureCount() + ' dari 4 selesai';

  const apdCount = state.user.apdExplored.length;
  const apdCountEl = document.getElementById('apdProgressCount');
  if (apdCountEl) apdCountEl.textContent = apdCount + ' dari 6 dibuka';
  const apdFill = document.getElementById('apdProgressFill');
  if (apdFill) apdFill.style.width = (apdCount / APD_KEYS.length) * 100 + '%';

  document.querySelectorAll('#apdChips .apd-chip').forEach((chip) => {
    chip.classList.toggle('is-open', state.user.apdExplored.includes(chip.dataset.apd));
  });

  updateProfileView();
}

function updateProfileView() {
  const nameEl = document.getElementById('profileName');
  if (nameEl) nameEl.textContent = state.user.name;
  const heroName = document.getElementById('heroName');
  if (heroName) heroName.textContent = state.user.name;

  const hsEl = document.getElementById('profileHighScore');
  if (hsEl) {
    hsEl.textContent = state.user.highScore !== null
      ? state.user.highScore + ' / 100'
      : 'Belum ada';
  }
  const apdEl = document.getElementById('profileApdStatus');
  if (apdEl) apdEl.textContent = state.user.apdExplored.length + ' dari 6';
  const advEl = document.getElementById('profileAdventureStatus');
  if (advEl) advEl.textContent = adventureCount() + ' dari 4';
}

/* ================= Navigasi & hash routing ================= */

function navigateTo(viewId, pushHash) {
  if (!ROUTES[viewId]) viewId = 'view-home';
  state.currentView = viewId;

  document.querySelectorAll('.app-view').forEach((view) => {
    view.classList.toggle('active', view.id === viewId);
  });

  document.querySelectorAll('.nav-item').forEach((btn) => {
    const isActive = btn.id === NAV_BY_VIEW[viewId];
    btn.classList.toggle('active', isActive);
    if (isActive) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });

  if (pushHash !== false && window.location.hash !== ROUTES[viewId]) {
    window.location.hash = ROUTES[viewId];
  }

  window.scrollTo({ top: 0, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });

  // Efek samping per layar
  if (viewId === 'view-wind') {
    state.user.progress.visitedWind = true;
    checkAnginP3kProgress();
    startWindAnimation();
  } else {
    stopWindAnimation();
  }

  if (viewId === 'view-firstaid') {
    state.user.progress.visitedP3k = true;
    checkAnginP3kProgress();
  }

  if (viewId !== 'view-apd-game') stopArCamera();

  if (viewId === 'view-quiz' && (state.quiz.finished || state.quiz.currentIndex === 0)) {
    startQuiz();
  }
}

function checkAnginP3kProgress() {
  const p = state.user.progress;
  if (p.visitedWind && p.visitedP3k && p.triedWind && !p.anginP3k) {
    p.anginP3k = true;
  }
  saveUserData();
}

function handleHashChange() {
  const viewId = VIEW_BY_HASH[window.location.hash] || 'view-home';
  if (viewId !== state.currentView) navigateTo(viewId, false);
}

/* ================= Badge online/offline ================= */

function renderOnlineBadge() {
  const badge = document.getElementById('onlineBadge');
  const text = document.getElementById('onlineBadgeText');
  if (!badge || !text) return;
  const online = navigator.onLine;
  badge.classList.toggle('is-offline', !online);
  text.textContent = online ? 'Siap Belajar!' : 'Mode Offline';
}

/* ================= AR 3D Pak Tani & kamera ================= */

let arStream = null;
let arFacingMode = 'environment';

function setCameraStatus(message, isError) {
  const status = document.getElementById('cameraStatus');
  if (!status) return;
  status.textContent = message || '';
  status.classList.toggle('is-error', Boolean(isError));
}

function switchArModel(mode) {
  const viewer = document.getElementById('arViewer');
  const badge = document.getElementById('arStageBadge');
  const badgeIcon = document.getElementById('arStageBadgeIcon');
  const badgeText = document.getElementById('arStageBadgeText');
  const desc = document.getElementById('arModelDesc');
  if (!viewer) return;

  state.arMode = mode;
  document.querySelectorAll('#modelSwitch .segmented-btn').forEach((btn) => {
    const isActive = btn.dataset.model === mode;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });

  if (mode === 'benar') {
    viewer.setAttribute('src', 'assets/models/petani_apd_benar.glb?v=3.1.1');
    viewer.setAttribute('alt', 'Model 3D Pak Tani dengan APD lengkap');
    badge.classList.remove('is-danger');
    if (badgeIcon) badgeIcon.setAttribute('href', '#i-check');
    badgeText.textContent = 'Pakai APD Lengkap';
    desc.textContent = 'Pak Tani memakai caping, kacamata, masker, baju dan celana panjang, sarung tangan, dan sepatu bot. Aman dari racun pestisida!';
  } else {
    viewer.setAttribute('src', 'assets/models/petani_apd_salah.glb?v=3.1.1');
    viewer.setAttribute('alt', 'Model 3D Pak Tani tanpa pengamanan');
    badge.classList.add('is-danger');
    if (badgeIcon) badgeIcon.setAttribute('href', '#i-warning');
    badgeText.textContent = 'Tanpa Pengamanan!';
    desc.textContent = 'Pak Tani hanya membawa alat semprot tanpa caping, tanpa masker, tanpa sarung tangan, dan tanpa sepatu bot. Ini sangat berbahaya!';
  }
}

async function startArCamera() {
  const video = document.getElementById('arBgVideo');
  const btnText = document.getElementById('btnToggleCamText');
  if (!video) return;

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    setCameraStatus('Kamera tidak tersedia di browser ini. Model 3D-nya tetap bisa kamu putar-putar kok!', true);
    return;
  }

  stopArCamera(true);
  setCameraStatus('Menyalakan kamera…');

  try {
    arStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: arFacingMode },
      audio: false
    });
    video.srcObject = arStream;
    video.hidden = false;
    await video.play();
    if (btnText) btnText.textContent = 'Matikan Kamera';
    setCameraStatus('Kamera menyala! Pak Tani sekarang ada di ruanganmu. Arahkan kamera dan putar modelnya.');
  } catch (err) {
    arStream = null;
    video.hidden = true;
    if (btnText) btnText.textContent = 'Nyalakan Kamera AR';
    setCameraStatus('Kamera tidak dapat diakses. Pastikan izin kamera diizinkan di browser dan halaman dibuka lewat HTTPS.', true);
    console.warn('Kamera gagal diakses:', err);
  }
}

function stopArCamera(silent) {
  const video = document.getElementById('arBgVideo');
  const btnText = document.getElementById('btnToggleCamText');
  if (arStream) {
    arStream.getTracks().forEach((track) => track.stop());
    arStream = null;
  }
  if (video) {
    video.srcObject = null;
    video.hidden = true;
  }
  if (btnText) btnText.textContent = 'Nyalakan Kamera AR';
  if (!silent && state.currentView === 'view-apd-game') setCameraStatus('');
}

function toggleArCamera() {
  if (arStream) {
    stopArCamera();
    setCameraStatus('Kamera dimatikan. Pak Tani kembali ke sawah gambar.');
  } else {
    startArCamera();
  }
}

function switchArCamera() {
  arFacingMode = arFacingMode === 'environment' ? 'user' : 'environment';
  if (arStream) {
    startArCamera();
  } else {
    setCameraStatus(arFacingMode === 'user'
      ? 'Kamera depan dipilih. Tekan "Nyalakan Kamera AR" untuk mulai.'
      : 'Kamera belakang dipilih. Tekan "Nyalakan Kamera AR" untuk mulai.');
  }
}

/* ================= Info APD & progres penjelajahan ================= */

function showApdInfo(part) {
  const info = APD_DETAILS[part];
  if (!info) return;

  document.querySelectorAll('#apdChips .apd-chip').forEach((chip) => {
    chip.classList.toggle('is-selected', chip.dataset.apd === part);
  });

  const iconEl = document.getElementById('apdInfoIcon');
  const titleEl = document.getElementById('apdInfoTitle');
  const descEl = document.getElementById('apdInfoDesc');
  if (iconEl) iconEl.innerHTML = '<svg class="icon icon--lg" aria-hidden="true"><use href="#' + info.icon + '"/></svg>';
  if (titleEl) titleEl.textContent = info.title;
  if (descEl) descEl.textContent = info.desc;

  if (!state.user.apdExplored.includes(part)) {
    state.user.apdExplored.push(part);
    state.user.apdCompleted = state.user.apdExplored.length >= APD_KEYS.length;
    saveUserData();
    if (state.user.apdCompleted && descEl) {
      descEl.textContent = info.desc + ' Hebat! Keenam APD sudah kamu kenali — pemberhentian APD Pak Tani di peta petualangan selesai!';
    }
  }
}

/* ================= Simulasi arah angin (canvas) ================= */

const WIND_W = 720;
const WIND_H = 440;
let windCanvas = null;
let windCtx = null;
let windRafId = null;
let windParticles = [];
let windStreaks = [];

function initWindCanvas() {
  windCanvas = document.getElementById('windCanvas');
  if (!windCanvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  windCanvas.width = WIND_W * dpr;
  windCanvas.height = WIND_H * dpr;
  windCtx = windCanvas.getContext('2d');
  windCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  windStreaks = [];
  for (let i = 0; i < 14; i++) {
    windStreaks.push({
      x: Math.random() * WIND_W,
      y: 36 + Math.random() * 210,
      len: 34 + Math.random() * 44,
      speed: 1.6 + Math.random() * 2.2
    });
  }
  seedWindParticles();
}

function seedWindParticles() {
  windParticles = [];
  for (let i = 0; i < 70; i++) {
    windParticles.push(spawnSprayParticle(Math.random()));
  }
}

function spawnSprayParticle(progress) {
  const nozzle = { x: 318, y: 282 };
  const spread = (Math.random() - 0.5) * 0.55;
  const speed = 3.4 + Math.random() * 2.4;
  const p = {
    x: nozzle.x,
    y: nozzle.y,
    vx: Math.cos(spread) * speed,
    vy: Math.sin(spread) * speed - 0.4,
    r: 2 + Math.random() * 4.5,
    life: 0,
    maxLife: 52 + Math.random() * 40
  };
  if (progress) {
    const steps = Math.floor(progress * p.maxLife);
    for (let i = 0; i < steps; i++) stepSprayParticle(p);
  }
  return p;
}

function stepSprayParticle(p) {
  const dir = state.windDirection;
  if (dir === 'left-to-right') {
    p.vx += 0.055; // angin dari belakang mendorong kabut menjauh
    p.vy += 0.012;
  } else if (dir === 'right-to-left') {
    p.vx -= 0.16; // angin dari depan meniup kabut balik ke wajah
    p.vy -= 0.01;
  } else {
    p.vx += (Math.random() - 0.62) * 0.34; // angin kencang berputar
    p.vy += (Math.random() - 0.5) * 0.34;
  }
  p.vx *= 0.985;
  p.vy = p.vy * 0.985 + 0.018; // kabut perlahan turun
  p.x += p.vx;
  p.y += p.vy;
  p.life++;
}

function startWindAnimation() {
  if (!windCtx || windRafId !== null) return;
  if (REDUCED_MOTION) {
    drawWindScene(0);
    return;
  }
  const frame = (time) => {
    drawWindScene(time);
    windRafId = requestAnimationFrame(frame);
  };
  windRafId = requestAnimationFrame(frame);
}

function stopWindAnimation() {
  if (windRafId !== null) {
    cancelAnimationFrame(windRafId);
    windRafId = null;
  }
}

function drawWindScene(time) {
  if (!windCtx) return;
  const c = windCtx;
  const dir = state.windDirection;
  const danger = dir !== 'left-to-right';

  // Langit
  const sky = c.createLinearGradient(0, 0, 0, WIND_H);
  sky.addColorStop(0, danger ? '#F7D9C4' : '#AEE3F7');
  sky.addColorStop(0.62, danger ? '#FBEED3' : '#DFF4E4');
  sky.addColorStop(1, '#FFF6E5');
  c.fillStyle = sky;
  c.fillRect(0, 0, WIND_W, WIND_H);

  // Matahari
  c.save();
  c.translate(632, 66);
  c.strokeStyle = '#FFC531';
  c.lineWidth = 6;
  c.lineCap = 'round';
  const rayAngle = REDUCED_MOTION ? 0 : time * 0.00012;
  for (let i = 0; i < 8; i++) {
    const a = rayAngle + (i * Math.PI) / 4;
    c.beginPath();
    c.moveTo(Math.cos(a) * 40, Math.sin(a) * 40);
    c.lineTo(Math.cos(a) * 54, Math.sin(a) * 54);
    c.stroke();
  }
  c.beginPath();
  c.arc(0, 0, 31, 0, Math.PI * 2);
  c.fillStyle = '#FFC531';
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = '#1E3A2B';
  c.stroke();
  c.restore();

  // Awan bergerak mengikuti arah angin
  const cloudSpeed = dir === 'right-to-left' ? -0.028 : 0.02;
  drawCloud(c, wrapX(120 + time * cloudSpeed, WIND_W + 220) - 110, 62, 1);
  drawCloud(c, wrapX(430 + time * cloudSpeed * 0.7, WIND_W + 220) - 110, 108, 0.72);

  // Terasering sawah
  terraceBand(c, 252, '#8FD694', 26);
  terraceBand(c, 300, '#5CB85C', 34);
  terraceBand(c, 356, '#2F9E44', 46);
  c.fillStyle = '#1E6B3C';
  c.fillRect(0, 404, WIND_W, 36);

  // Rumpun padi bergoyang
  const sway = REDUCED_MOTION ? 0 : Math.sin(time * 0.0022) * 4;
  c.strokeStyle = '#14532D';
  c.lineWidth = 4;
  c.lineCap = 'round';
  [56, 128, 470, 548, 626, 682].forEach((x, i) => {
    const s = sway * (i % 2 === 0 ? 1 : -1);
    c.beginPath();
    c.moveTo(x, 428);
    c.quadraticCurveTo(x + s, 408, x + s * 1.6, 392);
    c.moveTo(x, 420);
    c.quadraticCurveTo(x - 10 + s, 406, x - 16 + s, 398);
    c.moveTo(x, 420);
    c.quadraticCurveTo(x + 10 + s, 406, x + 16 + s, 398);
    c.stroke();
  });

  // Garis hembusan angin
  c.strokeStyle = danger ? 'rgba(228, 87, 46, 0.55)' : 'rgba(30, 107, 60, 0.4)';
  c.lineWidth = 4;
  windStreaks.forEach((s) => {
    if (!REDUCED_MOTION) {
      if (dir === 'left-to-right') s.x += s.speed * 1.7;
      else if (dir === 'right-to-left') s.x -= s.speed * 2.3;
      else s.x += Math.sin(time * 0.004 + s.y) * 3.4;
      if (s.x > WIND_W + 70) s.x = -70;
      if (s.x < -70) s.x = WIND_W + 70;
    }
    const dirSign = dir === 'right-to-left' ? -1 : 1;
    c.beginPath();
    c.moveTo(s.x, s.y);
    c.quadraticCurveTo(s.x + dirSign * s.len * 0.5, s.y - 6, s.x + dirSign * s.len, s.y);
    c.stroke();
  });

  // Kerucut kabut dari tongkat semprot
  const coneGrad = c.createLinearGradient(318, 282, 520, 282);
  coneGrad.addColorStop(0, danger ? 'rgba(228,87,46,0.30)' : 'rgba(47,158,68,0.32)');
  coneGrad.addColorStop(1, 'rgba(127,200,232,0)');
  c.fillStyle = coneGrad;
  c.beginPath();
  c.moveTo(318, 282);
  c.lineTo(528, 226);
  c.lineTo(528, 344);
  c.closePath();
  c.fill();

  // Pak Tani
  drawFarmer(c, 218, 392);

  // Partikel kabut
  if (!REDUCED_MOTION) {
    for (let i = 0; i < 3; i++) windParticles.push(spawnSprayParticle(0));
  }
  windParticles = windParticles.filter((p) => p.life < p.maxLife && p.y < 420);
  windParticles.forEach((p) => {
    if (!REDUCED_MOTION) stepSprayParticle(p);
    const fade = 1 - p.life / p.maxLife;
    c.beginPath();
    c.arc(p.x, p.y, p.r + p.life * 0.05, 0, Math.PI * 2);
    c.fillStyle = danger
      ? 'rgba(228, 87, 46, ' + (0.5 * fade).toFixed(3) + ')'
      : 'rgba(30, 140, 70, ' + (0.5 * fade).toFixed(3) + ')';
    c.fill();
  });

  // Rona bahaya saat angin tidak aman
  if (danger) {
    const pulse = REDUCED_MOTION ? 0.10 : 0.08 + Math.sin(time * 0.005) * 0.035;
    c.fillStyle = 'rgba(201, 58, 34, ' + pulse.toFixed(3) + ')';
    c.fillRect(0, 0, WIND_W, WIND_H);
  }
}

function wrapX(x, span) {
  return ((x % span) + span) % span;
}

function drawCloud(c, x, y, scale) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.beginPath();
  c.arc(0, 0, 24, Math.PI * 0.5, Math.PI * 1.5);
  c.arc(26, -14, 20, Math.PI * 0.95, Math.PI * 1.95);
  c.arc(56, -4, 22, Math.PI * 1.15, Math.PI * 0.45);
  c.closePath();
  c.fillStyle = '#FFFFFF';
  c.fill();
  c.lineWidth = 3.5;
  c.strokeStyle = '#1E3A2B';
  c.stroke();
  c.restore();
}

function terraceBand(c, baseY, color, amp) {
  c.beginPath();
  c.moveTo(0, baseY);
  c.quadraticCurveTo(WIND_W * 0.28, baseY - amp, WIND_W * 0.55, baseY - amp * 0.35);
  c.quadraticCurveTo(WIND_W * 0.8, baseY + amp * 0.25, WIND_W, baseY - amp * 0.5);
  c.lineTo(WIND_W, WIND_H);
  c.lineTo(0, WIND_H);
  c.closePath();
  c.fillStyle = color;
  c.fill();
  c.strokeStyle = 'rgba(20, 83, 45, 0.45)';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(0, baseY + 16);
  c.quadraticCurveTo(WIND_W * 0.3, baseY + 16 - amp * 0.8, WIND_W * 0.58, baseY + 16 - amp * 0.2);
  c.quadraticCurveTo(WIND_W * 0.82, baseY + 16 + amp * 0.3, WIND_W, baseY + 16 - amp * 0.35);
  c.stroke();
}

/* Pak Tani tergambar rapi: caping, masker, tangki, tongkat semprot.
   (x, groundY) = titik tengah di tanah. */
function drawFarmer(c, x, groundY) {
  const ink = '#1E3A2B';
  c.lineJoin = 'round';
  c.lineCap = 'round';

  // Bayangan tanah
  c.beginPath();
  c.ellipse(x, groundY + 6, 74, 12, 0, 0, Math.PI * 2);
  c.fillStyle = 'rgba(20, 83, 45, 0.35)';
  c.fill();

  // Tangki semprot kuning di punggung
  roundRectPath(c, x - 62, groundY - 158, 40, 84, 13);
  c.fillStyle = '#FFC531';
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = ink;
  c.stroke();
  roundRectPath(c, x - 51, groundY - 172, 18, 16, 5);
  c.fillStyle = '#E4572E';
  c.fill();
  c.stroke();

  // Kaki: celana panjang cokelat + sepatu bot
  c.fillStyle = '#8A5A33';
  c.strokeStyle = ink;
  c.lineWidth = 4;
  roundRectPath(c, x - 30, groundY - 82, 24, 62, 7);
  c.fill(); c.stroke();
  roundRectPath(c, x + 8, groundY - 82, 24, 62, 7);
  c.fill(); c.stroke();
  c.fillStyle = ink;
  roundRectPath(c, x - 38, groundY - 26, 38, 20, 7);
  c.fill();
  roundRectPath(c, x + 2, groundY - 26, 38, 20, 7);
  c.fill();

  // Badan: baju lengan panjang hijau
  c.beginPath();
  c.moveTo(x - 38, groundY - 168);
  c.quadraticCurveTo(x, groundY - 182, x + 38, groundY - 168);
  c.lineTo(x + 34, groundY - 78);
  c.quadraticCurveTo(x, groundY - 68, x - 34, groundY - 78);
  c.closePath();
  c.fillStyle = '#2F9E44';
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = ink;
  c.stroke();
  c.beginPath();
  c.moveTo(x, groundY - 172);
  c.lineTo(x, groundY - 76);
  c.strokeStyle = '#1E6B3C';
  c.stroke();

  // Lengan kiri ke bawah
  c.beginPath();
  c.moveTo(x - 34, groundY - 158);
  c.lineTo(x - 56, groundY - 104);
  c.strokeStyle = '#2F9E44';
  c.lineWidth = 19;
  c.stroke();
  c.beginPath();
  c.arc(x - 58, groundY - 98, 11, 0, Math.PI * 2);
  c.fillStyle = '#FFC531';
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = ink;
  c.stroke();

  // Lengan kanan memegang tongkat semprot ke depan
  c.beginPath();
  c.moveTo(x + 34, groundY - 156);
  c.lineTo(x + 74, groundY - 118);
  c.strokeStyle = '#2F9E44';
  c.lineWidth = 19;
  c.stroke();
  // Selang dari tangki ke tongkat
  c.beginPath();
  c.moveTo(x - 40, groundY - 120);
  c.quadraticCurveTo(x + 6, groundY - 66, x + 66, groundY - 104);
  c.strokeStyle = ink;
  c.lineWidth = 4;
  c.stroke();
  // Tongkat semprot (ujungnya di 318,282 saat x=218, groundY=392)
  c.beginPath();
  c.moveTo(x + 58, groundY - 102);
  c.lineTo(x + 100, groundY - 110);
  c.strokeStyle = ink;
  c.lineWidth = 6;
  c.stroke();
  c.beginPath();
  c.arc(x + 76, groundY - 114, 11, 0, Math.PI * 2);
  c.fillStyle = '#FFC531';
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = ink;
  c.stroke();

  // Kepala
  c.beginPath();
  c.arc(x, groundY - 196, 34, 0, Math.PI * 2);
  c.fillStyle = '#F7C491';
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = ink;
  c.stroke();
  // Mata senang
  c.beginPath();
  c.arc(x + 12, groundY - 202, 3.6, 0, Math.PI * 2);
  c.fillStyle = ink;
  c.fill();
  c.beginPath();
  c.arc(x + 24, groundY - 188, 6, 0, Math.PI * 2);
  c.fillStyle = 'rgba(244, 155, 122, 0.8)';
  c.fill();
  // Masker
  c.beginPath();
  c.moveTo(x - 6, groundY - 192);
  c.lineTo(x + 32, groundY - 192);
  c.quadraticCurveTo(x + 34, groundY - 166, x + 13, groundY - 164);
  c.quadraticCurveTo(x - 8, groundY - 166, x - 6, groundY - 192);
  c.closePath();
  c.fillStyle = '#FFF6E5';
  c.fill();
  c.lineWidth = 3.5;
  c.strokeStyle = ink;
  c.stroke();
  c.beginPath();
  c.moveTo(x + 2, groundY - 182);
  c.lineTo(x + 26, groundY - 182);
  c.strokeStyle = '#7FC8E8';
  c.stroke();

  // Caping kerucut
  c.beginPath();
  c.moveTo(x, groundY - 262);
  c.lineTo(x + 62, groundY - 216);
  c.quadraticCurveTo(x, groundY - 202, x - 62, groundY - 216);
  c.closePath();
  c.fillStyle = '#FFC531';
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = ink;
  c.stroke();
  c.beginPath();
  c.moveTo(x, groundY - 262);
  c.lineTo(x - 24, groundY - 212);
  c.moveTo(x, groundY - 262);
  c.lineTo(x + 24, groundY - 212);
  c.strokeStyle = '#E8A013';
  c.lineWidth = 3;
  c.stroke();
  c.beginPath();
  c.ellipse(x, groundY - 214, 62, 9, 0, 0, Math.PI * 2);
  c.fillStyle = '#F4B942';
  c.fill();
  c.lineWidth = 4;
  c.strokeStyle = ink;
  c.stroke();
}

function roundRectPath(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.lineTo(x + w - r, y);
  c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r);
  c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.closePath();
}

function setWindDirection(direction) {
  if (!WIND_INFO[direction]) return;
  state.windDirection = direction;

  // Hanya grup tombol angin yang diubah — tombol model AR tidak ikut tersentuh.
  document.querySelectorAll('#windControls .segmented-btn').forEach((btn) => {
    const isActive = btn.dataset.wind === direction;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });

  const info = WIND_INFO[direction];
  const statusEl = document.getElementById('windStatusText');
  const badgeEl = document.getElementById('windSafetyBadge');
  const textEl = document.getElementById('windAnalysisText');
  if (statusEl) statusEl.textContent = info.status;
  if (badgeEl) {
    badgeEl.textContent = info.badge;
    badgeEl.className = 'badge ' + (info.safe ? 'badge--safe' : 'badge--danger');
  }
  if (textEl) textEl.textContent = info.text;

  seedWindParticles();
  if (REDUCED_MOTION) drawWindScene(0);

  if (direction !== 'left-to-right' || state.user.progress.visitedWind) {
    state.user.progress.triedWind = true;
    checkAnginP3kProgress();
  }
}

/* ================= Kuis pintar ================= */

function startQuiz() {
  state.quiz = {
    currentIndex: 0,
    selectedOption: null,
    answered: false,
    correctCount: 0,
    wrongCount: 0,
    finished: false,
    results: []
  };
  renderQuizQuestion();
}

function renderQuizDots() {
  const dotsEl = document.getElementById('quizDots');
  if (!dotsEl) return;
  dotsEl.innerHTML = '';
  QUIZ_QUESTIONS.forEach((_, i) => {
    const dot = document.createElement('span');
    dot.className = 'quiz-dot';
    if (state.quiz.results[i] === true) dot.classList.add('is-right');
    else if (state.quiz.results[i] === false) dot.classList.add('is-wrong');
    else if (i === state.quiz.currentIndex) dot.classList.add('is-current');
    dotsEl.appendChild(dot);
  });
}

function renderQuizQuestion() {
  const q = QUIZ_QUESTIONS[state.quiz.currentIndex];
  const total = QUIZ_QUESTIONS.length;

  document.getElementById('quizStepLabel').textContent =
    'Soal ' + (state.quiz.currentIndex + 1) + ' dari ' + total;
  document.getElementById('quizProgressFill').style.width =
    ((state.quiz.currentIndex) / total) * 100 + '%';
  document.getElementById('quizQuestionText').textContent = q.question;
  renderQuizDots();

  const feedback = document.getElementById('quizFeedback');
  feedback.hidden = true;
  feedback.className = 'quiz-feedback';

  const list = document.getElementById('quizOptionsList');
  list.innerHTML = '';
  const letters = ['A', 'B', 'C'];
  q.options.forEach((option, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-option';
    btn.dataset.option = String(idx);

    const letter = document.createElement('span');
    letter.className = 'option-letter';
    letter.textContent = letters[idx];

    const label = document.createElement('span');
    label.textContent = option;

    const mark = document.createElement('span');
    mark.className = 'option-mark';
    mark.setAttribute('aria-hidden', 'true');

    btn.appendChild(letter);
    btn.appendChild(label);
    btn.appendChild(mark);
    btn.addEventListener('click', () => answerQuiz(idx));
    list.appendChild(btn);
  });

  const nextBtn = document.getElementById('btnNextQuiz');
  nextBtn.disabled = true;
  document.getElementById('btnNextQuizText').textContent = 'Pilih jawaban dulu ya';

  state.quiz.selectedOption = null;
  state.quiz.answered = false;
}

function answerQuiz(index) {
  if (state.quiz.answered) return;
  state.quiz.answered = true;
  state.quiz.selectedOption = index;

  const q = QUIZ_QUESTIONS[state.quiz.currentIndex];
  const isRight = index === q.answer;
  state.quiz.results[state.quiz.currentIndex] = isRight;
  if (isRight) state.quiz.correctCount++;
  else state.quiz.wrongCount++;

  document.querySelectorAll('#quizOptionsList .quiz-option').forEach((btn) => {
    const idx = Number(btn.dataset.option);
    btn.disabled = true;
    const mark = btn.querySelector('.option-mark');
    if (idx === q.answer) {
      btn.classList.add('is-correct');
      mark.innerHTML = '<svg class="icon icon--sm" aria-hidden="true"><use href="#i-check"/></svg>';
    } else if (idx === index) {
      btn.classList.add('is-wrong');
      mark.innerHTML = '<svg class="icon icon--sm" aria-hidden="true"><use href="#i-x"/></svg>';
    } else {
      btn.classList.add('is-dim');
    }
  });

  document.getElementById('quizProgressFill').style.width =
    ((state.quiz.currentIndex + 1) / QUIZ_QUESTIONS.length) * 100 + '%';
  renderQuizDots();

  const feedback = document.getElementById('quizFeedback');
  feedback.hidden = false;
  feedback.classList.add(isRight ? 'is-right' : 'is-wrong');
  document.getElementById('quizFeedbackIcon').innerHTML =
    '<svg class="icon" aria-hidden="true"><use href="#' + (isRight ? 'i-check' : 'i-sparkle') + '"/></svg>';
  document.getElementById('quizFeedbackTitle').textContent = isRight
    ? 'Betul! Kamu hebat!'
    : 'Hampir! Jawaban yang benar ditandai hijau ya.';
  document.getElementById('quizFeedbackText').textContent = q.explanation;

  const nextBtn = document.getElementById('btnNextQuiz');
  nextBtn.disabled = false;
  document.getElementById('btnNextQuizText').textContent =
    state.quiz.currentIndex === QUIZ_QUESTIONS.length - 1
      ? 'Lihat Bintangku!'
      : 'Soal Berikutnya';
}

function nextQuizStep() {
  if (!state.quiz.answered) return;
  if (state.quiz.currentIndex < QUIZ_QUESTIONS.length - 1) {
    state.quiz.currentIndex++;
    renderQuizQuestion();
  } else {
    finishQuiz();
  }
}

function finishQuiz() {
  const total = QUIZ_QUESTIONS.length;
  const score = Math.round((state.quiz.correctCount / total) * 100);
  state.quiz.finished = true;

  document.getElementById('evalScore').textContent = String(score);
  document.getElementById('evalCorrectCount').textContent = String(state.quiz.correctCount);
  document.getElementById('evalWrongCount').textContent = String(state.quiz.wrongCount);

  let stars = 1;
  let title = 'Tetap Semangat Belajar!';
  let desc = 'Yuk baca lagi materi Kenal Pestisida dan lihat APD Pak Tani, lalu coba kuisnya lagi!';
  if (score >= 80) {
    stars = 3;
    title = 'Hebat Sekali! Kamu Juara K3!';
    desc = 'Kamu sudah paham cara menjaga diri, memakai APD Pak Tani, dan menolong saat darurat!';
  } else if (score >= 50) {
    stars = 2;
    title = 'Bagus! Ayo Belajar Sedikit Lagi!';
    desc = 'Kamu sudah cukup paham. Coba baca lagi bagian Pertolongan Pertama (P3K) ya!';
  }

  const starsEl = document.getElementById('evalStars');
  starsEl.setAttribute('aria-label', 'Kamu mendapat ' + stars + ' dari 3 bintang');
  starsEl.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    starsEl.innerHTML +=
      '<svg class="eval-star' + (i < stars ? ' is-lit' : '') + '" viewBox="0 0 24 24" aria-hidden="true">' +
      '<path d="m12 3 2.7 5.6 6.1.8-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.4l6.1-.8Z" ' +
      'fill="' + (i < stars ? '#FFC531' : 'none') + '" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  }

  document.getElementById('evalTitle').textContent = title;
  document.getElementById('evalDesc').textContent = desc;

  if (state.user.highScore === null || score > state.user.highScore) {
    state.user.highScore = score;
  }
  state.user.progress.kuis = true;
  saveUserData();

  navigateTo('view-evaluation');
  launchConfetti();
}

function launchConfetti() {
  const layer = document.getElementById('confettiLayer');
  if (!layer || REDUCED_MOTION) return;
  layer.innerHTML = '';
  const colors = ['#FFC531', '#2F9E44', '#E4572E', '#7FC8E8', '#8A5A33'];
  for (let i = 0; i < 42; i++) {
    const star = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    star.setAttribute('viewBox', '0 0 24 24');
    star.setAttribute('class', 'confetti-star');
    const size = 14 + Math.random() * 18;
    star.style.left = Math.random() * 100 + '%';
    star.style.width = size + 'px';
    star.style.height = size + 'px';
    star.style.animationDuration = 2.2 + Math.random() * 1.8 + 's';
    star.style.animationDelay = Math.random() * 0.7 + 's';
    star.innerHTML =
      '<path d="m12 3 2.7 5.6 6.1.8-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.4l6.1-.8Z" fill="' +
      colors[i % colors.length] + '"/>';
    layer.appendChild(star);
  }
  window.setTimeout(() => { layer.innerHTML = ''; }, 5200);
}

/* ================= Profil: edit nama & reset ================= */

function setEditFormOpen(open) {
  const form = document.getElementById('editNameForm');
  const btn = document.getElementById('btnEditProfile');
  const input = document.getElementById('editNameInput');
  form.hidden = !open;
  btn.setAttribute('aria-expanded', String(open));
  if (open) {
    input.value = state.user.name;
    document.getElementById('editNameStatus').textContent = '';
    input.focus();
    input.select();
  }
}

function saveProfileName(event) {
  event.preventDefault();
  const input = document.getElementById('editNameInput');
  const status = document.getElementById('editNameStatus');
  const name = input.value.trim();
  if (!name) {
    status.textContent = 'Namanya jangan kosong ya, tulis dulu namamu.';
    status.classList.add('is-error');
    input.focus();
    return;
  }
  state.user.name = name;
  saveUserData();
  setEditFormOpen(false);
}

function resetAllData() {
  const keepName = state.user.name;
  state.user = defaultUser();
  state.user.name = keepName;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.warn('Data tidak bisa dihapus:', err);
  }
  saveUserData();
  document.querySelectorAll('#apdChips .apd-chip').forEach((chip) => {
    chip.classList.remove('is-selected');
  });
  state.quiz.finished = false;
  state.quiz.currentIndex = 0;
  document.getElementById('resetConfirm').hidden = true;
  document.getElementById('resetStatus').textContent =
    'Data belajarmu sudah dihapus. Ayo mulai petualangan baru dari Beranda!';
  renderProgress();
}

/* ================= Inisialisasi ================= */

function init() {
  loadUserData();
  initWindCanvas();
  renderOnlineBadge();
  renderProgress();
  switchArModel('benar');
  setWindDirection('left-to-right');
  startQuiz();

  // Navigasi dari semua tombol data-nav
  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', () => navigateTo(el.dataset.nav));
  });

  document.getElementById('btnMateriDone').addEventListener('click', () => {
    state.user.progress.materi = true;
    saveUserData();
    navigateTo('view-apd-game');
  });

  // Layar AR
  document.querySelectorAll('#modelSwitch .segmented-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchArModel(btn.dataset.model));
  });
  document.getElementById('btnToggleCam').addEventListener('click', toggleArCamera);
  document.getElementById('btnSwitchCam').addEventListener('click', switchArCamera);
  document.querySelectorAll('#apdChips .apd-chip').forEach((chip) => {
    chip.addEventListener('click', () => showApdInfo(chip.dataset.apd));
  });

  // Simulasi angin
  document.querySelectorAll('#windControls .segmented-btn').forEach((btn) => {
    btn.addEventListener('click', () => setWindDirection(btn.dataset.wind));
  });

  // Kuis
  document.getElementById('btnNextQuiz').addEventListener('click', nextQuizStep);
  document.getElementById('btnRestartQuiz').addEventListener('click', () => {
    startQuiz();
    navigateTo('view-quiz');
  });

  // Profil
  document.getElementById('btnEditProfile').addEventListener('click', () => {
    const form = document.getElementById('editNameForm');
    setEditFormOpen(form.hidden);
  });
  document.getElementById('btnCancelEdit').addEventListener('click', () => setEditFormOpen(false));
  document.getElementById('editNameForm').addEventListener('submit', saveProfileName);
  document.getElementById('btnResetData').addEventListener('click', () => {
    document.getElementById('resetConfirm').hidden = false;
    document.getElementById('resetStatus').textContent = '';
  });
  document.getElementById('btnResetNo').addEventListener('click', () => {
    document.getElementById('resetConfirm').hidden = true;
  });
  document.getElementById('btnResetYes').addEventListener('click', resetAllData);

  // Online / offline
  window.addEventListener('online', renderOnlineBadge);
  window.addEventListener('offline', renderOnlineBadge);

  // Hash routing: tombol back browser bekerja
  window.addEventListener('hashchange', handleHashChange);
  const initialView = VIEW_BY_HASH[window.location.hash] || 'view-home';
  navigateTo(initialView, false);
  if (!window.location.hash) {
    history.replaceState(null, '', ROUTES[initialView]);
  }

  // PWA: daftarkan service worker untuk mode offline
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch((err) => {
        console.warn('Service worker gagal didaftarkan:', err);
      });
    });
  }
}

document.addEventListener('DOMContentLoaded', init);
