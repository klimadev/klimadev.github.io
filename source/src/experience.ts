import { track } from './analytics';

function initHeroComparison(): void {
  const experience = document.querySelector<HTMLElement>('[data-hero-experience]');
  const comparison = document.querySelector<HTMLElement>('[data-comparison]');
  const afterSite = document.querySelector<HTMLElement>('[data-after-site]');
  const divider = document.querySelector<HTMLElement>('[data-comparison-divider]');
  const range = document.querySelector<HTMLInputElement>('#hero-range');
  const output = document.querySelector<HTMLOutputElement>('#hero-range-output');
  const xrayButton = document.querySelector<HTMLButtonElement>('#hero-xray');
  const annotations = document.querySelector<HTMLElement>('[data-hero-annotations]');
  const note = document.querySelector<HTMLElement>('#hero-interaction-note');

  if (!experience || !comparison || !afterSite || !divider || !range || !output || !xrayButton || !annotations || !note) return;

  comparison.classList.add('enhanced');
  const compact = window.matchMedia('(max-width: 860px)');
  let width = comparison.clientWidth;
  let lastTracked = Number(range.value);

  const setPosition = (value: number): void => {
    if (compact.matches) {
      afterSite.style.clipPath = 'none';
      return;
    }

    const safeValue = Math.min(100, Math.max(0, value));
    afterSite.style.clipPath = `inset(0 0 0 ${safeValue}%)`;
    divider.style.transform = `translateX(${Math.round((width * safeValue) / 100)}px)`;
    output.value = `${safeValue}%`;
  };

  compact.addEventListener('change', () => setPosition(Number(range.value)));

  const stopXray = (): void => {
    xrayButton.setAttribute('aria-pressed', 'false');
    xrayButton.textContent = 'Ver o raciocínio';
    annotations.hidden = true;
    annotations.querySelectorAll<HTMLButtonElement>('button').forEach((button) => button.setAttribute('aria-pressed', 'false'));
  };

  range.addEventListener('input', () => {
    experience.classList.add('is-manual');
    stopXray();
    setPosition(Number(range.value));
    note.textContent = Number(range.value) > 73
      ? 'A página conduz com mensagem, confiança e uma próxima ação clara.'
      : 'Arraste o controle. A mudança vai além da aparência.';
  });

  range.addEventListener('change', () => {
    const value = Number(range.value);
    if (value === lastTracked) return;
    track('hero_comparison_change', { value, direction: value > lastTracked ? 'after' : 'before' });
    lastTracked = value;
  });

  if (typeof ResizeObserver === 'function') {
    new ResizeObserver(() => {
      width = comparison.clientWidth;
      setPosition(Number(range.value));
    }).observe(comparison);
  } else {
    window.addEventListener('resize', () => {
      width = comparison.clientWidth;
      setPosition(Number(range.value));
    }, { passive: true });
  }

  afterSite.addEventListener('animationend', () => {
    if (!experience.classList.contains('is-manual')) setPosition(Number(range.value));
  }, { once: true });

  xrayButton.addEventListener('click', () => {
    const isOpen = xrayButton.getAttribute('aria-pressed') !== 'true';
    xrayButton.setAttribute('aria-pressed', String(isOpen));
    xrayButton.textContent = isOpen ? 'Voltar à comparação' : 'Ver o raciocínio';
    annotations.hidden = !isOpen;
    experience.classList.add('is-manual');
    if (isOpen) {
      range.value = '100';
      setPosition(100);
      note.textContent = 'Escolha uma marcação para entender a decisão por trás dela.';
      track('hero_xray_open');
    } else {
      range.value = '40';
      setPosition(40);
      note.textContent = 'Arraste o controle. A mudança vai além da aparência.';
    }
  });

  annotations.querySelectorAll<HTMLButtonElement>('[data-hero-insight]').forEach((button) => {
    button.addEventListener('click', () => {
      annotations.querySelectorAll<HTMLButtonElement>('[data-hero-insight]').forEach((item) => item.setAttribute('aria-pressed', 'false'));
      button.setAttribute('aria-pressed', 'true');
      note.textContent = button.dataset.heroInsight ?? '';
      track('hero_xray_insight', { insight: button.textContent?.trim() ?? '' });
    });
  });

  setPosition(Number(range.value));
}

function initStudyTabs(): void {
  const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-study-tab]'));
  const panels = Array.from(document.querySelectorAll<HTMLElement>('[data-study-panel]'));
  const container = document.querySelector<HTMLElement>('[data-study-panels]');
  if (!tabs.length || !panels.length || !container) return;

  container.classList.add('enhanced');

  const activate = (name: string, focus = false): void => {
    tabs.forEach((tab) => {
      const active = tab.dataset.studyTab === name;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && focus) tab.focus();
    });
    panels.forEach((panel) => {
      const active = panel.dataset.studyPanel === name;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
    });
    track('study_tab_select', { study: name });
  };

  activate('arquitetura');

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(tab.dataset.studyTab ?? 'arquitetura'));
    tab.addEventListener('keydown', (event) => {
      let nextIndex = index;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = tabs.length - 1;
      else return;
      event.preventDefault();
      activate(tabs[nextIndex].dataset.studyTab ?? '', true);
    });
  });
}

