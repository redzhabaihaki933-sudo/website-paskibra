const MONTHS = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];

const sampleAcara = [
  { id: 1, nama: 'Latihan Rutin Sabtu', tanggal: '2026-08-15', lokasi: 'Lapangan Sekolah', status: 'upcoming', deskripsi: 'Latihan baris-berbaris' },
  { id: 2, nama: 'Upacara 17 Agustus', tanggal: '2026-08-17', lokasi: 'Halaman Sekolah', status: 'upcoming', deskripsi: 'Pengibaran bendera HUT RI' },
  { id: 3, nama: 'Seleksi Calon Anggota', tanggal: '2026-07-20', lokasi: 'Aula Sekolah', status: 'done', deskripsi: 'Seleksi fisik' },
  { id: 4, nama: 'Latihan Gabungan', tanggal: '2026-09-05', lokasi: 'Stadion Mini', status: 'upcoming', deskripsi: 'Gabungan sekolah lain' }
];

const sampleAnggota = [
  { id: 1, nama: 'REDZHA BAIHAKI', kelas: '11 TKJ 1', jabatan: 'Pampas', hp: '081234567890' },
  { id: 2, nama: 'RIDZKY BAIHAKI', kelas: '11 TKJ 1', jabatan: 'Logistick', hp: '081298765432' },
  { id: 3, nama: 'ALIF APRIANSYAH', kelas: '11 TSM 2', jabatan: 'Ketua umum', hp: '' },
  { id: 4, nama: 'CITRA KIRANA', kelas: '11 DKV 1', jabatan: 'Bendahara', hp: '082112345678' },
  { id: 5, nama: 'Said Agil', kelas: '11 TSM 1', jabatan: 'Logistick', hp: '' }
];

// Paksa load data contoh
let acara = sampleAcara;
let anggota = sampleAnggota;

// Coba ambil dari localStorage, tapi kalau kosong pakai sample
try {
  const savedAcara = JSON.parse(localStorage.getItem('paskibra_acara'));
  if (savedAcara && Array.isArray(savedAcara) && savedAcara.length > 0) {
    acara = savedAcara;
  }
  const savedAnggota = JSON.parse(localStorage.getItem('paskibra_anggota'));
  if (savedAnggota && Array.isArray(savedAnggota) && savedAnggota.length > 0) {
    anggota = savedAnggota;
  }
} catch(e) {}

function saveData() {
  localStorage.setItem('paskibra_acara', JSON.stringify(acara));
  localStorage.setItem('paskibra_anggota', JSON.stringify(anggota));
}

const pages = {
  beranda: 'Beranda',
  acara: 'Acara',
  anggota: 'Anggota',
  tentang: 'Tentang'
};

// Navigasi
document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', function() {
    const page = this.dataset.page;

    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    this.classList.add('active');

    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById('page-' + page).classList.add('active');
    document.getElementById('pageTitle').textContent = pages[page];

    const addBtn = document.getElementById('headerAddBtn');
    if (page === 'acara' || page === 'anggota') {
      addBtn.style.display = 'inline-flex';
      addBtn.onclick = page === 'acara' ? openAddModal : openAddAnggota;
    } else {
      addBtn.style.display = 'none';
    }

    closeSidebar();

    if (page === 'beranda') updateBeranda();
    if (page === 'acara') renderAcara();
    if (page === 'anggota') renderAnggota();
  });
});

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('sidebarOverlay').classList.toggle('show');
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarOverlay').classList.remove('show');
}

document.getElementById('menuBtn').addEventListener('click', function(e) {
  e.preventDefault();
  e.stopPropagation();
  toggleSidebar();
});

document.getElementById('sidebarOverlay').addEventListener('click', closeSidebar);

function formatDate(str) {
  if (!str) return { day: '-', month: '-' };
  const d = new Date(str + 'T00:00:00');
  return { day: d.getDate(), month: MONTHS[d.getMonth()] };
}

