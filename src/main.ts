export {};

document.documentElement.classList.add('js');

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

type AnalyticsProperties = Record<string, string | number | boolean | undefined>;

function track(event: string, properties: AnalyticsProperties = {}) {
  const payload = { event, ...properties };
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push(payload);
  window.dispatchEvent(new CustomEvent('limawebvision:analytics', { detail: payload }));
}

function deviceClass() {
  return window.matchMedia('(max-width: 800px)').matches ? 'mobile' : 'desktop';
}

const menuButton = document.querySelector<HTMLButtonElement>('.menu-toggle');
const navigation = document.querySelector<HTMLElement>('#site-nav');

function closeMenu(returnFocus = false) {
  if (!menuButton || !navigation) return;
  navigation.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('menu-open');
  if (returnFocus) menuButton.focus();
}

menuButton?.addEventListener('click', () => {
  if (!navigation) return;
  const opening = !navigation.classList.contains('is-open');
  navigation.classList.toggle('is-open', opening);
  menuButton.setAttribute('aria-expanded', String(opening));
  document.body.classList.toggle('menu-open', opening);
  if (opening) navigation.querySelector<HTMLAnchorElement>('a')?.focus();
});
navigation?.addEventListener('click', (event) => {
  if ((event.target as Element).closest('a')) closeMenu();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu(true);
});

const layerButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-layer]'));
const planes = Array.from(document.querySelectorAll<HTMLElement>('.site-plane'));
const layerDetail = document.querySelector<HTMLParagraphElement>('#layer-detail');
let layerInput = 'pointer';

layerButtons.forEach((button) => {
  button.addEventListener('pointerdown', (event) => {
    layerInput = event.pointerType === 'touch' ? 'touch' : 'pointer';
  });
  button.addEventListener('keydown', () => { layerInput = 'keyboard'; });
  button.addEventListener('click', () => {
    const selected = button.dataset.layer ?? '0';
    layerButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    planes.forEach((plane, index) => plane.classList.toggle('is-active', String(index) === selected));
    if (layerDetail) {
      const title = document.createElement('strong');
      title.textContent = `${button.dataset.title}. `;
      layerDetail.replaceChildren(title, document.createTextNode(button.dataset.description ?? ''));
    }
    track('method_layer_select', { layer_id: selected, input_type: layerInput });
  });
});

const mobileCta = document.querySelector<HTMLAnchorElement>('#mobile-cta');
const hero = document.querySelector<HTMLElement>('.hero');
const diagnosticSection = document.querySelector<HTMLElement>('#diagnostico');
const finalCta = document.querySelector<HTMLElement>('.final-cta');
const visibleSections = new Set<Element>();
let keyboardVisible = false;

function syncMobileCta() {
  if (!mobileCta || !hero) return;
  const mobile = window.matchMedia('(max-width: 800px)').matches;
  const blocked = diagnosticSection ? visibleSections.has(diagnosticSection) : false;
  const finalVisible = finalCta ? visibleSections.has(finalCta) : false;
  const menuOpen = navigation?.classList.contains('is-open') ?? false;
  mobileCta.hidden = !mobile || visibleSections.has(hero) || blocked || finalVisible || keyboardVisible || menuOpen;
}

if ('IntersectionObserver' in window && hero) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) visibleSections.add(entry.target);
      else visibleSections.delete(entry.target);
    });
    syncMobileCta();
  }, { threshold: 0.08 });
  [hero, diagnosticSection, finalCta].forEach((section) => {
    if (section) observer.observe(section);
  });
}
document.addEventListener('focusin', (event) => {
  if ((event.target as Element).matches('input, textarea')) {
    keyboardVisible = true;
    syncMobileCta();
  }
});
document.addEventListener('focusout', () => {
  window.setTimeout(() => {
    keyboardVisible = document.activeElement?.matches('input, textarea') ?? false;
    syncMobileCta();
  }, 0);
});
window.visualViewport?.addEventListener('resize', () => {
  keyboardVisible = window.visualViewport!.height < window.innerHeight * 0.75;
  syncMobileCta();
}, { passive: true });
window.matchMedia('(max-width: 800px)').addEventListener('change', syncMobileCta);

const form = document.querySelector<HTMLFormElement>('#diagnostic-form');
const app = document.querySelector<HTMLElement>('#diagnostic-app');
const startButton = document.querySelector<HTMLButtonElement>('#diagnostic-start');
const nextButton = document.querySelector<HTMLButtonElement>('#diagnostic-next');
const backButton = document.querySelector<HTMLButtonElement>('#diagnostic-back');
const steps = Array.from(document.querySelectorAll<HTMLFieldSetElement>('.diagnostic-step'));
const navigationButtons = document.querySelector<HTMLElement>('.diagnostic__navigation');
const progress = document.querySelector<HTMLElement>('.diagnostic__progress');
const progressBar = document.querySelector<HTMLProgressElement>('#diagnostic-progress');
const progressLabel = document.querySelector<HTMLElement>('#progress-label');
const stepError = document.querySelector<HTMLElement>('#diagnostic-error');
const review = document.querySelector<HTMLElement>('#diagnostic-review');
const reviewList = document.querySelector<HTMLDListElement>('#review-list');
const contactFields = document.querySelector<HTMLFieldSetElement>('#contact-fields');
const diagnosticWhatsapp = document.querySelector<HTMLAnchorElement>('#diagnostic-whatsapp');
let currentStep = 0;
let formStarted = false;
let diagnosticStarted = false;

