/* ============================================================
   reader.js — logika reader bersama
   - Daftar bab terpusat (CHAPTERS): set available:true saat bab dibuat
   - Render drawer daftar isi & daftar isi di sampul
   - Tema terang/sepia/gelap, ukuran font, progress baca
   ============================================================ */

const CHAPTERS = [
  { id: 'pendahuluan', file: 'pendahuluan.html', label: 'Pendahuluan',
    title: 'Mengapa Gen Z Harus Mulai Sekarang', available: true },
  { id: 'bab-1', file: 'bab-1.html', label: 'Bab 1',
    title: 'Mengenal Dunia Saham dari Nol', available: true },
  { id: 'bab-2', file: 'bab-2.html', label: 'Bab 2',
    title: 'Dua Pasar: BEI & Pasar Saham AS', available: true },
  { id: 'bab-3', file: 'bab-3.html', label: 'Bab 3',
    title: 'Mempersiapkan Modal dan Mental', available: true },
  { id: 'bab-4', file: 'bab-4.html', label: 'Bab 4',
    title: 'Mulai Bertransaksi di Ajaib & GoTrade', available: true },
  { id: 'bab-5', file: 'bab-5.html', label: 'Bab 5',
    title: 'Membaca Laporan Keuangan Tanpa Pusing', available: true },
  { id: 'bab-6', file: 'bab-6.html', label: 'Bab 6',
    title: 'Analisis Fundamental Sebelum Membeli', available: true },
  { id: 'bab-7', file: 'bab-7.html', label: 'Bab 7',
    title: 'Studi Kasus: Membedah Saham Nyata', available: true },
  { id: 'bab-8', file: 'bab-8.html', label: 'Bab 8',
    title: 'Menentukan Waktu (Analisis Teknikal)', available: true },
  { id: 'bab-9', file: 'bab-9.html', label: 'Bab 9',
    title: 'Strategi Membangun Portofolio', available: true },
  { id: 'bab-10', file: 'bab-10.html', label: 'Bab 10',
    title: 'Kapan Harus Menjual Saham?', available: true },
  { id: 'bab-11', file: 'bab-11.html', label: 'Bab 11',
    title: 'Jurnal Investasi: Senjata Rahasia', available: true },
  { id: 'bab-12', file: 'bab-12.html', label: 'Bab 12',
    title: 'Manajemen Risiko & Psikologi', available: true },
  { id: 'bab-13', file: 'bab-13.html', label: 'Bab 13',
    title: 'Kesalahan Umum Pemula', available: true },
  { id: 'bab-14', file: 'bab-14.html', label: 'Bab 14',
    title: 'Bertumbuh Jangka Panjang', available: true },
  { id: 'penutup', file: 'penutup.html', label: 'Penutup',
    title: 'Glosarium, Lampiran & Profil', available: true },
];

const THEMES = ['light', 'sepia', 'dark'];

function store(key, val) { try { localStorage.setItem(key, val); } catch (e) {} }
function read(key, fallback) { try { return localStorage.getItem(key) ?? fallback; } catch (e) { return fallback; } }

/* ---------- Tema ---------- */
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  store('psp-theme', t);
  const lbl = document.querySelector('[data-theme-label]');
  if (lbl) lbl.textContent = t === 'light' ? 'Terang' : t === 'sepia' ? 'Sepia' : 'Gelap';
}
function cycleTheme() {
  const cur = document.documentElement.getAttribute('data-theme') || 'light';
  applyTheme(THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length]);
}

/* ---------- Ukuran font ---------- */
function applyScale(s) {
  s = Math.min(1.5, Math.max(0.85, s));
  document.documentElement.style.setProperty('--fs-scale', s);
  store('psp-scale', s);
  return s;
}

/* ---------- Render daftar isi ---------- */
function chapterHref(c) { return c.available ? c.file : null; }

function renderDrawer(currentId) {
  const ul = document.getElementById('toc-list');
  if (!ul) return;
  ul.innerHTML = CHAPTERS.map(c => {
    const isCur = c.id === currentId;
    if (c.available) {
      return `<li class="toc-item${isCur ? ' current' : ''}">
        <a href="${c.file}"><span class="num">${c.label.replace('Bab ', '').replace('Pendahuluan', '—').replace('Penutup', '∎')}</span>
        <span>${c.title}</span></a></li>`;
    }
    return `<li class="toc-item"><span class="muted">
      <span class="num">${c.label.replace('Bab ', '').replace('Pendahuluan', '—').replace('Penutup', '∎')}</span>
      <span>${c.title}</span><span class="lock">segera</span></span></li>`;
  }).join('');
}

