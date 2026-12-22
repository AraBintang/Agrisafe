/**
 * AgriSafe Kids - Core Logic (Target: Anak TK & SD)
 * Edukasi Keselamatan Kerja Pertanian, APD 2D Interaktif, Simulasi Angin, P3K & Kuis
 */

const APD_DETAILS = {
  hat: {
    title: "🧢 Topi Pelindung",
    desc: "Melindungi kepala Pak Tani dari panas matahari dan percikan cairan dari atas."
  },
  goggles: {
    title: "🥽 Kacamata Pelindung",
    desc: "Menjaga mata agar tidak perih atau kemasukan kabut semprotan pestisida."
  },
  mask: {
    title: "😷 Masker Pelindung",
    desc: "Menutup hidung dan mulut supaya bau dan uap pestisida tidak terhirup."
  },
  clothes: {
    title: "👕 Baju Lengan Panjang & Celana Panjang",
    desc: "Menutupi kulit tangan, badan, dan kaki agar tidak langsung terkena cairan pestisida."
  },
  gloves: {
    title: "🧤 Sarung Tangan Karet",
    desc: "Melindungi jari dan telapak tangan saat memegang botol atau alat semprot."
  },
  boots: {
    title: "🥾 Sepatu Boots Karet",
    desc: "Menjaga kaki tetap kering dan aman dari genangan air atau lumpur di sawah."
  }
};

const state = {
  currentView: 'view-home',
  user: {
    name: 'Sahabat Tani Cilik',
    role: 'Siswa TK / SD',
    highScore: null,
    apdCompleted: false
  },
  apdEquipped: {
    hat: true,
    goggles: true,
    mask: true,
    clothes: false,
    gloves: false,
    boots: false
  },
  windSimulation: {
    direction: 'left-to-right',
    animationFrameId: null
  },
  quiz: {
    currentIndex: 0,
    selectedOption: null,
    correctCount: 0,
    wrongCount: 0,
    questions: [
      {
        question: "Bolehkan anak-anak menyentuh atau bermain dengan botol pestisida di kebun?",
        options: [
          "Boleh, kalau botolnya berwarna bagus",
          "Tidak boleh! Botol pestisida beracun dan berbahaya",
          "Boleh dipakai untuk wadah air minum"
        ],
        answer: 1
      },
      {
        question: "Pelindung apa yang dipakai Pak Tani agar uap pestisida tidak terhirup hidung?",
        options: [
          "Sepatu Boots",
          "Topi",
          "Masker"
        ],
        answer: 2
      },
      {
        question: "Kapan waktu yang paling baik untuk menyemprot tanaman?",
        options: [
          "Pagi atau sore hari saat tidak terlalu panas",
          "Siang bolong saat matahari sangat terik",
          "Saat angin bertiup sangat kencang"
        ],
        answer: 0
      },
      {
        question: "Bagaimana posisi Pak Tani yang aman terhadap arah angin saat menyemprot?",
        options: [
          "Menghadap ke arah datangnya angin",
          "Membelakangi angin agar kabut menjauh dari wajah",
          "Berputar-putar di tempat"
        ],
        answer: 1
      },
      {
        question: "Jika mata tidak sengaja terkena percikan pestisida, apa yang harus dilakukan?",
        options: [
          "Dikucek-kucek dengan tangan",
          "Bilas dengan air bersih mengalir selama 15 menit",
          "Dibiarkan saja sambil tidur"
        ],
        answer: 1
      },
      {
        question: "Jika ada yang tidak sengaja menelan pestisida, apa tindakan yang benar?",
        options: [
          "Jangan dipaksa muntah, segera bawa ke Dokter atau Puskesmas!",
          "Diberi minum air garam supaya muntah",
          "Disuruh lari keliling rumah"
        ],
        answer: 0
      }
    ]
  }
};

document.addEventListener('DOMContentLoaded', () => {
  loadUserData();
  initWindCanvas();
  updateProfileView();
});

