import type { AdaptiveLoadingIcon, BubbleCard, Placement } from '../types';

const WRAPPER_CLASSNAME = 'bcm-adaptive-loading-icon';
const PLACEMENT_CLASSES: Placement[] = ['left', 'center', 'right'];

const setPlacementClass = (element: HTMLElement, placement: Placement) => {
  element.classList.remove(...PLACEMENT_CLASSES);
  element.classList.add(placement);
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

export const createAdaptiveIcon = (icon: string, placement: Placement): AdaptiveLoadingIcon => {
  const existingIcon = card?.querySelector(`.${WRAPPER_CLASSNAME}`);
  if (existingIcon) {
    setPlacementClass(existingIcon as HTMLElement, placement);

    const existingHaIcon = existingIcon.querySelector('ha-icon');
    if (existingHaIcon) {
      existingHaIcon.setAttribute('icon', icon);
    }

    return {
      $iconWrapper: existingIcon as HTMLElement,
      $icon: existingHaIcon as HTMLElement,
    };
  }

  const $iconWrapper = document.createElement('div');
  $iconWrapper.classList.add(WRAPPER_CLASSNAME, placement);

  const $icon = document.createElement('ha-icon');
  $icon.setAttribute('icon', icon);
  $icon.classList.add('adaptive-loading_spin');

  $iconWrapper.appendChild($icon);
  card?.appendChild($iconWrapper);

  return {
    $iconWrapper,
    $icon,
  };
};