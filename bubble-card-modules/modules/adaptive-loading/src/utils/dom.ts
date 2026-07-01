import type { BubbleCard, IconSettings, Placement, TextSettings } from '../types';
import {
  ADAPTIVE_ICON_KEY,
  ADAPTIVE_ICON_STATE_KEY,
  ADAPTIVE_TEXT_KEY,
  CONFIG_DEFAULTS,
  ICON_STATE_CLASSNAME,
  ICON_STYLE_CLASSNAME,
  ICON_WRAPPER_CLASSNAME,
  MODULE_WRAPPER_CLASSNAME,
  PLACEMENT_CLASSES,
  TEXT_STYLE_CLASSNAME,
  TEXT_WRAPPER_CLASSNAME,
} from './constants';
import { debug } from './debug';
import {
  addClass,
  arr2CSSVar,
  ensureCustomStyleBeforeElement,
  hasConfigChanged,
  removeAllClasses,
  saveConfig,
} from './helpers';

const setPlacementClass = (element: HTMLElement, placement: Placement) => {
  element.classList.remove(...PLACEMENT_CLASSES);
  element.classList.add(placement);
};

export const getBubbleCard = (): BubbleCard => ({
  $bg: card?.querySelector('.bubble-background'),
  $icon: card?.querySelector('.bubble-content-container'),
  $state: card?.querySelector('.state'),
  $iconWrapper: card?.querySelector('.bubble-content-container .bubble-icon-container'),
  $iconState: card?.querySelector('.bubble-content-container .bubble-icon'),
});

export const getClickTargets = (bubbleCard: BubbleCard, fallback: HTMLElement): HTMLElement[] => {
  const targets = [bubbleCard.$bg, bubbleCard.$icon].filter((element): element is HTMLElement => Boolean(element));
  return targets.length > 0 ? targets : [fallback];
};

export const createAdaptiveWrapper = (): HTMLElement => {
  debug('Creating adaptive loading wrapper...');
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
  config: Partial<TextSettings>,
): HTMLElement | null => {
  if (!$wrapper) return null;
  const existingTextWrapper = $wrapper.querySelector(`.${TEXT_WRAPPER_CLASSNAME}`) as HTMLElement;
  const existingText = existingTextWrapper?.querySelector('p') as HTMLElement;
  const configChanged = hasConfigChanged(ADAPTIVE_TEXT_KEY, { text, config });
  if (!configChanged && existingText) {
    debug('Adaptive text config is the same, skipping creation...');
    return existingText;
  }

  saveConfig(ADAPTIVE_TEXT_KEY, { text, config });
  const { placement, size, animation, color, style } = config;
  debug('Creating adaptive text in wrapper: ', { $wrapper }, ' and config: ', { text, placement, size, style });

  const setupText = (el: HTMLElement) => {
    if (animation) {
      removeAllClasses(el);
      addClass(el, animation);
    }

    const textVars = arr2CSSVar([`text-color: ${color}`, `text-size: ${size ?? '1.4rem'}`]);

    el.innerText = text;
    el.setAttribute('style', textVars);

    if (!style?.trim()) {
      const previousElementSibling = el.previousElementSibling;
      if (
        previousElementSibling instanceof HTMLStyleElement &&
        previousElementSibling.classList.contains(TEXT_STYLE_CLASSNAME)
      ) {
        previousElementSibling.remove();
      }
      return;
    }

    ensureCustomStyleBeforeElement(el, TEXT_STYLE_CLASSNAME, style);
  };

  if (existingText) {
    setupText(existingText);
    return existingText;
  }

  const $textWrapper = document.createElement('div');
  addClass($textWrapper, TEXT_WRAPPER_CLASSNAME);
  setPlacementClass($textWrapper, placement ?? CONFIG_DEFAULTS.text_placement ?? 'right');

  const $text = document.createElement('p');
  $textWrapper.appendChild($text);
  $wrapper.appendChild($textWrapper);

  setupText($text);

  return $text;
};

