'use strict';

// ============================================================
//  CONFIGURAÇÃO
// ============================================================
const ADMIN_PASS = 'perturbados@2026';   // Altere esta senha aqui

const STATIC_PHOTOS = [
  'images/WhatsApp Image 2026-06-11 at 19.51.02 (1).jpeg',
  'images/WhatsApp Image 2026-06-11 at 19.51.03.jpeg',
  'images/WhatsApp Image 2026-06-11 at 19.51.03 (1).jpeg',
  'images/WhatsApp Image 2026-06-11 at 19.51.04.jpeg',
  'images/WhatsApp Image 2026-06-11 at 19.51.05.jpeg',
  'images/WhatsApp Image 2026-06-11 at 19.51.05 (1).jpeg',
  'images/WhatsApp Image 2026-06-11 at 19.51.05 (2).jpeg',
  'images/WhatsApp Image 2026-06-11 at 19.51.06.jpeg',
  'images/WhatsApp Image 2026-06-11 at 19.51.06 (1).jpeg',
  'images/WhatsApp Image 2026-06-11 at 19.51.09.jpeg',
  'images/WhatsApp Image 2026-06-11 at 19.51.10.jpeg',
  'images/WhatsApp Image 2026-06-11 at 19.51.10 (1).jpeg',
  'images/WhatsApp Image 2026-06-11 at 19.51.10 (2).jpeg',
  'images/WhatsApp Image 2026-06-11 at 19.51.11.jpeg',
  'images/WhatsApp Image 2026-06-11 at 19.51.11 (1).jpeg',
  'images/WhatsApp Image 2026-06-11 at 19.51.11 (2).jpeg',
  'images/WhatsApp Image 2026-06-11 at 19.51.11 (3).jpeg',
];

const MONTHS = [
  'Janeiro','Fevereiro','Março','Abril','Maio','Junho',
  'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'
];

// ============================================================
//  ESTADO
// ============================================================
let isAdmin = false;
let calYear  = new Date().getFullYear();
let calMonth = new Date().getMonth();
let selectedDay = null;
let currentEventId = null;
let lbImages = [];
let lbIndex  = 0;

// ============================================================
//  INIT
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  spawnParticles();
  loadPhotos();
  renderCalendar();
  renderEventsList();
  initUploadZone();
  initNavScroll();
  initKeyboard();
});

// ============================================================
//  PARTÍCULAS DO HERO
// ============================================================
function spawnParticles() {
  const container = document.getElementById('hero-particles');
  for (let i = 0; i < 28; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.cssText = `
      left:${Math.random() * 100}%;
      top:${40 + Math.random() * 55}%;
      --dur:${6 + Math.random() * 8}s;
      --delay:${Math.random() * 6}s;
      --dx:${(Math.random() - 0.5) * 60}px;
      width:${1 + Math.random() * 3}px;
      height:${1 + Math.random() * 3}px;
    `;
    container.appendChild(p);
  }
}

// ============================================================
//  NAVBAR
// ============================================================
function initNavScroll() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
  }, { passive: true });
}

function toggleMenu() {
  document.getElementById('nav-links').classList.toggle('open');
}

function closeMenu() {
  document.getElementById('nav-links').classList.remove('open');
}

// ============================================================
//  FOTOS — CARREGAMENTO
// ============================================================
function loadPhotos() {
  const grid = document.getElementById('photo-grid');
  const empty = document.getElementById('photo-empty');
  grid.innerHTML = '';

  const userPhotos = getStoredPhotos();
  const all = [
    ...STATIC_PHOTOS.map(src => ({ src, type: 'static' })),
    ...userPhotos.map(p => ({ src: p.src, type: 'user', id: p.id })),
  ];

  lbImages = all.map(p => p.src);

  if (all.length === 0) {
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');

  all.forEach((photo, idx) => {
    const item = document.createElement('div');
    item.className = 'photo-item';

    const img = document.createElement('img');
    img.src    = photo.src;
    img.alt    = `Foto ${idx + 1}`;
    img.loading = 'lazy';
    img.addEventListener('click', () => openLightbox(idx));
    img.addEventListener('error', () => { item.style.display = 'none'; });

    const overlay = document.createElement('div');
    overlay.className = 'photo-overlay';
    const label = document.createElement('span');
    label.className = 'photo-label';
    label.textContent = '🏍️ Os Perturbados';
    overlay.appendChild(label);

    item.appendChild(img);
    item.appendChild(overlay);

    if (photo.type === 'user') {
      const delBtn = document.createElement('button');
      delBtn.className = 'photo-del-btn';
      delBtn.title = 'Remover foto';
      delBtn.setAttribute('aria-label', 'Remover foto');
      delBtn.textContent = '✕';
      delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deletePhoto(photo.id);
      });
      item.appendChild(delBtn);
    }

    grid.appendChild(item);
  });
}

