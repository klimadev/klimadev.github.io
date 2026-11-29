import { track } from './analytics';

type Draft = { name: string; company: string; email: string; phone: string; context: string; channel: string };
type ContactIntent = 'form' | 'whatsapp';

export function initContact(): void {
  const form = document.querySelector<HTMLFormElement>('#contact-form');
  const formPanel = document.querySelector<HTMLElement>('#contact-panel-form');
  const whatsappPanel = document.querySelector<HTMLElement>('#contact-panel-whatsapp');
  const intentStatus = document.querySelector<HTMLElement>('#contact-intent-status');
  const intentInputs = Array.from(document.querySelectorAll<HTMLInputElement>('input[name="contact_intent"]'));
  const topicInputs = Array.from(document.querySelectorAll<HTMLInputElement>('input[name="whatsapp_topic"]'));
  const messageInput = document.querySelector<HTMLTextAreaElement>('#whatsapp-message');
  const whatsappLink = document.querySelector<HTMLAnchorElement>('#whatsapp-open');
  const emailField = document.querySelector<HTMLElement>('#email-field');
  const phoneField = document.querySelector<HTMLElement>('#phone-field');
  const emailInput = document.querySelector<HTMLInputElement>('#contact-email');
  const phoneInput = document.querySelector<HTMLInputElement>('#contact-phone');
  const nameInput = document.querySelector<HTMLInputElement>('#contact-name');
  const contextInput = document.querySelector<HTMLTextAreaElement>('#contact-context');
  const submitButton = document.querySelector<HTMLButtonElement>('#form-submit');
  const submitLabel = submitButton?.querySelector('span');
  const status = document.querySelector<HTMLElement>('#form-status');
  const confirmation = document.querySelector<HTMLElement>('#contact-confirmation');
  const resetButton = document.querySelector<HTMLButtonElement>('#form-reset');
  const defaultSubmitLabel = submitLabel?.textContent ?? 'Enviar meu contexto';
  const defaultWhatsAppMessage = 'Olá, Kauã. Quero conversar sobre meu projeto.';
  const topicMessages: Record<string, string> = {
    new: 'Olá, Kauã. Quero conversar sobre um novo site.',
    redesign: 'Olá, Kauã. Quero reformular meu site atual.',
    visibility: 'Olá, Kauã. Quero melhorar a clareza e os contatos do meu site.',
  };
  const channelInputs = Array.from(form?.querySelectorAll<HTMLInputElement>('input[name="canal_retorno"]') ?? []);
  const fieldErrors: Record<string, HTMLElement> = {
    name: document.querySelector<HTMLElement>('#name-error')!,
    email: document.querySelector<HTMLElement>('#email-error')!,
    phone: document.querySelector<HTMLElement>('#phone-error')!,
    context: document.querySelector<HTMLElement>('#context-error')!,
  };
  const fields: Record<string, HTMLElement> = {
    name: document.querySelector<HTMLElement>('[data-field="name"]')!,
    email: emailField!,
    phone: phoneField!,
    context: document.querySelector<HTMLElement>('[data-field="context"]')!,
  };
  let sending = false;
  let formStarted = false;

  function readDraft(): Draft {
    return {
      name: nameInput?.value ?? '',
      company: form?.querySelector<HTMLInputElement>('[name="empresa"]')?.value ?? '',
      email: emailInput?.value ?? '',
      phone: phoneInput?.value ?? '',
      context: contextInput?.value ?? '',
      channel: form?.querySelector<HTMLInputElement>('input[name="canal_retorno"]:checked')?.value ?? 'email',
    };
  }

  function clearError(name: string): void {
    fieldErrors[name]?.replaceChildren();
    fields[name]?.classList.remove('has-error');
    fields[name]?.querySelector<HTMLInputElement | HTMLTextAreaElement>('input, textarea')?.removeAttribute('aria-invalid');
  }

  function showError(name: string, message: string): void {
    fieldErrors[name]?.replaceChildren(document.createTextNode(message));
    fields[name]?.classList.add('has-error');
    fields[name]?.querySelector<HTMLInputElement | HTMLTextAreaElement>('input, textarea')?.setAttribute('aria-invalid', 'true');
  }

  function validateField(name: string): boolean {
    const input = fields[name]?.querySelector<HTMLInputElement | HTMLTextAreaElement>('input, textarea');
    if (!input || input instanceof HTMLInputElement && input.disabled) return true;
    const value = input.value.trim();
    if (name === 'name' && value.length < 2) { showError(name, 'Informe seu nome para eu saber com quem falar.'); return false; }
    if (name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) { showError(name, 'Informe um e-mail válido, como nome@empresa.com.'); return false; }
    if (name === 'phone') {
      const digits = value.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 11) { showError(name, 'Informe DDD e um número com 10 ou 11 dígitos.'); return false; }
    }
    if (name === 'context' && value.length < 12) { showError(name, 'Escreva uma frase sobre o que precisa resolver.'); return false; }
    clearError(name);
    return true;
  }

  function validateForm(): boolean {
    const names = ['name'];
    if (emailInput && !emailInput.disabled) names.push('email');
    if (phoneInput && !phoneInput.disabled) names.push('phone');
    names.push('context');
    const invalid = names.filter((name) => !validateField(name));
    if (invalid.length) fields[invalid[0]]?.querySelector<HTMLInputElement | HTMLTextAreaElement>('input, textarea')?.focus();
    return invalid.length === 0;
  }

  function formatPhone(): void {
    if (!phoneInput) return;
    const digits = phoneInput.value.replace(/\D/g, '').slice(0, 11);
    if (!digits) { phoneInput.value = ''; return; }
    if (digits.length <= 2) { phoneInput.value = `(${digits}`; return; }
    const ddd = digits.slice(0, 2);
    const rest = digits.slice(2);
    const split = rest.length > 8 ? 5 : 4;
    phoneInput.value = `(${ddd}) ${rest.slice(0, split)}${rest.length > split ? `-${rest.slice(split)}` : ''}`;
  }

  function syncChannel(trackChoice = false): void {
    const channel = form?.querySelector<HTMLInputElement>('input[name="canal_retorno"]:checked')?.value ?? 'email';
    const isEmail = channel === 'email';
    if (emailField) emailField.hidden = !isEmail;
    if (phoneField) phoneField.hidden = isEmail;
    if (emailInput) { emailInput.disabled = !isEmail; emailInput.required = isEmail; }
    if (phoneInput) { phoneInput.disabled = isEmail; phoneInput.required = !isEmail; }
    clearError('email');
    clearError('phone');
    if (trackChoice) track('contact_select', { channel, entry_point: 'contact_form' });
  }

  function syncWhatsAppLink(): void {
    if (!whatsappLink) return;
    const message = messageInput?.value.trim() || defaultWhatsAppMessage;
    whatsappLink.href = `https://wa.me/555199309404?text=${encodeURIComponent(message)}`;
  }

  function setIntent(intent: ContactIntent, trackChoice = false): void {
    const formSelected = intent === 'form';
    if (formPanel) formPanel.hidden = !formSelected;
    if (whatsappPanel) whatsappPanel.hidden = formSelected;
    intentInputs.forEach((input) => { input.checked = input.value === intent; });
    if (intentStatus) intentStatus.textContent = formSelected ? 'Formulário para receber retorno selecionado.' : 'Conversa direta pelo WhatsApp selecionada.';
    if (formSelected) syncChannel();
    else syncWhatsAppLink();
    if (trackChoice) track('contact_intent_select', { intent, entry_point: 'contact_intent' });
  }

  intentInputs.forEach((input) => {
    input.addEventListener('change', () => setIntent(input.value === 'whatsapp' ? 'whatsapp' : 'form', true));
  });
  topicInputs.forEach((input) => {
    input.addEventListener('change', () => {
      if (!input.checked || !messageInput) return;
      messageInput.value = topicMessages[input.value] ?? defaultWhatsAppMessage;
      syncWhatsAppLink();
    });
  });
  messageInput?.addEventListener('input', syncWhatsAppLink);

  channelInputs.forEach((input) => input.addEventListener('change', () => syncChannel(true)));
  form?.addEventListener('focusin', () => {
    if (formStarted) return;
    formStarted = true;
    track('form_start', { form_id: 'contact' });
  });
  phoneInput?.addEventListener('input', () => { formatPhone(); clearError('phone'); });
  nameInput?.addEventListener('blur', () => validateField('name'));
  emailInput?.addEventListener('blur', () => validateField('email'));
  phoneInput?.addEventListener('blur', () => { formatPhone(); validateField('phone'); });
  contextInput?.addEventListener('blur', () => validateField('context'));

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

  function animateConfirmation(element: HTMLElement): void {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    element.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], {
      duration: 320,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    });
  }

  function setSending(value: boolean): void {
    sending = value;
    if (submitButton) submitButton.disabled = value;
    intentInputs.forEach((input) => { input.disabled = value; });
    if (submitLabel) submitLabel.textContent = value ? 'Enviando…' : defaultSubmitLabel;
    form?.setAttribute('aria-busy', String(value));
  }

  function recoveryLink(draft: Draft): string {
    const message = `Olá, Kauã. Tentei enviar meu contexto pelo site e preciso de ajuda.\nNome: ${draft.name}\nEmpresa: ${draft.company || 'não informada'}\nE-mail: ${draft.email}\nWhatsApp: ${draft.phone}\nContexto: ${draft.context}`;
    return `https://wa.me/555199309404?text=${encodeURIComponent(message)}`;
  }

  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending || !validateForm() || !form) return;
    setSending(true);
    if (status) status.hidden = true;
    const draft = readDraft();
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);
    try {
      const data = new FormData(form);
      data.set('_captcha', 'false');
      const response = await fetch('https://formsubmit.co/ajax/limawebvision@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(Object.fromEntries(data.entries())),
        signal: controller.signal,
      });
      const result = await response.json() as { success?: boolean | string };
      if (!response.ok || !(result.success === true || result.success === 'true')) throw new Error('endpoint_rejected');
      track('form_submit', { form_id: 'contact', channel: draft.channel });
      form.hidden = true;
      const channel = document.querySelector<HTMLElement>('#confirmation-channel');
      if (channel) channel.textContent = draft.channel === 'email' ? 'e-mail informado' : 'WhatsApp informado';
      if (confirmation) {
        confirmation.hidden = false;
        animateConfirmation(confirmation);
      }
      document.querySelector<HTMLElement>('#confirmation-title')?.focus({ preventScroll: true });
    } catch (error) {
      track('form_error', { error_class: error instanceof TypeError || (error instanceof DOMException && error.name === 'AbortError') ? 'network' : 'endpoint', form_id: 'contact' });
      if (status) {
        status.replaceChildren();
        status.append(document.createTextNode('Não foi possível enviar agora. Seus dados continuam nesta página. '));
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.className = 'form-status__retry';
        retry.textContent = 'Tentar novamente';
        retry.addEventListener('click', () => form.requestSubmit());
        const fallback = document.createElement('a');
        fallback.href = recoveryLink(draft);
        fallback.target = '_blank';
        fallback.rel = 'noopener noreferrer';
        fallback.textContent = 'Recuperar pelo WhatsApp';
        fallback.dataset.recovery = 'true';
        status.append(retry, document.createTextNode(' ou '), fallback, document.createTextNode('.'));
        status.hidden = false;
        window.setTimeout(() => status.focus(), 0);
        track('form_recovery_offered', { form_id: 'contact' });
      }
    } finally {
      window.clearTimeout(timeout);
      setSending(false);
    }
  });

  resetButton?.addEventListener('click', () => {
    form?.reset();
    if (status) { status.hidden = true; status.replaceChildren(); }
    form?.querySelectorAll('.has-error').forEach((element) => element.classList.remove('has-error'));
    Object.values(fieldErrors).forEach((element) => element.replaceChildren());
    form?.querySelectorAll('[aria-invalid]').forEach((element) => element.removeAttribute('aria-invalid'));
    if (confirmation) confirmation.hidden = true;
    if (form) form.hidden = false;
    setAttribution();
    syncChannel();
    nameInput?.focus();
  });

  setAttribution();
  const selectedIntent = intentInputs.find((input) => input.checked)?.value === 'whatsapp' ? 'whatsapp' : 'form';
  setIntent(selectedIntent);
}