function statusBadge(status) {
  const map = {
    upcoming: ['badge-upcoming', 'Akan Datang'],
    ongoing: ['badge-ongoing', 'Berlangsung'],
    done: ['badge-done', 'Selesai']
  };

  const [cls, text] = map[status] || map.upcoming;
  return `<span class="badge ${cls}">${text}</span>`;

}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}

function renderAcara() {
  const q = (document.getElementById('searchAcara')?.value || '').toLowerCase();
  const list = document.getElementById('acaraList');
  let filtered = acara.filter(a =>
    a.nama.toLowerCase().includes(q) ||
    a.lokasi.toLowerCase().includes(q)
  );
  filtered.sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  if (filtered.length === 0) {
    list.innerHTML = `<div class="empty-state"><h3>Belum ada acara</h3></div>`;
    return;
  }

  list.innerHTML = filtered.map(a => {
    const { day, month } = formatDate(a.tanggal);
    return `
      <div class="event-card">
        <div class="event-date">
          <div class="day">${day}</div>
          <div class="month">${month}</div>
        </div>
        <div class="event-body">
          <h3>${escapeHtml(a.nama)}</h3>
          <div class="event-meta">
            <span>${escapeHtml(a.lokasi)}</span>
            ${statusBadge(a.status)}
          </div>
        </div>
        <div class="event-actions">
          <button class="icon-btn" onclick="editAcara(${a.id})">✎</button>
          <button class="icon-btn" onclick="deleteAcara(${a.id})">🗑</button>
        </div>
      </div>`;
  }).join('');
}

function renderAnggota() {
  const q = (document.getElementById('searchAnggota')?.value || '').toLowerCase();
  const list = document.getElementById('anggotaList');
  let filtered = anggota.filter(a =>
    a.nama.toLowerCase().includes(q) ||
    a.kelas.toLowerCase().includes(q)
  );

  if (filtered.length === 0) {
    list.innerHTML = `<div class="empty-state"><h3>Belum ada anggota</h3></div>`;
    return;
  }

  list.innerHTML = filtered.map(a => {
    const initial = a.nama.split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase();
    return `
      <div class="member-card">
        <div class="avatar">${initial}</div>
        <div class="event-body">
          <h3>${escapeHtml(a.nama)}</h3>
          <div class="event-meta">
            <span>${escapeHtml(a.kelas)}</span> · <span>${escapeHtml(a.jabatan)}</span>
          </div>
        </div>
        <div class="event-actions">
          <button class="icon-btn" onclick="editAnggota(${a.id})">✎</button>
          <button class="icon-btn" onclick="deleteAnggota(${a.id})">🗑</button>
        </div>
      </div>`;
  }).join('');
}

function updateBeranda() {
  document.getElementById('statAcara').textContent = acara.length;
  document.getElementById('statUpcoming').textContent = acara.filter(a => a.status === 'upcoming').length;
  document.getElementById('statDone').textContent = acara.filter(a => a.status === 'done').length;
  document.getElementById('statAnggota').textContent = anggota.length;

  const list = document.getElementById('berandaAcaraList');
  const upcoming = [...acara]
    .filter(a => a.status !== 'done')
    .sort((a, b) => a.tanggal.localeCompare(b.tanggal))
    .slice(0, 3);

  if (upcoming.length === 0) {
    list.innerHTML = `<div class="empty-state"><p>Tidak ada acara mendatang</p></div>`;
    return;
  }

  list.innerHTML = upcoming.map(a => {
    const { day, month } = formatDate(a.tanggal);
    return `
      <div class="event-card">
        <div class="event-date">
          <div class="day">${day}</div>
          <div class="month">${month}</div>
        </div>
        <div class="event-body">
          <h3>${escapeHtml(a.nama)}</h3>
          <div class="event-meta">
            <span>${escapeHtml(a.lokasi)}</span>
            ${statusBadge(a.status)}
          </div>
        </div>
      </div>`;
  }).join('');
}

function openAddModal() {
  document.getElementById('modalTitle').textContent = 'Tambah Acara';
  document.getElementById('formAcara').reset();
  document.getElementById('editId').value = '';
  document.getElementById('modalAcara').classList.add('show');
}

