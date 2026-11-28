import { track, deviceClass } from './analytics';
import { initStory } from './story';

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

initStory();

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

const form = document.querySelector<HTMLFormElement>('#contact-form');
const emailField = document.querySelector<HTMLElement>('#email-field');
const phoneField = document.querySelector<HTMLElement>('#phone-field');
const emailInput = document.querySelector<HTMLInputElement>('#contact-email');
const phoneInput = document.querySelector<HTMLInputElement>('#contact-phone');
let formStarted = false;

function selectedChannel(): string | undefined {
  return form?.querySelector<HTMLInputElement>('input[name="canal_retorno"]:checked')?.value;
}

function syncChannel(trackChoice = false): void {
  const channel = selectedChannel();
  const isEmail = channel === 'email';
  const isPhone = channel === 'whatsapp';
  if (emailField) emailField.hidden = !isEmail;
  if (phoneField) phoneField.hidden = !isPhone;
  if (emailInput) {
    emailInput.disabled = !isEmail;
    emailInput.required = isEmail;
  }
  if (phoneInput) {
    phoneInput.disabled = !isPhone;
    phoneInput.required = isPhone;
  }
  if (trackChoice && channel) track('contact_select', { channel, entry_point: 'contact_form' });
}

form?.querySelectorAll<HTMLInputElement>('input[name="canal_retorno"]').forEach((input) => {
  input.addEventListener('change', () => syncChannel(true));
});
form?.addEventListener('focusin', () => {
  if (formStarted) return;
  formStarted = true;
  track('form_start', { form_id: 'contact' });
});
phoneInput?.addEventListener('input', () => phoneInput.setCustomValidity(''));

function setAttribution(): void {
  const params = new URLSearchParams(window.location.search);
  ['source', 'medium', 'campaign', 'term', 'content'].forEach((key) => {
    const input = document.querySelector<HTMLInputElement>(`#utm-${key}`);
    if (input) input.value = (params.get(`utm_${key}`) ?? '').slice(0, 200);
  });
  const landing = document.querySelector<HTMLInputElement>('#landing-page');
  const referrer = document.querySelector<HTMLInputElement>('#referrer-domain');
  const timestamp = document.querySelector<HTMLInputElement>('#timestamp');
  const lead = document.querySelector<HTMLInputElement>('#lead-id');
  if (landing) landing.value = window.location.pathname;
  if (timestamp) timestamp.value = new Date().toISOString();
  if (lead) lead.value = crypto.randomUUID();
  if (referrer) {
    try { referrer.value = document.referrer ? new URL(document.referrer).hostname : ''; }
    catch { referrer.value = ''; }
  }
}

setAttribution();
syncChannel();

function animateConfirmation(element: HTMLElement): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  element.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], {
    duration: 320,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  });
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (phoneInput && !phoneInput.disabled) {
    const digits = phoneInput.value.replace(/\D/g, '');
    phoneInput.setCustomValidity(digits.length >= 10 && digits.length <= 13 ? '' : 'Informe um número com DDD, por exemplo: 51 99999-9999.');
  }
  if (!form.reportValidity()) return;
  const submitButton = document.querySelector<HTMLButtonElement>('#form-submit');
  const status = document.querySelector<HTMLElement>('#form-status');
  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = 'Enviando…';
  }
  if (status) status.hidden = true;
  try {
    const data = new FormData(form);
    data.set('_captcha', 'false');
    const response = await fetch('https://formsubmit.co/ajax/limawebvision@gmail.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(Object.fromEntries(data.entries())),
    });
    const result = await response.json() as { success?: boolean | string };
    if (!response.ok || !(result.success === true || result.success === 'true')) throw new Error('endpoint_rejected');
    track('form_submit', { form_id: 'contact', channel: selectedChannel() });
    form.hidden = true;
    const confirmation = document.querySelector<HTMLElement>('#contact-confirmation');
    const channel = document.querySelector<HTMLElement>('#confirmation-channel');
    if (channel) channel.textContent = selectedChannel() === 'email' ? 'e-mail informado' : 'WhatsApp informado';
    if (confirmation) {
      confirmation.hidden = false;
      animateConfirmation(confirmation);
    }
    document.querySelector<HTMLElement>('#confirmation-title')?.focus({ preventScroll: true });
  } catch (error) {
    track('form_error', { error_class: error instanceof TypeError ? 'network' : 'endpoint', form_id: 'contact' });
    if (status) {
      status.replaceChildren();
      status.append(document.createTextNode('Não foi possível enviar agora. Seus dados continuam nesta página. Tente novamente ou '));
      const link = document.createElement('a');
      link.href = 'https://wa.me/555199309404?text=Ol%C3%A1%2C%20Kau%C3%A3.%20Tentei%20enviar%20meu%20contexto%20e%20preciso%20de%20ajuda.';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'fale com o Kauã pelo WhatsApp';
      status.append(link, document.createTextNode('.'));
      status.hidden = false;
      status.focus();
    }
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.textContent = 'Enviar meu contexto';
    }
  }
});

document.querySelectorAll<HTMLAnchorElement>('[data-contact-entry]').forEach((link) => {
  link.addEventListener('click', () => {
    track('contact_cta_click', { entry_point: link.dataset.contactEntry ?? 'unknown', device_class: deviceClass() });
    closeMenu();
  });
});
document.querySelectorAll<HTMLAnchorElement>('[data-whatsapp]').forEach((link) => {
  link.addEventListener('click', () => track('whatsapp_click', { entry_point: link.dataset.entry ?? 'unknown', device_class: deviceClass() }));
});