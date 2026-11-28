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

  const tabList = document.querySelector<HTMLElement>('[role="tablist"]');
  if (!tabList) return;

  const tabs = Array.from(tabList.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const panels = tabs
    .map((tab) => document.getElementById(tab.getAttribute('aria-controls') ?? ''))
    .filter((panel): panel is HTMLElement => panel !== null);

  const activate = (index: number, moveFocus: boolean, userInitiated: boolean): void => {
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
