export function normalizeText(text: string | null): string {
  return (text ?? '').replace(/\s+/g, ' ').trim();
}

export function ariaLabelOf(el: Element): string {
  return normalizeText(el.getAttribute('aria-label'));
}