// ============================================================
//  FOTOS — UPLOAD
// ============================================================
function initUploadZone() {
  const zone  = document.getElementById('upload-zone');
  const input = document.getElementById('photo-input');

  input.addEventListener('change', (e) => handleUpload(e.target.files));

  zone.addEventListener('dragover', (e) => {
    e.preventDefault();
    zone.classList.add('drag-over');
  });

  zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));

  zone.addEventListener('drop', (e) => {
    e.preventDefault();
    zone.classList.remove('drag-over');
    handleUpload(e.dataTransfer.files);
  });
}

function handleUpload(files) {
  if (!files || files.length === 0) return;
  const arr = Array.from(files);
  let done = 0;

  arr.forEach(file => {
    if (!file.type.startsWith('image/')) { done++; return; }
    const reader = new FileReader();
    reader.onload = (e) => {
      const photo = {
        id:   `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        src:  e.target.result,
        date: new Date().toISOString(),
      };
      try {
        const photos = getStoredPhotos();
        photos.push(photo);
        localStorage.setItem('op_photos', JSON.stringify(photos));
      } catch {
        showToast('Armazenamento cheio! Remova algumas fotos para adicionar novas.', 'error');
      }
      done++;
      if (done === arr.length) {
        loadPhotos();
        document.getElementById('album').scrollIntoView({ behavior: 'smooth', block: 'start' });
        showToast('Foto publicada com sucesso! 🏍️');
      }
    };
    reader.readAsDataURL(file);
  });

  document.getElementById('photo-input').value = '';
}

function getStoredPhotos() {
  try { return JSON.parse(localStorage.getItem('op_photos') || '[]'); }
  catch { return []; }
}

function deletePhoto(id) {
  if (!isAdmin) return;
  if (!confirm('Remover esta foto permanentemente?')) return;
  const photos = getStoredPhotos().filter(p => p.id !== id);
  localStorage.setItem('op_photos', JSON.stringify(photos));
  loadPhotos();
}

// ============================================================
//  LIGHTBOX
// ============================================================
function openLightbox(idx) {
  lbIndex = idx;
  updateLightboxImage();
  document.getElementById('lightbox').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  document.getElementById('lightbox').classList.add('hidden');
  document.body.style.overflow = '';
}

function lightboxNav(dir) {
  lbIndex = (lbIndex + dir + lbImages.length) % lbImages.length;
  updateLightboxImage();
}

function updateLightboxImage() {
  document.getElementById('lb-img').src = lbImages[lbIndex];
  document.getElementById('lb-counter').textContent = `${lbIndex + 1} / ${lbImages.length}`;
}

// ============================================================
//  CALENDÁRIO
// ============================================================
function changeMonth(dir) {
  calMonth += dir;
  if (calMonth > 11) { calMonth = 0; calYear++; }
  if (calMonth < 0)  { calMonth = 11; calYear--; }
  renderCalendar();
}

function renderCalendar() {
  document.getElementById('cal-title').textContent = `${MONTHS[calMonth]} ${calYear}`;

  const container = document.getElementById('cal-days');
  container.innerHTML = '';

  const today     = new Date();
  const firstDay  = new Date(calYear, calMonth, 1).getDay();
  const totalDays = new Date(calYear, calMonth + 1, 0).getDate();
  const events    = getEvents();
  const eventDates = new Set(events.map(e => e.date));

  // Empty cells before first day
  for (let i = 0; i < firstDay; i++) {
    const el = document.createElement('div');
    el.className = 'cal-day empty';
    container.appendChild(el);
  }

  for (let d = 1; d <= totalDays; d++) {
    const dateKey = toDateKey(calYear, calMonth + 1, d);
    const el = document.createElement('div');
    el.className = 'cal-day';
    el.textContent = d;

    const isToday = today.getDate() === d && today.getMonth() === calMonth && today.getFullYear() === calYear;
    if (isToday)            el.classList.add('today');
    if (eventDates.has(dateKey)) el.classList.add('has-event');
    if (selectedDay === dateKey) el.classList.add('selected');

    el.title = isAdmin ? 'Clique para adicionar evento' : (eventDates.has(dateKey) ? 'Ver evento' : '');

    el.addEventListener('click', () => onDayClick(dateKey, el));
    container.appendChild(el);
  }
}

function onDayClick(dateKey, cell) {
  // Deselect previous
  document.querySelectorAll('.cal-day.selected').forEach(d => d.classList.remove('selected'));
  cell.classList.add('selected');
  selectedDay = dateKey;

  const events = getEvents().filter(e => e.date === dateKey);
  if (events.length > 0) {
    openEventDetails(events[0]);
  } else if (isAdmin) {
    document.getElementById('ev-date').value = dateKey;
    openModal('modal-event');
  }
}

function toDateKey(y, m, d) {
  return `${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
}

// ============================================================
//  EVENTOS
// ============================================================
function getEvents() {
  try { return JSON.parse(localStorage.getItem('op_events') || '[]'); }
  catch { return []; }
}

function saveEvent() {
  const title    = document.getElementById('ev-title').value.trim();
  const date     = document.getElementById('ev-date').value;
  const time     = document.getElementById('ev-time').value;
  const location = document.getElementById('ev-location').value.trim();
  const maps     = document.getElementById('ev-maps').value.trim();
  const desc     = document.getElementById('ev-desc').value.trim();

  if (!title || !date || !time || !location) {
    showToast('Preencha: Título, Data, Horário e Ponto de Encontro', 'error');
    return;
  }

  const ev = { id: Date.now(), title, date, time, location, maps, desc };
  const events = getEvents();
  events.push(ev);
  events.sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
  localStorage.setItem('op_events', JSON.stringify(events));

  // Limpa o formulário
  ['ev-title','ev-date','ev-time','ev-location','ev-maps','ev-desc'].forEach(id => {
    document.getElementById(id).value = '';
  });

  closeModal('modal-event');
  renderCalendar();
  renderEventsList();
  showToast('Evento criado com sucesso! 📅');
}

function renderEventsList() {
  const container = document.getElementById('events-container');
  const today     = new Date().toISOString().split('T')[0];
  const upcoming  = getEvents().filter(e => e.date >= today).slice(0, 12);

  if (upcoming.length === 0) {
    container.innerHTML = `
      <div class="events-empty">
        <p>Nenhum evento agendado</p>
        <small>O ADM pode adicionar eventos clicando em ADM no menu</small>
      </div>`;
    return;
  }

  container.innerHTML = '';
  upcoming.forEach(ev => {
    const card = document.createElement('div');
    card.className = 'event-card';

    const dateObj  = new Date(ev.date + 'T00:00:00');
    const dateStr  = dateObj.toLocaleDateString('pt-BR', {
      weekday:'long', day:'2-digit', month:'long', year:'numeric'
    });

    const dateLine = document.createElement('div');
    dateLine.className = 'event-card-date';
    dateLine.textContent = dateStr.toUpperCase();

    const titleEl = document.createElement('div');
    titleEl.className = 'event-card-title';
    titleEl.textContent = ev.title;

    const meta = document.createElement('div');
    meta.className = 'event-card-meta';

    const timeLine = document.createElement('span');
    timeLine.textContent = `🕐 ${ev.time}`;

    const locLine = document.createElement('span');
    locLine.textContent = `📍 ${ev.location}`;

    meta.appendChild(timeLine);
    meta.appendChild(locLine);

    card.appendChild(dateLine);
    card.appendChild(titleEl);
    card.appendChild(meta);

    card.addEventListener('click', () => openEventDetails(ev));
    container.appendChild(card);
  });
}

function openEventDetails(ev) {
  currentEventId = ev.id;

  const dateObj = new Date(ev.date + 'T00:00:00');
  const dateStr = dateObj.toLocaleDateString('pt-BR', {
    weekday:'long', day:'2-digit', month:'long', year:'numeric'
  });

  const body = document.getElementById('event-detail-body');
  body.innerHTML = '';

  const title = document.createElement('h3');
  title.className = 'ev-detail-title';
  title.textContent = ev.title;
  body.appendChild(title);

  const rows = [
    { icon:'📅', label:'Data',            value: capitalizeFirst(dateStr) },
    { icon:'🕐', label:'Horário',         value: ev.time },
    { icon:'📍', label:'Ponto de Encontro', value: ev.location, maps: ev.maps },
  ];

  rows.forEach(row => {
    const div = document.createElement('div');
    div.className = 'ev-detail-row';

    const icon = document.createElement('span');
    icon.className = 'ev-icon';
    icon.textContent = row.icon;

    const info = document.createElement('div');

    const lbl = document.createElement('div');
    lbl.className = 'ev-info-label';
    lbl.textContent = row.label;

    const val = document.createElement('div');
    val.className = 'ev-info-value';
    val.textContent = row.value;

    info.appendChild(lbl);
    info.appendChild(val);

    if (row.maps) {
      const link = document.createElement('a');
      link.className = 'ev-maps-link';
      link.href   = row.maps;
      link.target = '_blank';
      link.rel    = 'noopener noreferrer';
      link.textContent = '🗺️ Ver no Google Maps';
      info.appendChild(link);
    }

    div.appendChild(icon);
    div.appendChild(info);
    body.appendChild(div);
  });

  if (ev.desc) {
    const desc = document.createElement('div');
    desc.className = 'ev-desc';
    desc.textContent = ev.desc;
    body.appendChild(desc);
  }

  const delWrap = document.getElementById('admin-delete-wrap');
  delWrap.classList.toggle('hidden', !isAdmin);

  openModal('modal-event-details');
}

function deleteCurrentEvent() {
  if (!confirm('Remover este evento?')) return;
  const events = getEvents().filter(e => e.id !== currentEventId);
  localStorage.setItem('op_events', JSON.stringify(events));
  closeModal('modal-event-details');
  renderCalendar();
  renderEventsList();
  showToast('Evento removido.');
}

// ============================================================
//  ADMIN
// ============================================================
function openAdminLogin(e) {
  if (e) e.preventDefault();
  if (isAdmin) { logoutAdmin(); return; }
  openModal('modal-login');
  setTimeout(() => document.getElementById('admin-pwd').focus(), 80);
}

function loginAdmin() {
  const pwd = document.getElementById('admin-pwd').value;
  const err = document.getElementById('login-err');
  err.classList.add('hidden');

  if (pwd === ADMIN_PASS) {
    isAdmin = true;
    document.getElementById('admin-pwd').value = '';
    closeModal('modal-login');

    document.body.classList.add('admin-mode');
    document.getElementById('fab-add-event').classList.remove('hidden');

    const adminBtn = document.getElementById('admin-nav-btn');
    adminBtn.textContent = 'ADM ✓';
    adminBtn.classList.add('active');

    loadPhotos();
    renderEventsList();
    showToast('Bem-vindo, ADM! 🔑');
  } else {
    err.classList.remove('hidden');
    document.getElementById('admin-pwd').value = '';
    setTimeout(() => err.classList.add('hidden'), 4000);
  }
}

function logoutAdmin() {
  isAdmin = false;
  document.body.classList.remove('admin-mode');
  document.getElementById('fab-add-event').classList.add('hidden');

  const adminBtn = document.getElementById('admin-nav-btn');
  adminBtn.textContent = 'ADM';
  adminBtn.classList.remove('active');

  loadPhotos();
  showToast('Sessão ADM encerrada.');
}

function openAddEventModal() {
  document.getElementById('ev-date').value = selectedDay || '';
  openModal('modal-event');
}

// ============================================================
//  MODAIS
// ============================================================
function openModal(id) {
  document.getElementById(id).classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
  // Só restaura scroll se nenhum modal/lightbox estiver aberto
  const hasOpen = document.querySelector('.modal:not(.hidden), .lightbox:not(.hidden)');
  if (!hasOpen) document.body.style.overflow = '';
}

// Fechar modal ao clicar no backdrop
document.querySelectorAll('.modal').forEach(modal => {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal(modal.id);
  });
});

// Enter no campo de senha
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('admin-pwd').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') loginAdmin();
  });
});

