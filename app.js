/**
 * AgriSafe AR - Core Logic
 * Web App Edukasi Keselamatan Kerja & WebAR
 */

// STATE MANAGEMENT
const state = {
  currentView: 'view-home',
  user: {
    name: 'Gilang Hanif Yuananta',
    role: 'Praktisi Pertanian',
    highScore: null,
    arScanned: true
  },
  windSimulation: {
    direction: 'left-to-right', // 'left-to-right', 'right-to-left', 'opposing'
    animationFrameId: null
  },
  quiz: {
    currentIndex: 0,
    selectedOption: null,
    score: 0,
    correctCount: 0,
    wrongCount: 0,
    questions: [
      {
        question: "Apa tindakan pertama yang WAJIB dilakukan sebelum mencampur atau menyemprot pestisida?",
        options: [
          "Makan dan minum secukupnya di lahan sawah",
          "Memakai Alat Pelindung Diri (APD) lengkap",
          "Menyemprotkan sedikit pestisida ke udara untuk cek angin",
          "Mencampurkan air tanpa membaca petunjuk label"
        ],
        answer: 1,
        explanation: "Penggunaan APD lengkap wajib dipakai sebelum menyentuh atau membuka botol konsentrat pestisida."
      },
      {
        question: "Bagaimana posisi tubuh operator semprot yang benar terhadap hembusan arah angin?",
        options: [
          "Menghadap langsung ke arah datangnya hembusan angin",
          "Membelakangi arah angin (angin bertiup dari belakang menjauh)",
          "Bebas ke segala arah tanpa perlu mempedulikan angin",
          "Menyemprot saat angin berputar kencang"
        ],
        answer: 1,
        explanation: "Petani wajib membelakangi angin agar droplet kabut racun tidak berbalik mengenai wajah dan badan."
      },
      {
        question: "Jenis pelindung pernapasan apa yang disarankan untuk aplikasi pestisida kimia?",
        options: [
          "Respirator berfilter kimia atau masker berkatup N95/FFP2",
          "Masker kain tipis 1 lapis",
          "Sapu tangan atau syal yang dibasahi air",
          "Cukup menahan napas saat menyemprot"
        ],
        answer: 0,
        explanation: "Masker kain tidak mampu menyaring uap bahan kimia; diperlukan masker khusus dengan filter aerosol/uap organik."
      },
      {
        question: "Bagaimana cara penanganan yang benar terhadap botol/wadah bekas pestisida?",
        options: [
          "Dicuci lalu dipakai untuk tempat menyimpan air minum",
          "Dibuang langsung ke sungai atau saluran irigasi sawah",
          "Dibilas 3 kali, dirusak/dilubangi, lalu dikubur atau diserahkan ke bank B3",
          "Dibakar di dekat perumahan warga"
        ],
        answer: 2,
        explanation: "Metode 3K (Kuras bilas, Keringkan & Rusak, Kubur/kumpulkan ke pengolah limbah B3) mencegah keracunan massal."
      },
      {
        question: "Apa gejala dini umum jika seseorang mengalami paparan racun pestisida berlebih?",
        options: [
          "Tubuh terasa sangat berenergi dan segar",
          "Pusing, mual, keringat dingin, dan mata perih",
          "Nafsu makan meningkat tajam",
          "Rasa kantuk ringan biasa tanpa rasa mual"
        ],
        answer: 1,
        explanation: "Pusing, mual, muntah, dan mata berair adalah indikasi awal keracunan pestisida golongan organofosfat/karbamat."
      }
    ]
  }
};

// INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
  loadUserData();
  initWindCanvas();
  updateProfileView();
});

// NAVIGATION
function navigateTo(viewId) {
  state.currentView = viewId;
  
  // Hide all views
  const views = document.querySelectorAll('.app-view');
  views.forEach(v => v.classList.remove('active'));

  // Show target view
  const target = document.getElementById(viewId);
  if (target) {
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Update bottom nav highlighting
  updateNavState(viewId);

  // View specific handlers
  if (viewId === 'view-wind') {
    startWindAnimation();
  } else {
    stopWindAnimation();
  }

  if (viewId === 'view-quiz' && state.quiz.currentIndex === 0 && state.quiz.selectedOption === null) {
    renderCurrentQuestion();
  }
}

function updateNavState(viewId) {
  const navBtns = {
    'view-home': 'nav-btn-home',
    'view-education': 'nav-btn-education',
    'view-apd': 'nav-btn-education',
    'view-ar': 'nav-btn-ar',
    'view-wind': 'nav-btn-home',
    'view-quiz': 'nav-btn-home',
    'view-evaluation': 'nav-btn-home',
    'view-profile': 'nav-btn-profile'
  };

  document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));
  const activeNavId = navBtns[viewId];
  if (activeNavId) {
    const el = document.getElementById(activeNavId);
    if (el) el.classList.add('active');
  }
}

