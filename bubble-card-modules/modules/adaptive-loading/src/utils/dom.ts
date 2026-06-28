import type { BubbleCard, IconSettings, Placement, TextSettings } from '../types';
import { CONFIG_DEFAULTS } from './constants';
import { debug } from './debug';

const MODULE_WRAPPER_CLASSNAME = 'bcm-adaptive-loading-wrapper';
const ICON_WRAPPER_CLASSNAME = 'bcm-adaptive-loading-icon';
const TEXT_WRAPPER_CLASSNAME = 'bcm-adaptive-loading-text';
const PLACEMENT_CLASSES: Placement[] = ['left', 'center', 'right'];
const TEXT_STYLE_CLASSNAME = 'bcm-adaptive-loading-text-style';
const ICON_STYLE_CLASSNAME = 'bcm-adaptive-loading-icon-style';

type ClassPrimitive = string | number | null | undefined | false;
type ClassDict = Record<string, unknown>;
type ClassInput = ClassPrimitive | ClassDict | ClassInput[];

const tokenize = (value: string): string[] =>
  value
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean);

const cx = (...args: ClassInput[]): string[] => {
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

const addClass = (el: HTMLElement, ...classnames: ClassInput[]) => {
  const tokens = cx(...classnames);
  if (tokens.length) {
    el.classList.add(...tokens);
  }
};

const removeClass = (el: HTMLElement, ...classnames: ClassInput[]) => {
  const tokens = cx(...classnames);
  if (tokens.length) {
    el.classList.remove(...tokens);
  }
};

const setPlacementClass = (element: HTMLElement, placement: Placement) => {
  element.classList.remove(...PLACEMENT_CLASSES);
  element.classList.add(placement);
};

const ensureCustomStyleBeforeElement = (el: HTMLElement, className: string, style: string) => {
  const trimmed = style.trim();
  if (!trimmed) return;

  const previousElementSibling = el.previousElementSibling;
  const existingStyle =
    previousElementSibling instanceof HTMLStyleElement && previousElementSibling.classList.contains(className)
      ? previousElementSibling
      : null;

  if (existingStyle) {
    if (existingStyle.innerText !== trimmed) {
      existingStyle.innerText = trimmed;
    }
    return;
  }

  const styleBlock = document.createElement('style');
  addClass(styleBlock, className);
  styleBlock.innerText = trimmed;
  el.before(styleBlock);
};

export const getBubbleCard = (): BubbleCard => ({
  $bg: card?.querySelector('.bubble-background'),
  $icon: card?.querySelector('.bubble-content-container'),
  $state: card?.querySelector('.state'),
});

export const getClickTargets = (bubbleCard: BubbleCard, fallback: HTMLElement): HTMLElement[] => {
  const targets = [bubbleCard.$bg, bubbleCard.$icon].filter((element): element is HTMLElement => Boolean(element));
  return targets.length > 0 ? targets : [fallback];
};

export const createAdaptiveWrapper = (): HTMLElement => {
  debug('Creating adaptive loading wrapper...')
  const existingWrapper = card?.querySelector(`.${MODULE_WRAPPER_CLASSNAME}`);
  if (existingWrapper) return existingWrapper as HTMLElement;

  const wrapper = document.createElement('div');
  addClass(wrapper, MODULE_WRAPPER_CLASSNAME);

  card?.appendChild(wrapper);

  return wrapper;
};

export const createAdaptiveText = (
  $wrapper: HTMLElement | undefined | null | false,
  text: string,
  { placement, size, style }: Partial<TextSettings>,
): HTMLElement | null => {
  if (!$wrapper) return null;
  debug('Creating adaptive text in wrapper: ', { $wrapper }, ' and config: ', { text, placement, size, style });

  const setupText = (el: HTMLElement) => {
    // TODO: Implement custom animation class

    el.innerText = text;
    el.setAttribute('style', `--text-size: ${size ?? '1.6rem'}`);

    if (!style?.trim()) {
      const previousElementSibling = el.previousElementSibling;
      if (previousElementSibling instanceof HTMLStyleElement && previousElementSibling.classList.contains(TEXT_STYLE_CLASSNAME)) {
        previousElementSibling.remove();
      }
      return;
    }

    ensureCustomStyleBeforeElement(el, TEXT_STYLE_CLASSNAME, style);
  };

  const existingTextWrapper = $wrapper.querySelector(`.${TEXT_WRAPPER_CLASSNAME}`) as HTMLElement;
  const existingText = existingTextWrapper?.querySelector('p') as HTMLElement;
  if (existingText) {
    setupText(existingText);
    return existingText;
  }

  const $textWrapper = document.createElement('div');
  addClass($textWrapper, TEXT_WRAPPER_CLASSNAME);
  setPlacementClass($textWrapper, placement ?? CONFIG_DEFAULTS.text_placement ?? 'right');


  const $text = document.createElement('p');
  setupText($text);

  $textWrapper.appendChild($text);
  $wrapper.appendChild($textWrapper);

  return $text;
};

export const createAdaptiveIcon = (
  $wrapper: HTMLElement | undefined | null | false,
  icon: string,
  { placement, scale, animation, style }: Partial<IconSettings>,
): HTMLElement | null => {
  if (!$wrapper) return null;
  debug('Creating adaptive icon in wrapper: ', { $wrapper }, ' and config: ', { icon, placement, scale, style });

  const setupIcon = (el: HTMLElement) => {
    removeClass(el, animation);
    addClass(el, animation);

    el.setAttribute('icon', icon);
    el.setAttribute('style', `--icon-scale: ${scale ?? 1}`);

    if (!style?.trim()) {
      const previousElementSibling = el.previousElementSibling;
      if (previousElementSibling instanceof HTMLStyleElement && previousElementSibling.classList.contains(ICON_STYLE_CLASSNAME)) {
        previousElementSibling.remove();
      }
      return;
    }

    ensureCustomStyleBeforeElement(el, ICON_STYLE_CLASSNAME, style);
  };

  const existingIcon = $wrapper.querySelector(`.${ICON_WRAPPER_CLASSNAME}`) as HTMLElement;
  const existingHaIcon = existingIcon?.querySelector('ha-icon') as HTMLElement;
  if (existingHaIcon) {
    setupIcon(existingHaIcon);
    return existingHaIcon;
  }

  const $icon = document.createElement('div');
  addClass($icon, ICON_WRAPPER_CLASSNAME);
  setPlacementClass($icon, placement ?? CONFIG_DEFAULTS.icon_placement ?? 'right');


  const $haIcon = document.createElement('ha-icon');
  setupIcon($haIcon);

  $icon.appendChild($haIcon);
  $wrapper.appendChild($icon);

  return $icon;
};
