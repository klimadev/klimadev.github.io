import { track } from './analytics';

export function initUI(): void {
  const progress = document.querySelector<HTMLElement>('[data-reading-progress]');
  const header = document.querySelector<HTMLElement>('[data-header]');
  let frame = 0;

  const paint = (): void => {
    frame = 0;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const pageProgress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    if (progress) progress.style.transform = `scaleX(${pageProgress})`;
    header?.classList.toggle('is-scrolled', window.scrollY > 24);
  };

  const requestPaint = (): void => {
    if (!frame) frame = window.requestAnimationFrame(paint);
  };

  window.addEventListener('scroll', requestPaint, { passive: true });
  window.addEventListener('resize', requestPaint, { passive: true });
  paint();

  const heroStage = document.querySelector<HTMLElement>('.hero__canvas');
  const heroArt = heroStage?.querySelector<HTMLElement>('.hero__art');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const heroLayers = [
    { element: heroStage?.querySelector<HTMLElement>('.site-preview'), depth: 0.35 },
    { element: heroStage?.querySelector<HTMLElement>('.phone-preview'), depth: 1 },
    { element: heroStage?.querySelector<HTMLElement>('.contact-toast'), depth: 0.65 },
  ];

  heroLayers.forEach(({ element }) => {
    element?.addEventListener('animationend', () => element.classList.add('is-entered'), { once: true });
  });

  if (heroStage && heroArt && finePointer && !reducedMotion) {
    let tiltFrame = 0;
    let tiltX = 0;
    let tiltY = 0;
    let spotlightX = 50;
    let spotlightY = 50;

    const paintTilt = (): void => {
      tiltFrame = 0;
      heroArt.style.setProperty('--hero-shift-x', `${tiltX.toFixed(2)}px`);
      heroArt.style.setProperty('--hero-shift-y', `${tiltY.toFixed(2)}px`);
      heroLayers.forEach(({ element, depth }) => {
        element?.style.setProperty('--layer-x', `${(tiltX * depth).toFixed(2)}px`);
        element?.style.setProperty('--layer-y', `${(tiltY * depth).toFixed(2)}px`);
      });
      heroLayers[0]?.element?.style.setProperty('--spotlight-x', `${spotlightX.toFixed(1)}%`);
      heroLayers[0]?.element?.style.setProperty('--spotlight-y', `${spotlightY.toFixed(1)}%`);
    };

    const requestTilt = (): void => {
      if (!tiltFrame) tiltFrame = window.requestAnimationFrame(paintTilt);
    };

    heroStage.addEventListener('pointerenter', () => heroArt.classList.remove('is-resetting'));
    heroStage.addEventListener('pointermove', (event) => {
      const rect = heroStage.getBoundingClientRect();
      const previewRect = heroLayers[0]?.element?.getBoundingClientRect();
      tiltX = ((event.clientX - rect.left) / rect.width - 0.5) * 12;
      tiltY = ((event.clientY - rect.top) / rect.height - 0.5) * 9;
      if (previewRect) {
        spotlightX = ((event.clientX - previewRect.left) / previewRect.width) * 100;
        spotlightY = ((event.clientY - previewRect.top) / previewRect.height) * 100;
      }
      requestTilt();
    }, { passive: true });
    heroStage.addEventListener('pointerleave', () => {
      tiltX = 0;
      tiltY = 0;
      heroArt.classList.add('is-resetting');
      requestTilt();
      window.setTimeout(() => heroArt.classList.remove('is-resetting'), 520);
    });
  }

  document.querySelectorAll<HTMLElement>('[data-comparison]').forEach((comparison) => {
    const range = comparison.querySelector<HTMLInputElement>('input[type="range"]');
    const output = comparison.parentElement?.querySelector<HTMLOutputElement>('[data-comparison-output]');
    if (!range) return;
    const update = (): void => {
      const value = Number(range.value);
      comparison.style.setProperty('--split', `${value}%`);
      range.setAttribute('aria-valuetext', `${value}% da mensagem específica visível`);
      if (output) output.value = `${value} / ${100 - value}`;
    };
    range.addEventListener('input', update);
    update();
  });

  const tabList = document.querySelector<HTMLElement>('[role="tablist"]');
  if (!tabList) return;

  const tabs = Array.from(tabList.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const panels = tabs
    .map((tab) => document.getElementById(tab.getAttribute('aria-controls') ?? ''))
    .filter((panel): panel is HTMLElement => panel !== null);

  const activate = (index: number, moveFocus: boolean, userInitiated: boolean): void => {
    tabList.style.setProperty('--active-tab', String(index));
    tabs.forEach((tab, tabIndex) => {
      const selected = tabIndex === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (panels[tabIndex]) panels[tabIndex].hidden = !selected;
    });
    if (moveFocus) tabs[index]?.focus();
    if (userInitiated) track('process_tab_view', { step: tabs[index]?.id ?? 'unknown' });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(index, false, true));
    tab.addEventListener('keydown', (event) => {
      const last = tabs.length - 1;
      let next = index;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = index === last ? 0 : index + 1;
      else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = index === 0 ? last : index - 1;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = last;
      else return;
      event.preventDefault();
      activate(next, true, true);
    });
  });

  const selectedIndex = Math.max(0, tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true'));
  activate(selectedIndex, false, false);
}
