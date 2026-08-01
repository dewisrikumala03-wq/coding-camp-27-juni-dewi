/* =====================================================
   TO-DO LIFE DASHBOARD - SCRIPT.JS
   Vanilla JavaScript, modular, dengan Local Storage
   ===================================================== */
 
/* ---------- LOCAL STORAGE KEYS ---------- */
const STORAGE_KEYS = {
  TASKS: 'tld_tasks',
  LINKS: 'tld_links',
  THEME: 'tld_theme',
  USERNAME: 'tld_username',
  DURATION: 'tld_duration'
};
 
/* =====================================================
   1. JAM DIGITAL & GREETING
   ===================================================== */
 
const clockEl = document.getElementById('clock');
const dateEl = document.getElementById('date');
const greetingEl = document.getElementById('greeting');
const userNameInput = document.getElementById('userName');
 
const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', "Jumat", 'Sabtu'];
const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];
 
// Update jam setiap detik
function updateClock() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  clockEl.textContent = `${hours}:${minutes}:${seconds}`;
 
  const dayName = DAY_NAMES[now.getDay()];
  const monthName = MONTH_NAMES[now.getMonth()];
  dateEl.textContent = `${dayName}, ${now.getDate()} ${monthName} ${now.getFullYear()}`;
 
  updateGreeting(now.getHours());
}
 
// Tentukan greeting berdasarkan jam
function updateGreeting(hour) {
  let greetingText;
  if (hour >= 5 && hour < 12) {
    greetingText = 'Good Morning';
  } else if (hour >= 12 && hour < 17) {
    greetingText = 'Good Afternoon';
  } else if (hour >= 17 && hour < 21) {
    greetingText = 'Good Evening';
  } else {
    greetingText = 'Good Night';
  }
 
  const savedName = localStorage.getItem(STORAGE_KEYS.USERNAME);
  greetingEl.textContent = savedName ? `${greetingText}, ${savedName}` : greetingText;
}
 
// Muat nama pengguna dari Local Storage
function loadUserName() {
  const savedName = localStorage.getItem(STORAGE_KEYS.USERNAME);
  if (savedName) {
    userNameInput.value = savedName;
  }
}
 
// Simpan nama pengguna saat diketik
userNameInput.addEventListener('input', () => {
  const name = userNameInput.value.trim();
  if (name) {
    localStorage.setItem(STORAGE_KEYS.USERNAME, name);
  } else {
    localStorage.removeItem(STORAGE_KEYS.USERNAME);
  }
  updateGreeting(new Date().getHours());
});
 
 
/* =====================================================
   2. FOCUS TIMER (POMODORO)
   ===================================================== */
 
const timerDisplay = document.getElementById('timerDisplay');
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const resetBtn = document.getElementById('resetBtn');
const durationSelect = document.getElementById('durationSelect');
 
let timerInterval = null;
let totalSeconds = 25 * 60;
let isRunning = false;
 
