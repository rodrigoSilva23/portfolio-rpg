/** Ref que foca o elemento ao surgir, sem rolar a página até ele (o `autoFocus` rolaria). */
export const focusHere = (element: HTMLElement | null) => element?.focus({ preventScroll: true });