function renderContents() {
  const ul = document.getElementById('contents-list');
  if (!ul) return;
  ul.innerHTML = CHAPTERS.map((c, i) => {
    const numTxt = String(i).padStart(2, '0');
    if (c.available) {
      return `<li><a href="${c.file}">
        <span class="num">${numTxt}</span>
        <span class="ttl">${c.label}<small>${c.title}</small></span></a></li>`;
    }
    return `<li><span class="muted">
      <span class="num">${numTxt}</span>
      <span class="ttl">${c.label}<small>${c.title}</small></span>
      <span class="badge-soon">Segera</span></span></li>`;
  }).join('');
}

/* ---------- Navigasi prev/next ---------- */
function renderChapterNav(currentId) {
  const wrap = document.getElementById('chapter-nav');
  if (!wrap) return;
  const idx = CHAPTERS.findIndex(c => c.id === currentId);
  const prev = CHAPTERS.slice(0, idx).reverse().find(c => c.available);
  const next = CHAPTERS.slice(idx + 1).find(c => c.available);
  const prevHtml = prev
    ? `<a class="nav-card prev" href="${prev.file}"><span class="nc-dir">← Sebelumnya</span><span class="nc-title">${prev.title}</span></a>`
    : `<span class="nav-card prev disabled"><span class="nc-dir">← Sebelumnya</span><span class="nc-title">Sampul / Daftar Isi</span></span>`;
  const prevReal = prev ? prevHtml
    : `<a class="nav-card prev" href="index.html"><span class="nc-dir">← Kembali</span><span class="nc-title">Sampul / Daftar Isi</span></a>`;
  const nextHtml = next
    ? `<a class="nav-card next" href="${next.file}"><span class="nc-dir">Selanjutnya →</span><span class="nc-title">${next.title}</span></a>`
    : (idx === CHAPTERS.length - 1)
      ? `<a class="nav-card next" href="index.html"><span class="nc-dir">Selesai →</span><span class="nc-title">Kembali ke Daftar Isi</span></a>`
      : `<span class="nav-card next disabled"><span class="nc-dir">Selanjutnya →</span><span class="nc-title">Segera hadir</span></span>`;
  wrap.innerHTML = prevReal + nextHtml;
}

/* ---------- Progress baca ---------- */
function initProgress() {
  const bar = document.querySelector('.reader-progress');
  if (!bar) return;
  const onScroll = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ---------- Drawer buka/tutup ---------- */
function initDrawer() {
  const drawer = document.getElementById('toc-drawer');
  const overlay = document.getElementById('toc-overlay');
  const openBtn = document.getElementById('toc-open');
  const closeBtn = document.getElementById('toc-close');
  if (!drawer || !overlay) return;
  const open = () => { drawer.classList.add('open'); overlay.classList.add('open'); document.body.style.overflow = 'hidden'; };
  const close = () => { drawer.classList.remove('open'); overlay.classList.remove('open'); document.body.style.overflow = ''; };
  openBtn && openBtn.addEventListener('click', open);
  closeBtn && closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}

/* ---------- Tombol beranda di topbar ---------- */
function injectHomeButton(currentId) {
  if (currentId === 'index') return;
  const bar = document.querySelector('.reader-topbar');
  if (!bar || bar.querySelector('[data-home]')) return;
  const a = document.createElement('a');
  a.href = 'index.html';
  a.className = 'icon-btn';
  a.setAttribute('data-home', '');
  a.setAttribute('aria-label', 'Ke halaman utama');
  a.title = 'Halaman utama';
  a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/></svg>';
  bar.insertBefore(a, bar.firstChild);
}

/* ---------- Inisialisasi ---------- */
function initReader() {
  applyTheme(read('psp-theme', 'light'));
  applyScale(parseFloat(read('psp-scale', '1')));

  const body = document.body;
  const currentId = body.getAttribute('data-chapter') || '';

  injectHomeButton(currentId);
  renderDrawer(currentId);
  renderContents();
  renderChapterNav(currentId);
  initDrawer();
  initProgress();

  document.querySelectorAll('[data-action="theme"]').forEach(b => b.addEventListener('click', cycleTheme));
  document.querySelectorAll('[data-action="font-up"]').forEach(b =>
    b.addEventListener('click', () => applyScale(parseFloat(read('psp-scale', '1')) + 0.08)));
  document.querySelectorAll('[data-action="font-down"]').forEach(b =>
    b.addEventListener('click', () => applyScale(parseFloat(read('psp-scale', '1')) - 0.08)));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initReader);
} else { initReader(); }