function editAcara(id) {
  const a = acara.find(x => x.id === id);
  if (!a) return;
  document.getElementById('modalTitle').textContent = 'Edit Acara';
  document.getElementById('editId').value = a.id;
  document.getElementById('namaAcara').value = a.nama;
  document.getElementById('tanggalAcara').value = a.tanggal;
  document.getElementById('lokasiAcara').value = a.lokasi;
  document.getElementById('statusAcara').value = a.status;
  document.getElementById('deskripsiAcara').value = a.deskripsi || '';
  document.getElementById('modalAcara').classList.add('show');
}

function closeModal() {
  document.getElementById('modalAcara').classList.remove('show');
}

function saveAcara(e) {
  e.preventDefault();
  const id = document.getElementById('editId').value;
  const data = {
    nama: document.getElementById('namaAcara').value.trim(),
    tanggal: document.getElementById('tanggalAcara').value,
    lokasi: document.getElementById('lokasiAcara').value.trim(),
    status: document.getElementById('statusAcara').value,
    deskripsi: document.getElementById('deskripsiAcara').value.trim()
  };

  if (id) {
    const idx = acara.findIndex(x => x.id === +id);
    if (idx > -1) acara[idx] = { ...acara[idx], ...data };
    showToast('Acara diubah');
  } else {
    const newId = acara.length ? Math.max(...acara.map(x => x.id)) + 1 : 1;
    acara.push({ id: newId, ...data });
    showToast('Acara ditambahkan');
  }
  saveData();
  closeModal();
  renderAcara();
  updateBeranda();
}

function deleteAcara(id) {
  if(!confirm('Hapus acara ini?')) return;
  acara = acara.filter(x => x.id !== id);
  saveData();
  renderAcara();
  updateBeranda();
  showToast('Acara dihapus');
}

function openAddAnggota() {
  document.getElementById('modalAnggotaTitle').textContent = 'Tambah Anggota';
  document.getElementById('formAnggota').reset();
  document.getElementById('editAnggotaId').value = '';
  document.getElementById('modalAnggota').classList.add('show');
}

function editAnggota(id) {
  const a = anggota.find(x => x.id === id);
  if (!a) return;
  document.getElementById('modalAnggotaTitle').textContent = 'Edit Anggota';
  document.getElementById('editAnggotaId').value = a.id;
  document.getElementById('namaAnggota').value = a.nama;
  document.getElementById('kelasAnggota').value = a.kelas;
  document.getElementById('jabatanAnggota').value = a.jabatan;
  document.getElementById('hpAnggota').value = a.hp || '';
  document.getElementById('modalAnggota').classList.add('show');
}

function closeModalAnggota() {
  document.getElementById('modalAnggota').classList.remove('show');
}

function saveAnggota(e) {
  e.preventDefault();
  const id = document.getElementById('editAnggotaId').value;
  const data = {
    nama: document.getElementById('namaAnggota').value.trim(),
    kelas: document.getElementById('kelasAnggota').value.trim(),
    jabatan: document.getElementById('jabatanAnggota').value.trim(),
    hp: document.getElementById('hpAnggota').value.trim()
  };

  if (id) {
    const idx = anggota.findIndex(x => x.id === +id);
    if (idx > -1) anggota[idx] = { ...anggota[idx], ...data };
    showToast('Anggota diubah');
  } else {
    const newId = anggota.length ? Math.max(...anggota.map(x => x.id)) + 1 : 1;
    anggota.push({ id: newId, ...data });
    showToast('Anggota ditambahkan');
  }
  saveData();
  closeModalAnggota();
  renderAnggota();
  updateBeranda();
}

function deleteAnggota(id) {
  if (!confirm('Hapus anggota ini?')) return;
  anggota = anggota.filter(x => x.id !== id);
  saveData();
  renderAnggota();
  updateBeranda();
  showToast('Anggota dihapus');
}

