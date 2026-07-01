import { debug } from "./debug";

type ClassPrimitive = string | number | null | undefined | false;
type ClassDict = Record<string, unknown>;
type ClassInput = ClassPrimitive | ClassDict | ClassInput[];

export const tokenize = (value: string): string[] =>
  value
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean);

export const cx = (...args: ClassInput[]): string[] => {
  const out = new Set<string>();

  const visit = (arg: ClassInput): void => {
    if (!arg) return;

    if (typeof arg === 'string' || typeof arg === 'number') {
      tokenize(String(arg)).forEach((token) => out.add(token));
      return;
    }

    if (Array.isArray(arg)) {
      arg.forEach((item) => visit(item));
      return;
    }

    Object.entries(arg as ClassDict).forEach(([className, enabled]) => {
      if (!enabled) return;
      tokenize(className).forEach((token) => out.add(token));
    });
  };

  args.forEach((arg) => visit(arg));
  return [...out];
};

export const addClass = (el: HTMLElement, ...classnames: ClassInput[]) => {
  const tokens = cx(...classnames);
  if (tokens.length) {
    el.classList.add(...tokens);
  }
};

export const removeClass = (el: HTMLElement, ...classnames: ClassInput[]) => {
  const tokens = cx(...classnames);
  if (tokens.length) {
    el.classList.remove(...tokens);
  }
};

export const removeAllClasses = (el: HTMLElement) => {
  if (!el.classList.length) {
    return;
  }

  el.classList.remove(...Array.from(el.classList));
};

export const toggleClass = (el: HTMLElement, force: boolean | undefined, ...classnames: ClassInput[]) => {
  const tokens = cx(...classnames);
  if (!tokens.length) {
    return;
  }

  tokens.forEach((token) => {
    if (force === undefined) {
      el.classList.toggle(token);
      return;
    }

    el.classList.toggle(token, force);
  });
};

export const arr2CSSVar = (arr: string[]): string =>
  arr
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const separatorIndex = entry.indexOf(':');
      if (separatorIndex < 0) {
        return '';
      }

      const rawName = entry.slice(0, separatorIndex).trim();
      const value = entry.slice(separatorIndex + 1).trim();
      if (!rawName || !value) {
        return '';
      }

      const name = rawName.startsWith('--') ? rawName : `--${rawName}`;
      return `${name}: ${value};`;
    })
    .filter(Boolean)
    .join(' ');

export const ensureCustomStyleBeforeElement = (el: HTMLElement, className: string, style: string) => {
  const normalized = style.replace(/<br\s*\/?>/gi, '\n').trim();
  if (!normalized) return;

  const parent = el.parentElement;
  if (!parent) {
    debug('Cannot insert style block, element has no parent:', el, className);
    return;
  }

  const previousElementSibling = el.previousElementSibling;
  const existingStyle =
    previousElementSibling instanceof HTMLStyleElement && previousElementSibling.classList.contains(className)
      ? previousElementSibling
      : null;

  if (existingStyle) {
    if ((existingStyle.textContent ?? '') !== normalized) {
      existingStyle.textContent = normalized;
    }
    return;
  }

  const styleBlock = document.createElement('style');
  addClass(styleBlock, className);
  styleBlock.textContent = normalized;
  debug('Adding styles to element: ', el, styleBlock, className, normalized);
  parent.insertBefore(styleBlock, el);
};