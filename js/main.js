// ============ STICKY NAV ============
const nav = document.getElementById('nav');
if (nav) {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) nav.classList.add('is-scrolled');
    else nav.classList.remove('is-scrolled');
  }, { passive: true });
}

// ============ ПАРАЛЛАКС НА HERO ============
const heroMedia = document.querySelector('.hero__media .ph');
if (heroMedia) {
  window.addEventListener('scroll', () => {
    if (window.innerWidth < 768) return;
    const y = window.scrollY;
    heroMedia.style.transform = `translateY(${y * 0.15}px) scale(1.05)`;
  }, { passive: true });
}

// ============ ФОРМА ============
const form = document.getElementById('booking-form');
const msg  = document.getElementById('form-msg');
const btn  = document.getElementById('submit-btn');

form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  msg.textContent = '';
  msg.className = 'form__msg';

  const fd = new FormData(form);
  const name  = (fd.get('name') || '').toString().trim();
  const phone = (fd.get('phone') || '').toString().trim();

  if (name.length < 2) return showErr('Укажите имя');
  if (phone.replace(/\D/g, '').length < 10) return showErr('Укажите корректный телефон');
  if (!fd.get('consent')) return showErr('Нужно согласие на обработку данных');

  btn.disabled = true;
  const original = btn.textContent;
  btn.textContent = 'Отправляем…';

  try {
    const res = await fetch(form.action || 'https://api.web3forms.com/submit', {
      method: 'POST',
      body: fd
    });
    const data = await res.json();

    console.log('[Web3Forms] status:', res.status, 'response:', data);

    if (data.success) {
      form.reset();
      showToast('Заявка отправлена! Перезвоним в течение 15 минут.');
      msg.textContent = '';
    } else {
      console.error('[Web3Forms] error:', data.message);
      showErr('Ошибка: ' + (data.message || 'Не удалось отправить. Позвоните нам напрямую.'));
    }
  } catch (err) {
    console.error('[Web3Forms] network error:', err);
    showErr('Ошибка сети. Позвоните нам напрямую.');
  } finally {
    btn.disabled = false;
    btn.textContent = original;
  }
});

function showErr(text) {
  msg.textContent = text;
  msg.className = 'form__msg err';
}

// ============ МАСКА ТЕЛЕФОНА ============
const phoneInput = document.getElementById('phone');
phoneInput?.addEventListener('input', () => {
  let digits = phoneInput.value.replace(/\D/g, '').slice(0, 11);
  if (digits.startsWith('8')) digits = '7' + digits.slice(1);
  if (!digits.startsWith('7') && digits.length) digits = '7' + digits;
  let out = '+7';
  if (digits.length > 1) out += ' (' + digits.slice(1, 4);
  if (digits.length >= 5) out += ') ' + digits.slice(4, 7);
  if (digits.length >= 8) out += '-' + digits.slice(7, 9);
  if (digits.length >= 10) out += '-' + digits.slice(9, 11);
  phoneInput.value = out;
});

// ============ TOAST ============
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.style.display = 'block';
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.style.display = 'none';
  }, 4000);
}

// ============ КАРУСЕЛЬ ОТЗЫВОВ ============
const track = document.getElementById('reviews-track');
const prevBtn = document.getElementById('reviews-prev');
const nextBtn = document.getElementById('reviews-next');

if (track && prevBtn && nextBtn) {
  const scrollStep = () => {
    const card = track.querySelector('.review-card');
    const gap = 22;
    return card ? card.offsetWidth + gap : 320;
  };

  prevBtn.addEventListener('click', () => {
    track.scrollBy({ left: -scrollStep(), behavior: 'smooth' });
  });
  nextBtn.addEventListener('click', () => {
    track.scrollBy({ left: scrollStep(), behavior: 'smooth' });
  });

  const updateButtons = () => {
    const max = track.scrollWidth - track.clientWidth;
    prevBtn.disabled = track.scrollLeft <= 4;
    nextBtn.disabled = track.scrollLeft >= max - 4;
  };

  track.addEventListener('scroll', updateButtons, { passive: true });
  window.addEventListener('resize', updateButtons);
  updateButtons();
}

// ============ COUNT-UP ============
function animateCount(el) {
  const target = parseFloat(el.dataset.count);
  if (isNaN(target)) return;
  const duration = 1500;
  const start = performance.now();
  const isFloat = !Number.isInteger(target);

  const step = (now) => {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    const value = target * eased;
    el.textContent = isFloat
      ? value.toFixed(1).replace('.', ',')
      : Math.floor(value).toLocaleString('ru-RU');
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const countObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      animateCount(e.target);
      countObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('[data-count]').forEach(el => countObserver.observe(el));

// ============ STAGGER ============
const staggerObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      staggerObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.stagger').forEach(el => staggerObserver.observe(el));

// ============ ВИДЕО В ГАЛЕРЕЕ: play только в зоне видимости ============
const galleryVideos = document.querySelectorAll('.gallery video');
if (galleryVideos.length) {
  const videoObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const v = entry.target;
      if (entry.isIntersecting) {
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    });
  }, { threshold: 0.5 });

  galleryVideos.forEach(v => videoObserver.observe(v));
}
// ============ ТОЧКИ ДЛЯ КАРУСЕЛЕЙ ============
function initDots(trackId, dotsId, gap = 16) {
  const track = document.getElementById(trackId);
  const dots  = document.getElementById(dotsId);
  if (!track || !dots) return;

  const items = track.children;
  if (!items.length) return;

  Array.from(items).forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'dot';
    dot.setAttribute('aria-label', 'Слайд ' + (i + 1));
    dot.addEventListener('click', () => {
      const item = items[i];
      track.scrollTo({ left: item.offsetLeft - track.offsetLeft, behavior: 'smooth' });
    });
    dots.appendChild(dot);
  });

  const dotEls = dots.querySelectorAll('.dot');
  const update = () => {
    const itemWidth = items[0].offsetWidth + gap;
    const index = Math.round(track.scrollLeft / itemWidth);
    const clamped = Math.max(0, Math.min(index, dotEls.length - 1));
    dotEls.forEach((d, i) => d.classList.toggle('is-active', i === clamped));
  };

  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

initDots('gallery-grid', 'gallery-dots', 16);
initDots('reviews-track', 'reviews-dots', 22);
initDots('trainers-grid', 'trainers-dots', 16);
initDots('prices-grid', 'prices-dots', 16);