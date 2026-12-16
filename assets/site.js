/* Real fragment links and native disclosures keep the pages usable without scripts. */
(() => {
  const mast = document.querySelector('.mast');
  const sections = Array.from(document.querySelectorAll('nav a[href^="#"]'), link => ({
    link, section: document.getElementById(link.hash.slice(1))
  })).filter(entry => entry.section);

  if (sections.length < 2) return;

  let pending = false;
  function markSection() {
    pending = false;
    const marker = mast.getBoundingClientRect().bottom + 45;
    let current = sections[0];
    for (const item of sections) {
      if (item.section.getBoundingClientRect().top <= marker) current = item;
    }
    if (Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 1) {
      current = sections[sections.length - 1];
    }
    for (const {link} of sections) {
      if (link === current.link) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  function update() {
    if (!pending) {
      pending = true;
      window.requestAnimationFrame(markSection);
    }
  }
  function showYear() {
    const detail = document.getElementById(location.hash.slice(1));
    if (detail instanceof HTMLDetailsElement) {
      detail.open = true;
      detail.scrollIntoView({block: 'start'});
    }
    update();
  }

  document.querySelectorAll('a[href^="#year-"]').forEach(link => {
    link.addEventListener('click', () => {
      const detail = document.getElementById(link.hash.slice(1));
      if (detail) detail.open = true;
    });
  });
  window.addEventListener('hashchange', showYear);
  window.addEventListener('scroll', update, {passive: true});
  window.addEventListener('resize', update);
  document.addEventListener('toggle', update, true);
  showYear();
})();

/* Manual photo navigation. The first picture and its caption also work offline without JS. */
(() => {
  const gallery = document.querySelector('.gallery');
  if (!gallery) return;

  const pictures = gallery.querySelectorAll('.gallery-photos img');
  const captions = gallery.querySelectorAll('.gallery-captions p');
  const controls = gallery.querySelector('.gallery-controls');
  const count = controls.querySelector('.gallery-count');
  const [previous, next] = controls.querySelectorAll('button');
  let current = 0;
  const strip = document.createElement('div');
  strip.className = 'photo-strip';
  strip.setAttribute('role', 'group');
  strip.setAttribute('aria-label', '사진 선택 · Choose a photo');
  const thumbs = Array.from(pictures, (photo, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', [index + 1, ...Array.from(captions[index].childNodes, n => n.textContent)].join(' '));
    button.setAttribute('aria-controls', 'club-photos');
    const thumb = new Image();
    thumb.alt = '';
    thumb.src = photo.src;
    button.append(thumb);
    button.addEventListener('click', () => move(index - current));
    strip.append(button);
    return button;
  });
  gallery.querySelector('figcaption').before(strip);

  function move(step) {
    current = (current + step + pictures.length) % pictures.length;
    pictures.forEach((picture, index) => {
      picture.hidden = captions[index].hidden = index !== current;
      thumbs[index].setAttribute('aria-pressed', String(index === current));
    });
    count.textContent = [current + 1, pictures.length].map(n => String(n).padStart(2, '0')).join(' / ');
  }

  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  gallery.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
    if (strip.contains(event.target)) thumbs[current].focus({preventScroll: true});
  });
  move(0);
  controls.hidden = false;
})();
