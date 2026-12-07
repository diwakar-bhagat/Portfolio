// Types for the parts of the transitions.dev UI generation runtime this site uses.
type Run = { finished: Promise<Element>; cancel: () => void; element?: Element };
export function generate(el: Element | string, options?: Record<string, unknown>): Run;
export function transform(from: Element, to: Element, options?: Record<string, unknown>): Run;