function initStudyStates(): void {
  const projectImages = {
    patio: {
      src: '/images/patio-1280.webp',
      srcset: '/images/patio-640.webp 640w, /images/patio-1280.webp 1280w',
    },
    horizonte: {
      src: '/images/horizonte-1280.webp',
      srcset: '/images/horizonte-640.webp 640w, /images/horizonte-1280.webp 1280w',
    },
  } as const;

  const architectureImage = document.querySelector<HTMLImageElement>('[data-architecture-image]');
  document.querySelectorAll<HTMLButtonElement>('[data-architecture-project]').forEach((button) => {
    button.addEventListener('click', () => {
      const project = button.dataset.architectureProject as keyof typeof projectImages;
      const image = projectImages[project];
      if (!architectureImage || !image) return;
      document.querySelectorAll('[data-architecture-project]').forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      architectureImage.classList.add('is-switching');
      architectureImage.srcset = image.srcset;
      architectureImage.src = image.src;
      architectureImage.alt = button.dataset.alt ?? '';
      document.querySelector<HTMLElement>('[data-architecture-title]')!.textContent = button.dataset.title ?? '';
      document.querySelector<HTMLElement>('[data-architecture-description]')!.textContent = button.dataset.description ?? '';
      architectureImage.addEventListener('load', () => architectureImage.classList.remove('is-switching'), { once: true });
      track('study_example_select', { study: 'arquitetura', project });
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-law-question]').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-law-question]').forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      document.querySelector<HTMLElement>('[data-law-title]')!.textContent = button.dataset.title ?? '';
      document.querySelector<HTMLElement>('[data-law-description]')!.textContent = button.dataset.description ?? '';
      track('study_example_select', { study: 'advocacia', question: button.dataset.lawQuestion ?? '' });
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-fitness-goal]').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-fitness-goal]').forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      document.querySelector<HTMLElement>('[data-fitness-title]')!.textContent = button.dataset.title ?? '';
      document.querySelector<HTMLElement>('[data-fitness-description]')!.textContent = button.dataset.description ?? '';
      track('study_example_select', { study: 'fitness', goal: button.dataset.fitnessGoal ?? '' });
    });
  });
}

function initXrayLab(): void {
  const lab = document.querySelector<HTMLElement>('[data-xray-lab]');
  if (!lab) return;
  const markers = Array.from(lab.querySelectorAll<HTMLButtonElement>('[data-xray-select]'));
  const panels = Array.from(lab.querySelectorAll<HTMLElement>('[data-xray-panel]'));
  const panelContainer = lab.querySelector<HTMLElement>('.xray-panels');
  if (!markers.length || !panels.length || !panelContainer) return;

  panelContainer.classList.add('enhanced');

  const labels: Record<string, string> = {
    strategy: 'Estratégia',
    message: 'Mensagem',
    experience: 'Experiência',
    visibility: 'Visibilidade',
    measurement: 'Medição',
  };
  markers.forEach((marker) => {
    const name = marker.dataset.xraySelect ?? '';
    const label = document.createElement('span');
    label.textContent = labels[name] ?? name;
    marker.append(label);
    marker.setAttribute('aria-label', `Examinar ${label.textContent.toLowerCase()}`);
  });

  const activate = (name: string): void => {
    markers.forEach((marker) => {
      const active = marker.dataset.xraySelect === name;
      marker.classList.toggle('is-active', active);
      marker.setAttribute('aria-pressed', String(active));
    });
    panels.forEach((panel) => {
      const active = panel.dataset.xrayPanel === name;
      panel.classList.toggle('is-active', active);
      panel.hidden = !active;
    });
  };

  markers.forEach((marker) => {
    marker.addEventListener('click', () => {
      const name = marker.dataset.xraySelect ?? 'strategy';
      activate(name);
      track('xray_select', { decision: name });
    });
  });

  activate('strategy');
}

function initArtifacts(): void {
  const dialog = document.querySelector<HTMLDialogElement>('#artifact-dialog');
  const content = document.querySelector<HTMLElement>('#artifact-dialog-content');
  const closeButton = document.querySelector<HTMLButtonElement>('[data-dialog-close]');
  if (!dialog || !content || !closeButton) return;

  document.querySelectorAll<HTMLButtonElement>('[data-artifact]').forEach((button) => {
    button.addEventListener('click', () => {
      const template = document.querySelector<HTMLTemplateElement>(`#${button.dataset.artifact}`);
      if (!template) return;
      content.replaceChildren(template.content.cloneNode(true));
      dialog.showModal();
      track('artifact_open', { artifact: button.dataset.artifact ?? '' });
    });
  });

  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => content.replaceChildren());
}

export function initExperience(): void {
  initHeroComparison();
  initStudyTabs();
  initStudyStates();
  initXrayLab();
  initArtifacts();
}