const questionLabels = ['Você já tem um site?', 'O que mais precisa melhorar?', 'Como você acompanha o site?', 'Qual é o próximo passo?', 'Como conheceu a Lima WebVision?'];
const answerNames = ['site_status', 'goal_category', 'measurement_status', 'next_step', 'source_declared'];

function selectedInput(name: string) {
  return form?.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`) ?? null;
}

function answerLabel(name: string) {
  return selectedInput(name)?.closest('label')?.querySelector('span')?.textContent?.trim() ?? 'Não informado';
}

function focusFieldset(fieldset: HTMLFieldSetElement) {
  const legend = fieldset.querySelector<HTMLElement>('legend');
  if (!legend) return;
  legend.tabIndex = -1;
  legend.focus({ preventScroll: true });
}

function showStep(index: number, moveFocus = true) {
  if (!app || !review || !contactFields || !navigationButtons || !progress) return;
  currentStep = Math.max(0, Math.min(index, steps.length - 1));
  app.dataset.started = 'true';
  steps.forEach((step, stepIndex) => step.classList.toggle('is-current', stepIndex === currentStep));
  review.hidden = true;
  contactFields.classList.remove('is-visible');
  navigationButtons.hidden = false;
  progress.hidden = false;
  if (progressBar) progressBar.value = currentStep + 1;
  if (progressLabel) progressLabel.textContent = `Pergunta ${currentStep + 1} de ${steps.length}`;
  if (backButton) backButton.disabled = currentStep === 0;
  if (nextButton) nextButton.textContent = currentStep === steps.length - 1 ? 'Ver minha orientação' : 'Continuar';
  if (stepError) stepError.hidden = true;
  if (moveFocus) focusFieldset(steps[currentStep]);
}

function getOrientation() {
  const site = selectedInput('site_status')?.value;
  const goal = selectedInput('goal_category')?.value;
  const measurement = selectedInput('measurement_status')?.value;
  const next = selectedInput('next_step')?.value;
  if (next === 'talk') return ['Conversa de diagnóstico', 'Seu contexto pede uma conversa antes da escolha entre criação, reformulação ou otimização. O primeiro passo é esclarecer objetivo, momento atual e prioridade.'];
  if (site === 'new') return ['Projeto de criação', 'Seu primeiro passo é organizar oferta, público, conteúdo e objetivo comercial. A recomendação inicial é um projeto de criação com a base de mensuração definida antes do lançamento.'];
  if (site === 'old') return ['Avaliação da base atual', 'Antes de trocar a página inteira, vale verificar estrutura, mensagem, tecnologia e conteúdo. A recomendação inicial é um diagnóstico para decidir entre ajustes, reformulação ou reconstrução.'];
  if (next === 'continuous' && measurement === 'tracked') return ['Ciclo de otimização', 'Como você já acompanha acessos e contatos, seu próximo passo pode ser um backlog de melhorias orientado por objetivos e dados. Isso não presume que toda página precise ser refeita.'];
  if (next === 'continuous' || measurement === 'none' || measurement === 'numbers') return ['Base de mensuração', 'Antes de propor mudanças pela aparência, vale organizar eventos, pontos de abandono e critérios de conversão. A recomendação inicial é verificar a base de mensuração junto com a mensagem e a experiência.'];
  if (goal === 'found' || goal === 'offer' || goal === 'leads') return ['Avaliação da base atual', `Antes de trocar a página inteira, vale verificar estrutura, mensagem, tecnologia e conteúdo com foco em “${answerLabel('goal_category')}” A recomendação inicial é um diagnóstico para decidir entre ajustes, reformulação ou reconstrução.`];
  return ['Conversa de diagnóstico', 'Seu contexto pede uma conversa antes da escolha entre criação, reformulação ou otimização. O primeiro passo é esclarecer objetivo, momento atual e prioridade.'];
}

function showReview(moveFocus = true) {
  if (!review || !reviewList || !navigationButtons || !progress || !contactFields || !app) return;
  steps.forEach((step) => step.classList.remove('is-current'));
  navigationButtons.hidden = true;
  progress.hidden = true;
  contactFields.classList.remove('is-visible');
  app.dataset.started = 'true';
  review.hidden = false;
  reviewList.replaceChildren();
  const summary: string[] = [];
  answerNames.forEach((name, index) => {
    const answer = answerLabel(name);
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = questionLabels[index];
    description.textContent = answer;
    row.append(term, description);
    reviewList.append(row);
    summary.push(`${questionLabels[index]} ${answer}`);
  });
  const [title, text] = getOrientation();
  const orientationTitle = document.querySelector<HTMLElement>('#orientation-title');
  const orientationText = document.querySelector<HTMLElement>('#orientation-text');
  if (orientationTitle) orientationTitle.textContent = title;
  if (orientationText) orientationText.textContent = text;
  const summaryInput = document.querySelector<HTMLInputElement>('#diagnostic-summary');
  if (summaryInput) summaryInput.value = summary.join('\n');
  if (diagnosticWhatsapp) {
    const message = `Olá, Kauã. Fiz o diagnóstico no site da Lima WebVision.\n\n${summary.join('\n')}\n\nOrientação inicial: ${title}. Quero conversar sobre meu cenário.`;
    diagnosticWhatsapp.href = `https://wa.me/555199309404?text=${encodeURIComponent(message)}`;
  }
  track('diagnostic_complete', {
    site_status: selectedInput('site_status')?.value,
    goal_category: selectedInput('goal_category')?.value,
    source_declared: selectedInput('source_declared')?.value,
  });
  if (moveFocus) {
    const heading = document.querySelector<HTMLElement>('#review-title');
    heading?.setAttribute('tabindex', '-1');
    heading?.focus({ preventScroll: true });
  }
}

