const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// The reading line follows the reader's position without reading or changing layout.
const readingProgress = document.querySelector<HTMLElement>('[data-reading-progress]');
let progressFrame = 0;

function updateReadingProgress() {
  progressFrame = 0;
  if (!readingProgress) return;

  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
  readingProgress.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
}

function scheduleReadingProgress() {
  if (progressFrame) return;
  progressFrame = window.requestAnimationFrame(updateReadingProgress);
}

if (readingProgress) {
  updateReadingProgress();
  window.addEventListener('scroll', scheduleReadingProgress, { passive: true });
  window.addEventListener('resize', scheduleReadingProgress, { passive: true });
}

if ('IntersectionObserver' in window) {
  // Keep the active navigation item aligned with the section passing the sticky bar.
  const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.site-nav a[href^="#"]'));
  const navTargets = navLinks
    .map((link) => ({ link, target: document.getElementById(decodeURIComponent(link.hash.slice(1))) }))
    .filter((item): item is { link: HTMLAnchorElement; target: HTMLElement } => item.target instanceof HTMLElement);

  const markCurrent = (id?: string) => {
    navLinks.forEach((link) => {
      if (id && link.hash === `#${id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  if (navTargets.length) {
    let navFrame = 0;
    const updateCurrentNav = () => {
      navFrame = 0;
      const header = document.querySelector<HTMLElement>('.site-header');
      const threshold = (header?.getBoundingClientRect().bottom ?? 0) + 24;
      const current = navTargets
        .filter(({ target }) => target.getBoundingClientRect().top <= threshold)
        .sort((a, b) => b.target.getBoundingClientRect().top - a.target.getBoundingClientRect().top)[0];

      markCurrent(current?.target.id);
    };
    const scheduleCurrentNav = () => {
      if (navFrame) return;
      navFrame = window.requestAnimationFrame(updateCurrentNav);
    };

    updateCurrentNav();
    window.addEventListener('scroll', scheduleCurrentNav, { passive: true });
    window.addEventListener('resize', scheduleCurrentNav, { passive: true });
  }

  // Reveal only meaningful rows and groups, not every section or every paragraph.
  if (!reduceMotion) {
    const flowTracks = document.querySelectorAll<HTMLElement>('[data-flow]');
    flowTracks.forEach((track) => {
      const flowObserver = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return;
          track.classList.add('is-flow-active');
          flowObserver.disconnect();
        },
        { threshold: 0.28 },
      );
      flowObserver.observe(track);
    });

    const revealItems = document.querySelectorAll<HTMLElement>('[data-reveal]');

    if (revealItems.length) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
      );

      revealItems.forEach((item) => {
        item.classList.add('is-pending');
        revealObserver.observe(item);
      });
      root.classList.add('motion-ready');
    }
  }
}
