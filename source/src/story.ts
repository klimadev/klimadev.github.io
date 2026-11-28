import { track } from './analytics';

const clamp = (value: number): number => Math.min(1, Math.max(0, value));

export function initStory(): void {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = window.matchMedia('(min-width: 900px)');
  const chapters = Array.from(document.querySelectorAll<HTMLElement>('[data-chapter]'));
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  const progress = document.querySelector<HTMLElement>('[data-reading-progress]');
  const header = document.querySelector<HTMLElement>('[data-header]');
  const chapterLabels = chapters.map((chapter) => chapter.querySelector<HTMLElement>('[data-phase-label]'));
  const phaseNames = [
    ['Estratégia', 'Conteúdo', 'Experiência'],
    ['SEO', 'AEO', 'GEO'],
    ['Publicação', 'Rastreamento', 'Evolução'],
  ];
  const viewedChapters = new Set<number>();
  let frame = 0;

  const paint = (): void => {
    frame = 0;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const pageProgress = scrollable > 0 ? clamp(window.scrollY / scrollable) : 0;
    if (progress) progress.style.transform = `scaleX(${pageProgress})`;
    header?.classList.toggle('is-scrolled', window.scrollY > 24);
    if (hero) {
      const heroHeight = hero.offsetHeight || 1;
      hero.style.setProperty('--hero-progress', String(clamp(window.scrollY / heroHeight)));
    }

    chapters.forEach((chapter, index) => {
      const bounds = chapter.getBoundingClientRect();
      const sticky = document.body.classList.contains('story-ready') && !reducedMotion.matches;
      const chapterProgress = sticky
        ? clamp(-bounds.top / Math.max(1, chapter.offsetHeight - window.innerHeight))
        : clamp((window.innerHeight - bounds.top) / (window.innerHeight + bounds.height));
      const phase = Math.min(2, Math.floor(chapterProgress * 3));
      chapter.style.setProperty('--chapter-progress', chapterProgress.toFixed(4));
      if (chapter.dataset.phase !== String(phase)) {
        chapter.dataset.phase = String(phase);
        chapter.querySelectorAll<HTMLElement>('[data-step]').forEach((step, stepIndex) => {
          step.classList.toggle('is-active', stepIndex === phase);
        });
        const label = chapterLabels[index];
        if (label) label.textContent = phaseNames[index]?.[phase] ?? '';
      }
      if (bounds.top < window.innerHeight * 0.55 && bounds.bottom > 0 && !viewedChapters.has(index)) {
        viewedChapters.add(index);
        track('story_chapter_view', { chapter: chapter.id, device_class: desktop.matches ? 'desktop' : 'mobile' });
      }
    });
  };

  const requestPaint = (): void => {
    if (!frame) frame = window.requestAnimationFrame(paint);
  };

  const configure = (): void => {
    const enabled = !reducedMotion.matches;
    document.body.classList.toggle('story-ready', enabled);
    chapters.forEach((chapter) => {
      chapter.dataset.phase = '0';
      chapter.querySelectorAll<HTMLElement>('[data-step]').forEach((step, index) => {
        step.classList.toggle('is-active', index === 0);
      });
    });
    requestPaint();
  };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('[data-reveal]').forEach((element) => observer.observe(element));
  }

  desktop.addEventListener('change', configure);
  reducedMotion.addEventListener('change', configure);
  window.addEventListener('scroll', requestPaint, { passive: true });
  window.addEventListener('resize', requestPaint, { passive: true });
  configure();
}