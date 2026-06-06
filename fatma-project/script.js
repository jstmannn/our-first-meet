/* =============================================
   FATMA · 06.06.2026 — script.js
   First Meet Edition
   ============================================= */

// ── FIREFLIES ────────────────────────────────
(function spawnFireflies() {
  const c = document.getElementById('fireflies');
  for (let i = 0; i < 28; i++) {
    const el = document.createElement('div');
    el.className = 'ff';
    const x = Math.random() * 100;
    const y = Math.random() * 100;
    const dx = (Math.random() - 0.5) * 120;
    const dy = (Math.random() - 0.5) * 120;
    const dur = 5 + Math.random() * 8;
    const del = Math.random() * 10;
    const size = 2 + Math.random() * 2.5;
    el.style.cssText = `
      left:${x}%; top:${y}%;
      width:${size}px; height:${size}px;
      --dx:${dx}px; --dy:${dy}px;
      animation-duration:${dur}s;
      animation-delay:-${del}s;
    `;
    c.appendChild(el);
  }
})();

// ── INTERSECTION OBSERVER (section fade-in) ──
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.style.opacity = '1';
      e.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.08 });

document.querySelectorAll('section:not(.hero)').forEach(s => {
  s.style.opacity = '0';
  s.style.transform = 'translateY(32px)';
  s.style.transition = 'opacity 0.9s ease, transform 0.9s ease';
  io.observe(s);
});

// ── PHOTO GALLERY ────────────────────────────
const photoInput   = document.getElementById('photoInput');
const uploadArea   = document.getElementById('uploadArea');
const uploadTrigger = document.getElementById('uploadTrigger');
const photoGrid    = document.getElementById('photoGrid');
const lightbox     = document.getElementById('lightbox');
const lbImg        = document.getElementById('lbImg');
const lbClose      = document.getElementById('lbClose');
const lbPrev       = document.getElementById('lbPrev');
const lbNext       = document.getElementById('lbNext');
const lbCaption    = document.getElementById('lbCaption');

let photos = []; // { url, name }
let lbIndex = 0;

// Click upload
uploadTrigger.addEventListener('click', () => photoInput.click());
uploadArea.addEventListener('click', (e) => {
  if (e.target === uploadArea) photoInput.click();
});

// File input
photoInput.addEventListener('change', () => {
  Array.from(photoInput.files).forEach(file => addPhoto(file));
  photoInput.value = '';
});

// Drag & drop
uploadArea.addEventListener('dragover', e => {
  e.preventDefault();
  uploadArea.classList.add('drag-over');
});
uploadArea.addEventListener('dragleave', () => uploadArea.classList.remove('drag-over'));
uploadArea.addEventListener('drop', e => {
  e.preventDefault();
  uploadArea.classList.remove('drag-over');
  Array.from(e.dataTransfer.files)
    .filter(f => f.type.startsWith('image/'))
    .forEach(f => addPhoto(f));
});

function addPhoto(file) {
  const url = URL.createObjectURL(file);
  const idx = photos.length;
  photos.push({ url, name: file.name });

  const item = document.createElement('div');
  item.className = 'photo-item';
  item.dataset.index = idx;
  item.style.animationDelay = (idx * 0.06) + 's';

  item.innerHTML = `
    <img src="${url}" alt="${file.name}" loading="lazy" />
    <div class="photo-item-overlay"></div>
    <button class="photo-del" title="Hapus">✕</button>
  `;

  item.querySelector('img').addEventListener('click', () => openLightbox(parseInt(item.dataset.index)));
  item.querySelector('.photo-del').addEventListener('click', e => {
    e.stopPropagation();
    removePhoto(item, parseInt(item.dataset.index));
  });

  photoGrid.appendChild(item);

  // Auto-set as cover if first photo
  if (photos.length === 1) setCoverFromUrl(url);
}

function removePhoto(item, idx) {
  photos.splice(idx, 1);
  item.remove();
  // Re-index
  photoGrid.querySelectorAll('.photo-item').forEach((el, i) => {
    el.dataset.index = i;
  });
  // If cover was from this photo and there are still photos, use first
  if (photos.length > 0) setCoverFromUrl(photos[0].url);
  else resetCover();
}

// ── LIGHTBOX ─────────────────────────────────
function openLightbox(idx) {
  lbIndex = idx;
  updateLightbox();
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

function updateLightbox() {
  if (!photos[lbIndex]) return;
  lbImg.src = photos[lbIndex].url;
  lbCaption.textContent = `${lbIndex + 1} / ${photos.length}`;
}

lbClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });

