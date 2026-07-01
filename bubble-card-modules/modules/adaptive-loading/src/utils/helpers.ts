import { MODULE_STORAGE_BUCKET } from './constants';
import { debug } from './debug';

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

const trySerialize = (value: unknown): string | null => {
  try {
    return JSON.stringify(value);
  } catch {
    return null;
  }
};

export const hasConfigChanged = (key: string, config: Record<string, unknown>): boolean => {
  const nextSerialized = trySerialize(config);
  if (nextSerialized === null) return true;

  let bucketRaw: string | null = null;
  try {
    bucketRaw = localStorage.getItem(MODULE_STORAGE_BUCKET);
  } catch {
    return true;
  }

  if (!bucketRaw) return true;

  let parsedBucket: unknown;
  try {
    parsedBucket = JSON.parse(bucketRaw);
  } catch {
    return true;
  }

  if (!parsedBucket || typeof parsedBucket !== 'object' || Array.isArray(parsedBucket)) {
    return true;
  }

  const previousValue = (parsedBucket as Record<string, unknown>)[key];
  if (previousValue === undefined) return true;

  const previousSerialized = typeof previousValue === 'string' ? previousValue : trySerialize(previousValue);
  if (previousSerialized === null) return true;

  return nextSerialized !== previousSerialized;
};

export const saveConfig = (key: string, config: Record<string, unknown>): boolean => {
  const serializedConfig = trySerialize(config);
  if (serializedConfig === null) {
    return false;
  }

  let bucket: Record<string, unknown> = {};
  try {
    const bucketRaw = localStorage.getItem(MODULE_STORAGE_BUCKET);
    if (bucketRaw) {
      const parsed = JSON.parse(bucketRaw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        bucket = parsed as Record<string, unknown>;
      }
    }
  } catch {
    bucket = {};
  }

  bucket[key] = serializedConfig;

  const serializedBucket = trySerialize(bucket);
  if (serializedBucket === null) {
    return false;
  }

  try {
    localStorage.setItem(MODULE_STORAGE_BUCKET, serializedBucket);
    return true;
  } catch {
    return false;
  }
};
