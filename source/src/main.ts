import { track, deviceClass } from './analytics';
import { initUI } from './ui';
import { initContact } from './contact';
document.documentElement.classList.add('js');

const menuButton = document.querySelector<HTMLButtonElement>('.menu-toggle');
const navigation = document.querySelector<HTMLElement>('#site-nav');

function closeMenu(returnFocus = false): void {
  if (!menuButton || !navigation || menuButton.getAttribute('aria-expanded') !== 'true') return;
  menuButton.setAttribute('aria-expanded', 'false');
  navigation.classList.remove('is-open');
  if (returnFocus) menuButton.focus();
}

menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  navigation?.classList.toggle('is-open', open);
});
navigation?.addEventListener('click', (event) => {
  if ((event.target as Element).closest('a')) closeMenu();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu(true);
});

initUI();

const mobileCta = document.querySelector<HTMLAnchorElement>('#mobile-cta');
const hero = document.querySelector<HTMLElement>('.hero');
const contact = document.querySelector<HTMLElement>('#contato');
const visibleSections = new Set<Element>();
let keyboardVisible = false;

function syncMobileCta(): void {
  if (!mobileCta) return;
  const mobile = window.matchMedia('(max-width: 899px)').matches;
  mobileCta.hidden = !mobile || keyboardVisible || visibleSections.has(hero!) || visibleSections.has(contact!);
}

if ('IntersectionObserver' in window && hero && contact) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) visibleSections.add(entry.target);
      else visibleSections.delete(entry.target);
    });
    syncMobileCta();
  }, { threshold: 0.08 });
  observer.observe(hero);
  observer.observe(contact);
}
document.addEventListener('focusin', (event) => {
  keyboardVisible = (event.target as Element).matches('input, textarea, select');
  syncMobileCta();
});
document.addEventListener('focusout', () => {
  keyboardVisible = false;
  window.setTimeout(syncMobileCta, 0);
});
window.visualViewport?.addEventListener('resize', syncMobileCta, { passive: true });
window.matchMedia('(max-width: 899px)').addEventListener('change', syncMobileCta);
syncMobileCta();

initContact();

document.querySelectorAll<HTMLAnchorElement>('[data-contact-entry]').forEach((link) => {
  link.addEventListener('click', () => {
    track('contact_cta_click', { entry_point: link.dataset.contactEntry ?? 'unknown', device_class: deviceClass() });
    closeMenu();
  });
});
document.querySelectorAll<HTMLAnchorElement>('[data-whatsapp]').forEach((link) => {
  link.addEventListener('click', () => track('whatsapp_click', { entry_point: link.dataset.entry ?? 'unknown', device_class: deviceClass() }));
});