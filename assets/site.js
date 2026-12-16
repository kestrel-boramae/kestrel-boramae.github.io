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