function startDiagnostic(entryPoint = 'section') {
  if (!app) return;
  app.dataset.started = 'true';
  if (startButton) startButton.hidden = true;
  if (!diagnosticStarted) {
    diagnosticStarted = true;
    track('diagnostic_start', { entry_point: entryPoint, device_class: deviceClass() });
  }
  showStep(currentStep, false);
}

startButton?.addEventListener('click', () => startDiagnostic('section'));
nextButton?.addEventListener('click', () => {
  const name = answerNames[currentStep];
  const required = currentStep < 4;
  if (required && !selectedInput(name)) {
    if (stepError) stepError.hidden = false;
    steps[currentStep].querySelector<HTMLInputElement>('input')?.focus();
    return;
  }
  track('diagnostic_step_complete', { step_id: name });
  if (currentStep === steps.length - 1) showReview();
  else showStep(currentStep + 1);
});
backButton?.addEventListener('click', () => showStep(currentStep - 1));
document.querySelector('#edit-answers')?.addEventListener('click', () => showStep(0));
document.querySelector('#show-contact')?.addEventListener('click', () => {
  if (!review || !contactFields) return;
  review.hidden = true;
  contactFields.classList.add('is-visible');
  contactFields.querySelector<HTMLInputElement>('input')?.focus();
});

const emailField = document.querySelector<HTMLElement>('#email-field');
const phoneField = document.querySelector<HTMLElement>('#phone-field');
const emailInput = document.querySelector<HTMLInputElement>('#contact-email');
const phoneInput = document.querySelector<HTMLInputElement>('#contact-phone');

function syncChannel(trackChoice = false) {
  const channel = selectedInput('canal_retorno')?.value;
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
  if (trackChoice && channel) track('contact_select', { channel, entry_point: 'diagnostic_form' });
}

form?.querySelectorAll<HTMLInputElement>('input[name="canal_retorno"]').forEach((input) => {
  input.addEventListener('change', () => syncChannel(true));
});
contactFields?.addEventListener('focusin', () => {
  if (!formStarted) {
    formStarted = true;
    track('form_start', { form_id: 'diagnostic' });
  }
});
phoneInput?.addEventListener('input', () => phoneInput.setCustomValidity(''));

function setAttribution() {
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

if (form && app) {
  app.classList.add('diagnostic--enhanced');
  app.dataset.started = 'false';
  contactFields?.classList.remove('is-visible');
  setAttribution();
  syncChannel();
}

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!contactFields?.classList.contains('is-visible')) return;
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
    track('form_submit', { form_id: 'diagnostic', site_status: selectedInput('site_status')?.value });
    form.hidden = true;
    const confirmation = document.querySelector<HTMLElement>('#diagnostic-confirmation');
    const channel = document.querySelector<HTMLElement>('#confirmation-channel');
    if (channel) channel.textContent = selectedInput('canal_retorno')?.value === 'email' ? 'e-mail informado' : 'WhatsApp informado';
    if (confirmation) confirmation.hidden = false;
    document.querySelector<HTMLElement>('#confirmation-title')?.focus({ preventScroll: true });
  } catch (error) {
    track('form_error', { error_class: error instanceof TypeError ? 'network' : 'endpoint', form_id: 'diagnostic' });
    if (status) {
      status.replaceChildren();
      status.append(document.createTextNode('Não foi possível enviar agora. Suas respostas continuam nesta página. Tente novamente ou '));
      const link = document.createElement('a');
      link.href = 'https://wa.me/555199309404?text=Ol%C3%A1%2C%20Kau%C3%A3.%20Tentei%20enviar%20o%20diagn%C3%B3stico%20e%20preciso%20de%20ajuda.';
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
    const entry = link.dataset.contactEntry ?? 'unknown';
    if (entry === 'hero') track('hero_cta_click', { destination: 'diagnostic', device_class: deviceClass() });
    startDiagnostic(entry);
    closeMenu();
  });
});
document.querySelectorAll<HTMLAnchorElement>('[data-whatsapp]').forEach((link) => {
  link.addEventListener('click', () => track('whatsapp_click', { entry_point: link.dataset.entry ?? 'unknown', device_class: deviceClass() }));
});