export const createAdaptiveIconState = (
  $wrapper: HTMLElement | null | undefined,
  icon: string,
  config: Partial<IconSettings>,
) => {
  if (!$wrapper) return;
  const existingHaIcon = $wrapper.querySelector(`.${ICON_STATE_CLASSNAME}`) as HTMLElement | null;
  const configChanged = hasConfigChanged(ADAPTIVE_ICON_STATE_KEY, { icon, config });
  if (!configChanged && existingHaIcon) {
    debug('Adaptive icon state config is the same, skipping creation...');
    return existingHaIcon;
  }

  saveConfig(ADAPTIVE_ICON_STATE_KEY, { icon, config });
  const { animation, animation_direction, animation_speed, animation_timing, color } = config;
  debug('Creating adaptive icon state in wrapper: ', { $wrapper }, ' and config: ', { icon, animation });

  if (existingHaIcon) return existingHaIcon;

  const haIcon = document.createElement('ha-icon');
  addClass(haIcon, ICON_STATE_CLASSNAME, animation);

  const haIconVars = arr2CSSVar([
    `icon-color: ${color}`,
    `speed: ${animation_speed}`,
    `timing: ${animation_timing}`,
    `direction: ${animation_direction}`,
  ]);

  haIcon.setAttribute('style', haIconVars);
  haIcon.setAttribute('icon', icon);

  $wrapper.appendChild(haIcon);
};

export const createAdaptiveIcon = (
  $wrapper: HTMLElement | undefined | null | false,
  icon: string,
  config: Partial<IconSettings>,
): HTMLElement | null => {
  if (!$wrapper) return null;
  const existingIcon = $wrapper.querySelector(`.${ICON_WRAPPER_CLASSNAME}`) as HTMLElement;
  const existingHaIcon = existingIcon?.querySelector('ha-icon') as HTMLElement;
  const configChanged = hasConfigChanged(ADAPTIVE_ICON_KEY, { icon, config });
  if (!configChanged && existingHaIcon) {
    debug('Adaptive icon config is the same, skipping creation...');
    return existingHaIcon;
  }

  saveConfig(ADAPTIVE_ICON_KEY, { icon, config });
  const { placement, scale, animation, animation_direction, animation_speed, animation_timing, color, style } = config;
  debug('Creating adaptive icon in wrapper: ', { $wrapper }, ' and config: ', { icon, placement, scale, style });

  const setupIcon = (el: HTMLElement) => {
    removeAllClasses(el);
    addClass(el, animation);

    const haIconVars = arr2CSSVar([
      `icon-scale: ${scale ?? 1}`,
      `icon-color: ${color}`,
      `speed: ${animation_speed}`,
      `timing: ${animation_timing}`,
      `direction: ${animation_direction}`,
    ]);

    el.setAttribute('icon', icon);
    el.setAttribute('style', haIconVars);

    if (!style?.trim()) {
      const previousElementSibling = el.previousElementSibling;
      if (
        previousElementSibling instanceof HTMLStyleElement &&
        previousElementSibling.classList.contains(ICON_STYLE_CLASSNAME)
      ) {
        previousElementSibling.remove();
      }
      return;
    }

    ensureCustomStyleBeforeElement(el, ICON_STYLE_CLASSNAME, style);
  };

  if (existingHaIcon) {
    setupIcon(existingHaIcon);
    return existingHaIcon;
  }

  const $icon = document.createElement('div');
  addClass($icon, ICON_WRAPPER_CLASSNAME);
  setPlacementClass($icon, placement ?? CONFIG_DEFAULTS.icon_placement ?? 'right');

  const $haIcon = document.createElement('ha-icon');
  $icon.appendChild($haIcon);
  $wrapper.appendChild($icon);

  setupIcon($haIcon);

  return $icon;
};