lbPrev.addEventListener('click', () => {
  lbIndex = (lbIndex - 1 + photos.length) % photos.length;
  updateLightbox();
});

lbNext.addEventListener('click', () => {
  lbIndex = (lbIndex + 1) % photos.length;
  updateLightbox();
});

document.addEventListener('keydown', e => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') lbPrev.click();
  if (e.key === 'ArrowRight') lbNext.click();
});

// ── COVER IMAGE ──────────────────────────────
const coverUploadBtn = document.getElementById('coverUploadBtn');
const coverInput     = document.getElementById('coverInput');
const coverImg       = document.getElementById('coverImg');
const discDefault    = document.getElementById('discDefault');
const coverDisc      = document.getElementById('coverDisc');

coverUploadBtn.addEventListener('click', () => coverInput.click());

coverInput.addEventListener('change', () => {
  if (coverInput.files[0]) {
    const url = URL.createObjectURL(coverInput.files[0]);
    setCoverFromUrl(url);
    // Also add to gallery
    addPhoto(coverInput.files[0]);
    coverInput.value = '';
  }
});

function setCoverFromUrl(url) {
  coverImg.src = url;
  coverImg.style.display = 'block';
  discDefault.style.display = 'none';
}

function resetCover() {
  coverImg.src = '';
  coverImg.style.display = 'none';
  discDefault.style.display = 'flex';
}

// ── MUSIC PLAYER ─────────────────────────────
const audio       = document.getElementById('audio');
const btnPlay     = document.getElementById('btnPlay');
const btnPrev     = document.getElementById('btnPrev');
const btnNext     = document.getElementById('btnNext');
const iconPlay    = document.getElementById('iconPlay');
const iconPause   = document.getElementById('iconPause');
const progressFill  = document.getElementById('progressFill');
const progressThumb = document.getElementById('progressThumb');
const progressBar   = document.getElementById('progressBar');
const timeCur     = document.getElementById('timeCur');
const timeTotal   = document.getElementById('timeTotal');
const volSlider   = document.getElementById('volume');
const pTitle      = document.getElementById('pTitle');
const tracks      = document.querySelectorAll('.track');

const TRACK_NAMES = [
  'Masa ini, Nanti, dan Masa Indah Lainnya',
  'Masa ini, Nanti, dan Masa Indah Lainnya',
  'Masa ini, Nanti, dan Masa Indah Lainnya',
];

let currentIndex = 0;
let isPlaying = false;

function loadTrack(idx) {
  currentIndex = idx;
  audio.src = tracks[idx].dataset.src;
  audio.load();
  pTitle.textContent = TRACK_NAMES[idx];
  tracks.forEach((t, i) => t.classList.toggle('active', i === idx));
}

function setPlayState(playing) {
  isPlaying = playing;
  iconPlay.style.display  = playing ? 'none' : '';
  iconPause.style.display = playing ? '' : 'none';
  if (playing) coverDisc.classList.add('spinning');
  else coverDisc.classList.remove('spinning');
}

btnPlay.addEventListener('click', () => {
  if (audio.paused) {
    audio.play().then(() => setPlayState(true)).catch(() => {});
  } else {
    audio.pause();
    setPlayState(false);
  }
});

btnPrev.addEventListener('click', () => {
  loadTrack((currentIndex - 1 + tracks.length) % tracks.length);
  if (isPlaying) audio.play().catch(() => {});
});

btnNext.addEventListener('click', () => {
  loadTrack((currentIndex + 1) % tracks.length);
  if (isPlaying) audio.play().catch(() => {});
});

tracks.forEach((t, i) => {
  t.addEventListener('click', () => {
    loadTrack(i);
    audio.play().then(() => setPlayState(true)).catch(() => {});
  });
});

audio.addEventListener('timeupdate', () => {
  if (!audio.duration) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  progressFill.style.width = pct + '%';
  progressThumb.style.left = pct + '%';
  timeCur.textContent = fmt(audio.currentTime);
});

audio.addEventListener('loadedmetadata', () => {
  timeTotal.textContent = fmt(audio.duration);
});

audio.addEventListener('ended', () => {
  loadTrack((currentIndex + 1) % tracks.length);
  audio.play().catch(() => {});
});

progressBar.addEventListener('click', e => {
  const rect = progressBar.getBoundingClientRect();
  audio.currentTime = ((e.clientX - rect.left) / rect.width) * audio.duration;
});

volSlider.addEventListener('input', () => { audio.volume = +volSlider.value; });
audio.volume = 0.8;

function fmt(s) {
  if (isNaN(s)) return '0:00';
  return `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
}

loadTrack(0);
