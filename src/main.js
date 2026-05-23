document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const id = link.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// Stages carousel — not looped, no autoplay (arrows + dots only)
function initStagesCarousel() {
  const track = document.getElementById('stagesTrack');
  if (!track) return;

  const total = track.children.length;
  const dots = [...document.querySelectorAll('.stages__dot')];
  const prev = document.querySelector('.stages__arrow--prev');
  const next = document.querySelector('.stages__arrow--next');
  const plane = document.querySelector('.stages__plane');
  let index = 0;

  function update() {
    track.style.setProperty('--i', index);
    dots.forEach((dot, i) => dot.classList.toggle('is-active', i === index));
    if (prev) prev.disabled = index === 0;
    if (next) next.disabled = index === total - 1;
    if (plane) plane.classList.toggle('stages__plane--hidden', index !== 0);
  }

  function go(i) {
    index = Math.max(0, Math.min(total - 1, i));
    update();
  }

  if (prev) prev.addEventListener('click', () => go(index - 1));
  if (next) next.addEventListener('click', () => go(index + 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => go(i)));

  // touch swipe
  let startX = null;
  track.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
    startX = null;
  });

  update();
}

initStagesCarousel();

// Participants carousel — looped, autoplay every 4s.
// Responsive: 1 card per view on mobile, 3 on desktop (>=1024px).
function initPeopleCarousel() {
  const track = document.getElementById('peopleTrack');
  if (!track) return;

  const total = track.children.length;
  const prev = document.querySelector('.people__arrow--prev');
  const next = document.querySelector('.people__arrow--next');
  const cur = document.getElementById('peopleCur');
  const section = track.closest('.people');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desktop = window.matchMedia('(min-width: 1024px)');
  const tablet = window.matchMedia('(min-width: 560px) and (max-width: 1023px)');
  let index = 0;
  let timer = null;

  function perView() {
    return desktop.matches ? 3 : tablet.matches ? 2 : 1;
  }

  function maxIndex() {
    return Math.max(0, total - perView());
  }

  function step() {
    const first = track.children[0];
    const w = first.getBoundingClientRect().width;
    const cs = getComputedStyle(track);
    const gap = parseFloat(cs.columnGap || cs.gap) || 0;
    return w + gap;
  }

  function render() {
    track.style.transform = 'translateX(' + (-index * step()) + 'px)';
    if (cur) cur.textContent = index + 1;
  }

  function go(i) {
    const span = maxIndex() + 1;
    index = ((i % span) + span) % span;
    render();
  }

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  function start() {
    if (reduceMotion) return;
    stop();
    timer = setInterval(() => go(index + 1), 4000);
  }

  if (prev) prev.addEventListener('click', () => { go(index - 1); start(); });
  if (next) next.addEventListener('click', () => { go(index + 1); start(); });

  let startX = null;
  track.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; stop(); }, { passive: true });
  track.addEventListener('touchend', (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
    startX = null;
    start();
  });

  if (section) {
    section.addEventListener('mouseenter', stop);
    section.addEventListener('mouseleave', start);
  }

  window.addEventListener('resize', () => {
    if (index > maxIndex()) index = maxIndex();
    render();
  });

  if ('IntersectionObserver' in window && section) {
    new IntersectionObserver((entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? start() : stop()));
    }, { threshold: 0.2 }).observe(section);
  } else {
    start();
  }

  render();
}

initPeopleCarousel();

console.log('[podium] scaffold loaded');
