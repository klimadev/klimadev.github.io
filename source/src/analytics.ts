export type AnalyticsParameters = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

export function track(event: string, parameters: AnalyticsParameters = {}): void {
  const payload = { event, ...parameters };
  window.dataLayer ??= [];
  window.dataLayer.push(payload);
  window.dispatchEvent(new CustomEvent('limawebvision:analytics', { detail: payload }));
}

export function deviceClass(): 'mobile' | 'desktop' {
  return window.matchMedia('(max-width: 800px)').matches ? 'mobile' : 'desktop';
}