// ============================================================
//  TECLADO GLOBAL
// ============================================================
function initKeyboard() {
  document.addEventListener('keydown', (e) => {
    const lb = document.getElementById('lightbox');
    if (!lb.classList.contains('hidden')) {
      if (e.key === 'ArrowLeft')  lightboxNav(-1);
      if (e.key === 'ArrowRight') lightboxNav(1);
      if (e.key === 'Escape')     closeLightbox();
      return;
    }
    if (e.key === 'Escape') {
      ['modal-login','modal-event','modal-event-details'].forEach(id => {
        if (!document.getElementById(id).classList.contains('hidden'))
          closeModal(id);
      });
    }
  });
}

// ============================================================
//  TOAST
// ============================================================
function showToast(msg, type = 'success') {
  const existing = document.getElementById('toast-notification');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'toast-notification';
  toast.textContent = msg;
  toast.style.cssText = `
    position:fixed; bottom:28px; left:50%; transform:translateX(-50%);
    background:${type === 'error' ? '#CC0000' : '#1a1a1a'};
    color:#fff; padding:12px 24px; border-radius:50px;
    border:1px solid ${type === 'error' ? '#ff4444' : '#C9A227'};
    font-family:'Oswald',sans-serif; font-size:0.9rem; letter-spacing:1px;
    box-shadow:0 6px 30px rgba(0,0,0,0.6); z-index:99999;
    animation:toast-in 0.3s ease;
  `;

  const style = document.createElement('style');
  style.textContent = `@keyframes toast-in{from{opacity:0;transform:translateX(-50%) translateY(20px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}`;
  document.head.appendChild(style);
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.4s';
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

// ============================================================
//  UTILITÁRIOS
// ============================================================
function capitalizeFirst(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