// Format detik menjadi MM:SS
function formatTime(totalSecs) {
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
 
// Render tampilan timer
function renderTimer() {
  timerDisplay.textContent = formatTime(totalSeconds);
}
 
// Mulai timer
function startTimer() {
  if (isRunning) return;
  isRunning = true;
 
  timerInterval = setInterval(() => {
    if (totalSeconds > 0) {
      totalSeconds--;
      renderTimer();
    } else {
      stopTimer();
      alert('Waktu fokus selesai! 🎉');
    }
  }, 1000);
}
 
// Hentikan timer (pause)
function stopTimer() {
  isRunning = false;
  clearInterval(timerInterval);
}
 
// Reset timer ke durasi yang dipilih
function resetTimer() {
  stopTimer();
  const duration = parseInt(durationSelect.value, 10);
  totalSeconds = duration * 60;
  renderTimer();
}
 
// Ganti durasi Pomodoro dan simpan ke Local Storage
function handleDurationChange() {
  const duration = durationSelect.value;
  localStorage.setItem(STORAGE_KEYS.DURATION, duration);
  resetTimer();
}
 
// Muat durasi tersimpan dari Local Storage
function loadDuration() {
  const savedDuration = localStorage.getItem(STORAGE_KEYS.DURATION);
  if (savedDuration) {
    durationSelect.value = savedDuration;
  }
  totalSeconds = parseInt(durationSelect.value, 10) * 60;
  renderTimer();
}
 
startBtn.addEventListener('click', startTimer);
stopBtn.addEventListener('click', stopTimer);
resetBtn.addEventListener('click', resetTimer);
durationSelect.addEventListener('change', handleDurationChange);
 
 
/* =====================================================
   3. TO-DO LIST (TASKS)
   ===================================================== */
 
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
 
let tasks = [];
 
// Muat tugas dari Local Storage
function loadTasks() {
  const saved = localStorage.getItem(STORAGE_KEYS.TASKS);
  tasks = saved ? JSON.parse(saved) : [];
  renderTasks();
}
 
// Simpan tugas ke Local Storage
function saveTasks() {
  localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
}
 
// Render seluruh daftar tugas ke DOM
function renderTasks() {
  taskList.innerHTML = '';
 
  if (tasks.length === 0) {
    const emptyMsg = document.createElement('li');
    emptyMsg.className = 'empty-state';
    emptyMsg.textContent = 'Belum ada tugas. Tambahkan tugas pertama Anda!';
    taskList.appendChild(emptyMsg);
    return;
  }
 
  tasks.forEach((task) => {
    const li = document.createElement('li');
    li.className = 'task-item';
    li.dataset.id = task.id;
 
    // Checkbox
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => toggleTask(task.id));
 
    // Teks tugas (bisa diedit)
    const span = document.createElement('span');
    span.className = 'task-text' + (task.completed ? ' completed' : '');
    span.textContent = task.text;
    span.contentEditable = false;
 
    // Tombol aksi
    const actions = document.createElement('div');
    actions.className = 'task-actions';
 
    const editBtn = document.createElement('button');
    editBtn.className = 'task-edit-btn';
    editBtn.textContent = '✏️';
    editBtn.title = 'Edit tugas';
    editBtn.addEventListener('click', () => toggleEditMode(span, task.id, editBtn));
 
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'task-delete-btn';
    deleteBtn.textContent = '🗑️';
    deleteBtn.title = 'Hapus tugas';
    deleteBtn.addEventListener('click', () => deleteTask(task.id));
 
    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);
 
    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(actions);
    taskList.appendChild(li);
  });
}
 
// Tambah tugas baru
function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;
 
  tasks.push({
    id: Date.now().toString(),
    text: text,
    completed: false
  });
 
  taskInput.value = '';
  saveTasks();
  renderTasks();
}
 
// Tandai tugas selesai / belum selesai
function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveTasks();
    renderTasks();
  }
}
 
// Hapus tugas
function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  renderTasks();
}
 
// Aktifkan / simpan mode edit teks tugas
function toggleEditMode(span, id, editBtn) {
  const isEditing = span.contentEditable === 'true';
 
  if (!isEditing) {
    span.contentEditable = 'true';
    span.focus();
    placeCursorAtEnd(span);
    editBtn.textContent = '✅';
  } else {
    finishEditing(span, id, editBtn);
  }
}
 
// Simpan hasil edit
function finishEditing(span, id, editBtn) {
  span.contentEditable = 'false';
  editBtn.textContent = '✏️';
 
  const newText = span.textContent.trim();
  const task = tasks.find((t) => t.id === id);
 
  if (task && newText) {
    task.text = newText;
    saveTasks();
  } else {
    renderTasks(); // batalkan jika kosong
  }
}
 
// Bantu posisikan kursor di akhir teks saat mode edit
function placeCursorAtEnd(el) {
  const range = document.createRange();
  const sel = window.getSelection();
  range.selectNodeContents(el);
  range.collapse(false);
  sel.removeAllRanges();
  sel.addRange(range);
}
 
addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') addTask();
});
 
// Simpan otomatis saat Enter ditekan ketika sedang mengedit tugas
taskList.addEventListener('keypress', (e) => {
  if (e.key === 'Enter' && e.target.classList.contains('task-text')) {
    e.preventDefault();
    e.target.blur();
  }
});
 
 
/* =====================================================
   4. QUICK LINKS
   ===================================================== */
 
const linkNameInput = document.getElementById('linkName');
const linkUrlInput = document.getElementById('linkUrl');
const addLinkBtn = document.getElementById('addLinkBtn');
const linksContainer = document.getElementById('linksContainer');
 
let quickLinks = [];
 
// Muat quick links dari Local Storage
function loadLinks() {
  const saved = localStorage.getItem(STORAGE_KEYS.LINKS);
  quickLinks = saved ? JSON.parse(saved) : [];
  renderLinks();
}
 
// Simpan quick links ke Local Storage
function saveLinks() {
  localStorage.setItem(STORAGE_KEYS.LINKS, JSON.stringify(quickLinks));
}
 
// Pastikan URL memiliki protokol http/https
function normalizeUrl(url) {
  if (!/^https?:\/\//i.test(url)) {
    return `https://${url}`;
  }
  return url;
}
 
// Render seluruh quick links ke DOM
function renderLinks() {
  linksContainer.innerHTML = '';
 
  quickLinks.forEach((link) => {
    const chip = document.createElement('a');
    chip.className = 'link-chip';
    chip.href = link.url;
    chip.target = '_blank';
    chip.rel = 'noopener noreferrer';
 
    const label = document.createElement('span');
    label.textContent = link.name;
 
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'link-delete';
    deleteBtn.textContent = '✕';
    deleteBtn.title = 'Hapus link';
    deleteBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      deleteLink(link.id);
    });
 
    chip.appendChild(label);
    chip.appendChild(deleteBtn);
    linksContainer.appendChild(chip);
  });
}
 
// Tambah quick link baru
function addLink() {
  const name = linkNameInput.value.trim();
  const url = linkUrlInput.value.trim();
 
  if (!name || !url) return;
 
  quickLinks.push({
    id: Date.now().toString(),
    name: name,
    url: normalizeUrl(url)
  });
 
  linkNameInput.value = '';
  linkUrlInput.value = '';
 
  saveLinks();
  renderLinks();
}
 
// Hapus quick link
function deleteLink(id) {
  quickLinks = quickLinks.filter((l) => l.id !== id);
  saveLinks();
  renderLinks();
}
 
addLinkBtn.addEventListener('click', addLink);
[linkNameInput, linkUrlInput].forEach((input) => {
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addLink();
  });
});
 
 
/* =====================================================
   5. LIGHT / DARK MODE
   ===================================================== */
 
const themeToggleBtn = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
 
// Terapkan tema ke halaman
function applyTheme(theme) {
  if (theme === 'dark') {
    document.body.classList.add('dark-mode');
    themeIcon.textContent = '☀️';
  } else {
    document.body.classList.remove('dark-mode');
    themeIcon.textContent = '🌙';
  }
}
 
// Ganti tema saat tombol diklik
function toggleTheme() {
  const isDark = document.body.classList.contains('dark-mode');
  const newTheme = isDark ? 'light' : 'dark';
  applyTheme(newTheme);
  localStorage.setItem(STORAGE_KEYS.THEME, newTheme);
}
 
// Muat tema tersimpan dari Local Storage
function loadTheme() {
  const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
  applyTheme(savedTheme);
}
 
themeToggleBtn.addEventListener('click', toggleTheme);
 
 
/* =====================================================
   6. INISIALISASI APLIKASI
   ===================================================== */
 
function initApp() {
  loadTheme();
  loadUserName();
  loadDuration();
  loadTasks();
  loadLinks();
 
  updateClock();
  setInterval(updateClock, 1000);
}
 
document.addEventListener('DOMContentLoaded', initApp);
 