// Jalankan saat halaman dimuat
updateBeranda();
renderAcara();
renderAnggota();
// ===============================
// LOGO PROFIL
// ===============================

const logoInput = document.getElementById('logoInput');
const profileLogo = document.getElementById('profileLogo');

function loadLogo() {
  const savedLogo = localStorage.getItem('paskibra_logo');

  if (savedLogo) {
    profileLogo.innerHTML = `<img src="${savedLogo}" alt="Logo Paskibra">`;
  }
}

logoInput?.addEventListener('change', function () {
  const file = this.files[0];

  if (!file) return;

  if (!file.type.startsWith('image/')) {
    showToast('File harus berupa gambar');
    return;
  }

  const reader = new FileReader();

  reader.onload = function (e) {
    const imageData = e.target.result;

    localStorage.setItem('paskibra_logo', imageData);

    profileLogo.innerHTML = `
      <img src="${imageData}" alt="Logo Paskibra">
    `;

    showToast('Logo berhasil ditambahkan');
  };

  reader.readAsDataURL(file);
});

loadLogo();

function loadSidebarLogo() {
  const savedLogo = localStorage.getItem('paskibra_logo');
  const sidebarLogo = document.getElementById('sidebarLogo');

  if (savedLogo && sidebarLogo) {
    sidebarLogo.innerHTML = `
      <img src="${savedLogo}" alt="Logo Paskibra">
    `;
  }
}

loadSidebarLogo();
// =========================
// LOGIN ADMIN
// =========================

const loginScreen = document.getElementById('loginScreen');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const togglePassword = document.getElementById('togglePassword');
const loginPassword = document.getElementById('loginPassword');

// AKUN ADMIN
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'lionadhiguna';

// Cek apakah sudah login
if (localStorage.getItem('admin_logged_in') === 'true') {
  loginScreen.style.display = 'none';
}

// Tombol lihat password
togglePassword?.addEventListener('click', () => {
  if (loginPassword.type === 'password') {
    loginPassword.type = 'text';
    togglePassword.textContent = '🙈';
  } else {
    loginPassword.type = 'password';
    togglePassword.textContent = '👁';
  }
});

// Proses login
loginForm?.addEventListener('submit', function(e) {
  e.preventDefault();

  const username = document.getElementById('loginUsername').value.trim();
  const password = loginPassword.value;

  if (
    username === ADMIN_USERNAME &&
    password === ADMIN_PASSWORD
  ) {
    localStorage.setItem('admin_logged_in', 'true');

    loginScreen.style.display = 'none';

    loginForm.reset();
    loginError.textContent = '';
  } else {
    loginError.textContent = 'Username atau password salah!';

    loginPassword.value = '';
  }
});


// =========================
// WELCOME / ORIENTASI
// =========================

const welcomeScreen = document.getElementById('welcomeScreen');
const startWelcome = document.getElementById('startWelcome');
const welcomeLogo = document.getElementById('welcomeLogo');

// Tampilkan logo yang sudah di-upload
function loadWelcomeLogo() {
  const savedLogo = localStorage.getItem('paskibra_logo');

  if (savedLogo && welcomeLogo) {
    welcomeLogo.innerHTML = `
      <img src="${savedLogo}" alt="Logo Paskibra">
    `;
  }
}

loadWelcomeLogo();


// Tombol mulai
startWelcome?.addEventListener('click', function () {

  welcomeScreen.style.opacity = '0';
  welcomeScreen.style.pointerEvents = 'none';

  setTimeout(() => {
    welcomeScreen.style.display = 'none';
  }, 400);

});

// =========================
// TOMBOL ADMIN
// =========================

const adminButton = document.getElementById('adminButton');

adminButton?.addEventListener('click', function () {
  const loginScreen = document.getElementById('loginScreen');

  if (!loginScreen) {
    console.log('loginScreen tidak ditemukan');
    return;
  }

  loginScreen.style.display = 'flex';
  loginScreen.style.visibility = 'visible';
  loginScreen.style.opacity = '1';
  loginScreen.style.pointerEvents = 'auto';
});