// WIND SIMULATION CANVAS
let canvas, ctx;
let particles = [];

function initWindCanvas() {
  canvas = document.getElementById('windCanvas');
  if (!canvas) return;
  ctx = canvas.getContext('2d');

  // Generate particles
  particles = [];
  for (let i = 0; i < 40; i++) {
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

    // Draw background landscape (ground & sky)
    ctx.fillStyle = '#ebf7ed';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Green ground
    ctx.fillStyle = '#a5d6a7';
    ctx.fillRect(0, 190, canvas.width, 50);

    // Farmer representation
    drawFarmer(ctx, 100, 140);

    // Draw Spray nozzle
    drawSpray(ctx, 135, 155);

    // Draw animated wind & spray particles
    const dir = state.windSimulation.direction;
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

      if (dir === 'left-to-right') {
        // Wind moving forward (Safe)
        ctx.fillStyle = `rgba(46, 125, 50, ${p.opacity})`;
        p.x += p.speed;
        p.y += (Math.random() - 0.5) * 0.5;
        if (p.x > canvas.width) p.x = 0;
      } else if (dir === 'right-to-left') {
        // Wind opposing (Danger to farmer)
        ctx.fillStyle = `rgba(198, 40, 40, ${p.opacity})`;
        p.x -= p.speed * 1.5;
        p.y += (Math.random() - 0.5) * 0.8;
        if (p.x < 0) p.x = canvas.width;
      } else {
        // Turbulent wind (Dangerous)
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
  // Simple stylized farmer silhouette with PPE
  c.fillStyle = '#fbc02d'; // Yellow Hazmat/PPE suit
  c.fillRect(x - 12, y, 24, 45); // Body
  
  // Head & Helmet
  c.beginPath();
  c.arc(x, y - 10, 10, 0, Math.PI * 2);
  c.fillStyle = '#fbc02d';
  c.fill();

  // Face shield / Mask
  c.fillStyle = '#424242';
  c.fillRect(x + 2, y - 14, 8, 8);

  // Spray Tank on back
  c.fillStyle = '#0288d1';
  c.fillRect(x - 18, y + 5, 8, 28);

  // Legs & Boots
  c.fillStyle = '#212121';
  c.fillRect(x - 10, y + 45, 8, 15);
  c.fillRect(x + 2, y + 45, 8, 15);
}

function drawSpray(c, x, y) {
  // Spray lance
  c.strokeStyle = '#424242';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(x - 20, y - 5);
  c.lineTo(x + 10, y);
  c.stroke();

  // Spray cone mist
  c.fillStyle = 'rgba(76, 175, 80, 0.35)';
  c.beginPath();
  c.moveTo(x + 10, y);
  c.lineTo(x + 60, y - 25);
  c.lineTo(x + 60, y + 25);
  c.closePath();
  c.fill();
}

function setWindDirection(direction) {
  state.windSimulation.direction = direction;
  const indText = document.getElementById('windStatusText');
  const indBadge = document.getElementById('windSafetyBadge');
  const anText = document.getElementById('windAnalysisText');

  if (direction === 'left-to-right') {
    indText.innerText = "Arah Angin: Dari Kiri (Searah Semprotan)";
    indBadge.className = "badge-safe";
    indBadge.innerText = "KONDISI AMAN";
    anText.innerText = "Petani berdiri membelakangi arah angin. Partikel kabut pestisida ditiup menjauh dari tubuh operator.";
  } else if (direction === 'right-to-left') {
    indText.innerText = "Arah Angin: Dari Depan (Berlawanan)";
    indBadge.className = "badge-danger";
    indBadge.innerText = "SANGAT BERBAHAYA!";
    anText.innerText = "PERINGATAN: Angin bertiup mengarah ke muka petani. Partikel racun akan mengenai wajah, mata, dan pakaian!";
  } else {
    indText.innerText = "Arah Angin: Berputar / Tidak Menentu";
    indBadge.className = "badge-danger";
    indBadge.innerText = "TUNDA PENYEMPROTAN";
    anText.innerText = "Angin kencang atau berputar menyebabkan penyebaran bahan kimia tidak tepat sasaran dan mencemari pemukiman.";
  }
}

// QUIZ ENGINE
function renderCurrentQuestion() {
  const q = state.quiz.questions[state.quiz.currentIndex];
  document.getElementById('quizStepLabel').innerText = `Pertanyaan ${state.quiz.currentIndex + 1} dari ${state.quiz.questions.length}`;
  document.getElementById('quizProgressBar').style.width = `${((state.quiz.currentIndex + 1) / state.quiz.questions.length) * 100}%`;
  document.getElementById('quizQuestionText').innerText = q.question;

  const optContainer = document.getElementById('quizOptionsList');
  optContainer.innerHTML = '';

  const labels = ['A', 'B', 'C', 'D'];
  q.options.forEach((opt, idx) => {
    const div = document.createElement('div');
    div.className = 'quiz-option';
    div.innerHTML = `
      <div class="option-badge">${labels[idx]}</div>
      <div class="option-label">${opt}</div>
    `;
    div.onclick = () => selectQuizOption(idx, div);
    optContainer.appendChild(div);
  });

  const btnNext = document.getElementById('btnNextQuiz');
  btnNext.disabled = true;
  btnNext.innerText = (state.quiz.currentIndex === state.quiz.questions.length - 1) ? 'Lihat Hasil Evaluasi' : 'Lanjut';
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
  state.quiz.score = score;

  // Update Evaluation View
  document.getElementById('evalScore').innerText = score;
  document.getElementById('evalCorrectCount').innerText = state.quiz.correctCount;
  document.getElementById('evalWrongCount').innerText = state.quiz.wrongCount;

  const titleEl = document.getElementById('evalTitle');
  const descEl = document.getElementById('evalDesc');
  const iconEl = document.getElementById('evalIcon');

  if (score >= 80) {
    iconEl.innerText = "🏆";
    titleEl.innerText = "Luar Biasa, Pemahaman Sempurna!";
    descEl.innerText = "Anda telah menguasai SOP keselamatan kerja pestisida dan siap mengaplikasikannya di lapangan.";
  } else if (score >= 60) {
    iconEl.innerText = "👍";
    titleEl.innerText = "Cukup Baik, Tingkatkan Pemahaman!";
    descEl.innerText = "Anda sudah memahami dasar APD, tetapi perlu memperhatikan teknik penanganan limbah dan arah angin.";
  } else {
    iconEl.innerText = "⚠️";
    titleEl.innerText = "Perlu Belajar Ulang!";
    descEl.innerText = "Sangat disarankan membaca ulang Materi Edukasi K3 demi keselamatan diri sebelum menyemprot.";
  }

  // Save High Score
  if (!state.user.highScore || score > state.user.highScore) {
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
  state.quiz.score = 0;
  renderCurrentQuestion();
  navigateTo('view-quiz');
}

// PROFILE & STORAGE
function loadUserData() {
  try {
    const saved = localStorage.getItem('agrisafe_user');
    if (saved) {
      const parsed = JSON.parse(saved);
      state.user = { ...state.user, ...parsed };
    }
  } catch (e) {
    console.warn("Storage not available:", e);
  }
}

function saveUserData() {
  try {
    localStorage.setItem('agrisafe_user', JSON.stringify(state.user));
    updateProfileView();
  } catch (e) {
    console.warn("Storage write error:", e);
  }
}

function updateProfileView() {
  const nameEl = document.getElementById('profileName');
  const roleEl = document.getElementById('profileRole');
  const hsEl = document.getElementById('profileHighScore');

  if (nameEl) nameEl.innerText = state.user.name;
  if (roleEl) roleEl.innerText = state.user.role;
  if (hsEl) hsEl.innerText = state.user.highScore !== null ? `${state.user.highScore} / 100` : "Belum Mengerjakan";
}

function editProfile() {
  const newName = prompt("Masukkan Nama Anda:", state.user.name);
  if (newName && newName.trim() !== "") {
    state.user.name = newName.trim();
    saveUserData();
  }
}

function openMarkerHelper() {
  alert("Marker Hiro: Arahkan kamera web ke pola kotak hitam berlatar putih dengan tulisan HIRO di tengah untuk mendeteksi objek 3D APD.");
}
