type Run = { finished: Promise<Element>; cancel: () => void };
export function generate(el: Element, options?: Record<string, unknown>): Run;