function navigateTo(viewId) {
  state.currentView = viewId;
  document.querySelectorAll('.app-view').forEach(v => v.classList.remove('active'));

  const target = document.getElementById(viewId);
  if (target) {
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  updateNavState(viewId);

  if (viewId === 'view-wind') {
    startWindAnimation();
  } else {
    stopWindAnimation();
  }

  if (viewId !== 'view-apd-game') {
    stopArCamera();
  }

  if (viewId === 'view-quiz' && state.quiz.currentIndex === 0 && state.quiz.selectedOption === null) {
    renderCurrentQuestion();
  }
}

function updateNavState(viewId) {
  const navMap = {
    'view-home': 'nav-btn-home',
    'view-education': 'nav-btn-education',
    'view-apd-game': 'nav-btn-apd',
    'view-firstaid': 'nav-btn-firstaid',
    'view-profile': 'nav-btn-profile'
  };
  document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));
  const activeId = navMap[viewId];
  if (activeId) {
    const el = document.getElementById(activeId);
    if (el) el.classList.add('active');
  }
}

// FILTER KAMERA AR ALA IG (APD PAK TANI)
let arStream = null;
let arAnimId = null;
let arFacingMode = 'user';
let faceDetector = null;
let latestFaceBox = null;

function initFaceDetector() {
  if (faceDetector || typeof FaceDetection === 'undefined') return;
  try {
    faceDetector = new FaceDetection({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_detection/${file}`
    });
    faceDetector.setOptions({ model: 'short', minDetectionConfidence: 0.5 });
    faceDetector.onResults((results) => {
      if (results.detections && results.detections.length > 0) {
        latestFaceBox = results.detections[0].boundingBox;
      } else {
        latestFaceBox = null;
      }
    });
  } catch (e) {
    console.warn('FaceDetection init fallback:', e);
  }
}

async function startArCamera() {
  const video = document.getElementById('arVideo');
  const canvasEl = document.getElementById('arCanvas');
  const placeholder = document.getElementById('arCameraPlaceholder');
  const btnToggle = document.getElementById('btnToggleCam');
  if (!video || !canvasEl) return;

  stopArCamera();
  initFaceDetector();

  try {
    arStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: arFacingMode, width: { ideal: 640 }, height: { ideal: 720 } },
      audio: false
    });
    video.srcObject = arStream;
    await video.play();

    if (placeholder) placeholder.classList.add('hidden');
    if (btnToggle) btnToggle.innerText = '⏹️ Matikan Kamera';

    state.user.apdCompleted = true;
    saveUserData();

    const ctxAr = canvasEl.getContext('2d');
    let frameCount = 0;

    async function renderArFrame() {
      if (!arStream) return;
      if (video.readyState >= 2) {
        canvasEl.width = video.videoWidth || 360;
        canvasEl.height = video.videoHeight || 420;

        ctxAr.save();
        if (arFacingMode === 'user') {
          ctxAr.translate(canvasEl.width, 0);
          ctxAr.scale(-1, 1);
        }
        ctxAr.drawImage(video, 0, 0, canvasEl.width, canvasEl.height);
        ctxAr.restore();

        // Jalankan face detection setiap 3 frame agar ringan di HP
        frameCount++;
        if (faceDetector && frameCount % 3 === 0) {
          try { await faceDetector.send({ image: video }); } catch (_) {}
        }

        drawApdFaceFilter(ctxAr, canvasEl.width, canvasEl.height);
      }
      arAnimId = requestAnimationFrame(renderArFrame);
    }
    renderArFrame();
  } catch (err) {
    alert('Kamera tidak dapat diakses. Pastikan izin kamera diizinkan di browser dan menggunakan HTTPS.');
    console.error('Camera error:', err);
  }
}

function stopArCamera() {
  if (arAnimId) {
    cancelAnimationFrame(arAnimId);
    arAnimId = null;
  }
  if (arStream) {
    arStream.getTracks().forEach(t => t.stop());
    arStream = null;
  }
  const placeholder = document.getElementById('arCameraPlaceholder');
  const btnToggle = document.getElementById('btnToggleCam');
  if (placeholder) placeholder.classList.remove('hidden');
  if (btnToggle) btnToggle.innerText = '📷 Nyalakan Kamera';
}

function toggleArCamera() {
  if (arStream) {
    stopArCamera();
  } else {
    startArCamera();
  }
}

function switchArCamera() {
  arFacingMode = arFacingMode === 'user' ? 'environment' : 'user';
  if (arStream) startArCamera();
}

function captureArPhoto() {
  const canvasEl = document.getElementById('arCanvas');
  if (!canvasEl || !arStream) {
    alert('Nyalakan kamera terlebih dahulu untuk mengambil foto!');
    return;
  }
  const link = document.createElement('a');
  link.download = `AgriSafe-Filter-${Date.now()}.png`;
  link.href = canvasEl.toDataURL('image/png');
  link.click();
}

function drawApdFaceFilter(ctxAr, w, h) {
  // Gunakan koordinat wajah dari MediaPipe, atau fallback ke tengah layar
  let cx = w * 0.5;
  let cy = h * 0.45;
  let fw = w * 0.42;
  let fh = h * 0.38;

  if (latestFaceBox) {
    const rawX = latestFaceBox.xCenter;
    cx = (arFacingMode === 'user' ? (1 - rawX) : rawX) * w;
    cy = latestFaceBox.yCenter * h;
    fw = latestFaceBox.width * w;
    fh = latestFaceBox.height * h;
  }

  // 1. Topi Hijau Pak Tani
  if (state.apdEquipped.hat) {
    ctxAr.save();
    ctxAr.fillStyle = '#2e7d32';
    ctxAr.beginPath();
    ctxAr.ellipse(cx, cy - fh * 0.48, fw * 0.62, fh * 0.32, 0, Math.PI, 0);
    ctxAr.fill();
    ctxAr.fillStyle = '#1b5e20';
    ctxAr.beginPath();
    ctxAr.roundRect(cx - fw * 0.68, cy - fh * 0.5, fw * 1.36, fh * 0.12, 8);
    ctxAr.fill();
    ctxAr.restore();
  }

  // 2. Kacamata Pelindung
  if (state.apdEquipped.goggles) {
    ctxAr.save();
    const eyeY = cy - fh * 0.14;
    const lensW = fw * 0.34;
    const lensH = fh * 0.2;
    ctxAr.fillStyle = 'rgba(129, 212, 250, 0.45)';
    ctxAr.strokeStyle = '#0277bd';
    ctxAr.lineWidth = Math.max(3, fw * 0.025);
    ctxAr.beginPath();
    ctxAr.roundRect(cx - fw * 0.38, eyeY - lensH / 2, lensW, lensH, 8);
    ctxAr.roundRect(cx + fw * 0.04, eyeY - lensH / 2, lensW, lensH, 8);
    ctxAr.fill();
    ctxAr.stroke();
    ctxAr.beginPath();
    ctxAr.moveTo(cx - fw * 0.04, eyeY);
    ctxAr.lineTo(cx + fw * 0.04, eyeY);
    ctxAr.stroke();
    ctxAr.restore();
  }

  // 3. Masker Pelindung
  if (state.apdEquipped.mask) {
    ctxAr.save();
    const maskY = cy + fh * 0.18;
    const maskW = fw * 0.72;
    const maskH = fh * 0.36;
    ctxAr.fillStyle = '#ffffff';
    ctxAr.strokeStyle = '#90a4ae';
    ctxAr.lineWidth = Math.max(2, fw * 0.015);
    ctxAr.beginPath();
    ctxAr.roundRect(cx - maskW / 2, maskY - maskH / 2, maskW, maskH, 12);
    ctxAr.fill();
    ctxAr.stroke();
    ctxAr.restore();
  }
}

function toggleApdPart(part, btnEl) {
  state.apdEquipped[part] = !state.apdEquipped[part];
  if (btnEl) btnEl.classList.toggle('active', state.apdEquipped[part]);
  const info = APD_DETAILS[part];
  if (info) {
    document.getElementById('apdInfoTitle').innerText = info.title;
    document.getElementById('apdInfoDesc').innerText = info.desc;
  }
}

function switchArModel(mode, btnEl) {
  const viewer = document.getElementById('arViewer');
  const titleEl = document.getElementById('apdInfoTitle');
  const descEl = document.getElementById('apdInfoDesc');
  if (!viewer) return;

  document.querySelectorAll('#view-apd-game .btn-action').forEach(b => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');

  if (mode === 'benar') {
    viewer.setAttribute('src', 'assets/models/petani_apd_benar.glb');
    titleEl.innerText = '✅ Cara Benar: Memakai APD Lengkap';
    descEl.innerText = 'Pak Tani memakai Caping, Masker, Baju Lengan Pendek, Celana Panjang, Sarung Tangan, dan Sepatu Boot sehingga aman dari racun pestisida.';
  } else {
    viewer.setAttribute('src', 'assets/models/petani_apd_salah.glb');
    titleEl.innerText = '❌ Cara Salah: Tanpa Pengamanan (Berbahaya!)';
    descEl.innerText = 'Pak Tani hanya membawa alat semprot tanpa caping, tanpa masker, tanpa sarung tangan, tanpa sepatu boot, dan hanya memakai celana pendek. Ini sangat berbahaya!';
  }
}

function showApdInfoOnly(part) {
  const info = APD_DETAILS[part];
  if (info) {
    document.getElementById('apdInfoTitle').innerText = info.title;
    document.getElementById('apdInfoDesc').innerText = info.desc;
  }
}

// SIMULASI ARAH ANGIN
let canvas, ctx;
let particles = [];

function initWindCanvas() {
  canvas = document.getElementById('windCanvas');
  if (!canvas) return;
  ctx = canvas.getContext('2d');
  particles = [];
  for (let i = 0; i < 36; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: 40 + Math.random() * 140,
      radius: Math.random() * 3 + 1.5,
      speed: Math.random() * 2 + 1.5,
      opacity: Math.random() * 0.7 + 0.3
    });
  }
}

function startWindAnimation() {
  if (state.windSimulation.animationFrameId) return;

  function render() {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#e8f5e9';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#81c784';
    ctx.fillRect(0, 190, canvas.width, 50);

    drawFarmer(ctx, 100, 140);
    drawSpray(ctx, 135, 155);

    const dir = state.windSimulation.direction;
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

      if (dir === 'left-to-right') {
        ctx.fillStyle = `rgba(46, 125, 50, ${p.opacity})`;
        p.x += p.speed;
        if (p.x > canvas.width) p.x = 0;
      } else if (dir === 'right-to-left') {
        ctx.fillStyle = `rgba(198, 40, 40, ${p.opacity})`;
        p.x -= p.speed * 1.5;
        if (p.x < 0) p.x = canvas.width;
      } else {
        ctx.fillStyle = `rgba(230, 81, 0, ${p.opacity})`;
        p.x += (Math.random() - 0.5) * 4;
        p.y += (Math.random() - 0.5) * 4;
        if (p.x > canvas.width) p.x = 0;
        if (p.x < 0) p.x = canvas.width;
        if (p.y > 190) p.y = 50;
        if (p.y < 40) p.y = 180;
      }
      ctx.fill();
    });

    state.windSimulation.animationFrameId = requestAnimationFrame(render);
  }
  render();
}

function stopWindAnimation() {
  if (state.windSimulation.animationFrameId) {
    cancelAnimationFrame(state.windSimulation.animationFrameId);
    state.windSimulation.animationFrameId = null;
  }
}

function drawFarmer(c, x, y) {
  c.fillStyle = '#ffffff';
  c.fillRect(x - 12, y, 24, 30);
  c.fillStyle = '#2e7d32';
  c.fillRect(x - 12, y, 6, 26);
  c.fillRect(x + 6, y, 6, 26);
  c.fillStyle = '#5d4037';
  c.fillRect(x - 10, y + 30, 8, 22);
  c.fillRect(x + 2, y + 30, 8, 22);
  c.fillStyle = '#212121';
  c.fillRect(x - 11, y + 50, 9, 8);
  c.fillRect(x + 2, y + 50, 9, 8);

  c.beginPath();
  c.arc(x, y - 10, 10, 0, Math.PI * 2);
  c.fillStyle = '#ffcc80';
  c.fill();

  c.fillStyle = '#2e7d32';
  c.fillRect(x - 12, y - 22, 24, 8);
  c.fillStyle = '#ffffff';
  c.fillRect(x + 1, y - 12, 8, 7);
}

function drawSpray(c, x, y) {
  c.strokeStyle = '#424242';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(x - 20, y - 5);
  c.lineTo(x + 10, y);
  c.stroke();

  c.fillStyle = 'rgba(76, 175, 80, 0.35)';
  c.beginPath();
  c.moveTo(x + 10, y);
  c.lineTo(x + 60, y - 25);
  c.lineTo(x + 60, y + 25);
  c.closePath();
  c.fill();
}

function setWindDirection(direction, btnEl) {
  state.windSimulation.direction = direction;
  document.querySelectorAll('.btn-action').forEach(b => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');

  const indText = document.getElementById('windStatusText');
  const indBadge = document.getElementById('windSafetyBadge');
  const anText = document.getElementById('windAnalysisText');

  if (direction === 'left-to-right') {
    indText.innerText = "Angin dari Belakang (Aman)";
    indBadge.className = "badge-safe";
    indBadge.innerText = "AMAN";
    anText.innerText = "Angin bertiup dari belakang Pak Tani, sehingga kabut pestisida menjauh ke depan dan tidak mengenai tubuh.";
  } else if (direction === 'right-to-left') {
    indText.innerText = "Angin dari Depan (Bahaya!)";
    indBadge.className = "badge-danger";
    indBadge.innerText = "BAHAYA";
    anText.innerText = "Jangan menyemprot melawan angin! Kabut pestisida akan terbang berbalik mengenai wajah dan mata Pak Tani.";
  } else {
    indText.innerText = "Angin Kencang / Berputar";
    indBadge.className = "badge-danger";
    indBadge.innerText = "TUNDA DULU";
    anText.innerText = "Saat angin terlalu kencang, Pak Tani harus berhenti menyemprot karena kabut bisa terbang ke mana-mana.";
  }
}

// KUIS PINTAR
function renderCurrentQuestion() {
  const q = state.quiz.questions[state.quiz.currentIndex];
  document.getElementById('quizStepLabel').innerText = `Soal ${state.quiz.currentIndex + 1} dari ${state.quiz.questions.length}`;
  document.getElementById('quizProgressBar').style.width = `${((state.quiz.currentIndex + 1) / state.quiz.questions.length) * 100}%`;
  document.getElementById('quizQuestionText').innerText = q.question;

  const optContainer = document.getElementById('quizOptionsList');
  optContainer.innerHTML = '';

  const labels = ['A', 'B', 'C'];
  q.options.forEach((opt, idx) => {
    const div = document.createElement('div');
    div.className = 'quiz-option';
    div.innerHTML = `<div class="option-badge">${labels[idx]}</div><div>${opt}</div>`;
    div.onclick = () => selectQuizOption(idx, div);
    optContainer.appendChild(div);
  });

  const btnNext = document.getElementById('btnNextQuiz');
  btnNext.disabled = true;
  btnNext.innerText = (state.quiz.currentIndex === state.quiz.questions.length - 1) ? 'Lihat Bintangku!' : 'Lanjut';
  state.quiz.selectedOption = null;
}

function selectQuizOption(index, element) {
  state.quiz.selectedOption = index;
  document.querySelectorAll('.quiz-option').forEach(el => el.classList.remove('selected'));
  element.classList.add('selected');
  document.getElementById('btnNextQuiz').disabled = false;
}

function submitAnswer() {
  const q = state.quiz.questions[state.quiz.currentIndex];
  if (state.quiz.selectedOption === q.answer) {
    state.quiz.correctCount++;
  } else {
    state.quiz.wrongCount++;
  }

  if (state.quiz.currentIndex < state.quiz.questions.length - 1) {
    state.quiz.currentIndex++;
    renderCurrentQuestion();
  } else {
    finishQuiz();
  }
}

function finishQuiz() {
  const total = state.quiz.questions.length;
  const score = Math.round((state.quiz.correctCount / total) * 100);

  document.getElementById('evalScore').innerText = score;
  document.getElementById('evalCorrectCount').innerText = state.quiz.correctCount;
  document.getElementById('evalWrongCount').innerText = state.quiz.wrongCount;

  const starsEl = document.getElementById('evalStars');
  const titleEl = document.getElementById('evalTitle');
  const descEl = document.getElementById('evalDesc');

  if (score >= 80) {
    starsEl.innerText = "⭐⭐⭐";
    titleEl.innerText = "Hebat Sekali! Kamu Juara K3!";
    descEl.innerText = "Kamu sudah paham cara menjaga diri, memakai APD Pak Tani, dan menolong saat darurat!";
  } else if (score >= 50) {
    starsEl.innerText = "⭐⭐";
    titleEl.innerText = "Bagus! Ayo Belajar Sedikit Lagi!";
    descEl.innerText = "Kamu sudah cukup paham, coba baca lagi bagian Pertolongan Pertama (P3K) ya!";
  } else {
    starsEl.innerText = "⭐";
    titleEl.innerText = "Tetap Semangat Belajar!";
    descEl.innerText = "Yuk baca lagi materi Kenal Pestisida dan mainkan Game APD Pak Tani!";
  }

  if (state.user.highScore === null || score > state.user.highScore) {
    state.user.highScore = score;
    saveUserData();
  }

  navigateTo('view-evaluation');
}

function restartQuiz() {
  state.quiz.currentIndex = 0;
  state.quiz.selectedOption = null;
  state.quiz.correctCount = 0;
  state.quiz.wrongCount = 0;
  renderCurrentQuestion();
  navigateTo('view-quiz');
}

// PROFIL & STORAGE
function loadUserData() {
  try {
    const saved = localStorage.getItem('agrisafe_kids_user');
    if (saved) {
      state.user = { ...state.user, ...JSON.parse(saved) };
    }
  } catch (e) {
    console.warn("Storage not available:", e);
  }
}

function saveUserData() {
  try {
    localStorage.setItem('agrisafe_kids_user', JSON.stringify(state.user));
    updateProfileView();
  } catch (e) {
    console.warn("Storage write error:", e);
  }
}

function updateProfileView() {
  const nameEl = document.getElementById('profileName');
  const hsEl = document.getElementById('profileHighScore');
  const apdEl = document.getElementById('profileApdStatus');

  if (nameEl) nameEl.innerText = state.user.name;
  if (hsEl) hsEl.innerText = state.user.highScore !== null ? `${state.user.highScore} / 100` : "Belum ada";
  if (apdEl) apdEl.innerText = state.user.apdCompleted ? "✅ Sudah Lengkap!" : "Belum Lengkap";
}

function editProfile() {
  const newName = prompt("Siapa namamu?", state.user.name);
  if (newName && newName.trim() !== "") {
    state.user.name = newName.trim();
    saveUserData();
  }
}
