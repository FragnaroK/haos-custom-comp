import { CONFIG_DEFAULTS, ENTITY_ON_STATES, LOADING_CONDITIONAL_SHOW_ATTR, LOADING_SHOW_ATTR } from './utils/constants';
import type { BubbleCard, ModuleConfig, ModuleRuntimeContext } from './types';
import { checkCondition } from './utils/conditions';
import {
  createAdaptiveIcon,
  createAdaptiveIconState,
  createAdaptiveText,
  createAdaptiveWrapper,
  getBubbleCard,
  getClickTargets,
} from './utils/dom';
import { createLoadingController } from './loading-controller';
import { debug } from './utils/debug';

const startHandlers = new WeakMap<HTMLElement, EventListener>();

const setupAdaptiveLoading = (config: ModuleConfig, bubbleCard: BubbleCard) => {
  debug('Setting up module...')
  const wrapper = createAdaptiveWrapper();

  if (!config.replace_icon && config.show_loading_icon) {
    createAdaptiveIcon(wrapper, config.icon, {
      placement: config.icon_placement,
      scale: config.icon_scale,
      color: config.icon_color,
      animation: config.icon_animation,
      animation_speed: config.icon_animation_speed,
      animation_timing: config.icon_animation_timing,
      animation_direction: config.icon_animation_direction,
      style: config.icon_style,
    });
  }

  if (config.replace_icon && config.show_loading_icon) {
    createAdaptiveIconState(bubbleCard.$iconWrapper, config.icon, {
      color: config.icon_color,
      animation: config.icon_animation,
      animation_speed: config.icon_animation_speed,
      animation_timing: config.icon_animation_timing,
      animation_direction: config.icon_animation_direction
    });
  }

  if (!config.replace_state && config.show_loading_text) {
    createAdaptiveText(wrapper, config.text, {
      placement: config.text_placement,
      size: config.text_size,
      animation: config.text_animation,
      style: config.text_style,
    });
  }
};

// --- Module init
function main() {
  const runtime = (__bubbleRuntimeContext ?? {}) as Partial<ModuleRuntimeContext>;

  if (!card) {
    debug('Card object not found, skipping...');
    return;
  }

  const cardElement = card;

  const moduleConfig = { ...CONFIG_DEFAULTS, ...((runtime.config?.adaptive_loading ?? {}) as ModuleConfig) };
  const settingsKey = JSON.stringify(moduleConfig);
  const previousSettingsKey = cardElement.dataset.adaptive_loadingSettings;
  const hasConfigChanged = previousSettingsKey !== settingsKey;
  cardElement.dataset.adaptive_loadingSettings = settingsKey;

  if (hasConfigChanged) {
    debug('State: Loaded', moduleConfig);

    if (!moduleConfig.start_on_click) card?.removeAttribute(LOADING_SHOW_ATTR);
    if (!moduleConfig.enable_condition) card?.removeAttribute(LOADING_CONDITIONAL_SHOW_ATTR);
  }

  // --- Start module logic

  const bubbleCard = getBubbleCard();
  const clickTargets = getClickTargets(bubbleCard, cardElement);

  if (hasConfigChanged) setupAdaptiveLoading(moduleConfig, bubbleCard);

  const loadingController = createLoadingController({
    cardElement,
    bubbleCard,
    moduleConfig,
  });

  const evaluateLoadingCondition = (): boolean => {
    if (!moduleConfig.enable_condition) return false;
    return checkCondition(moduleConfig.condition_result);
  };

  const syncLoadingWithCondition = () => {
    if (!moduleConfig.enable_condition) {
      return;
    }

    const conditionNow = evaluateLoadingCondition();
    const nextConditionValue = String(conditionNow);
    const previousConditionValue = cardElement.dataset.adaptive_loadingCondition;
    if (previousConditionValue === nextConditionValue) return;

    if (moduleConfig.start_on_click && conditionNow) {
      loadingController.stop();
    }

    if (!moduleConfig.start_on_click) {
      if (conditionNow) loadingController.start();
      if (!conditionNow) loadingController.stop();
    }

    cardElement.dataset.adaptive_loadingCondition = nextConditionValue;
  };

  if (moduleConfig.start_on_click && hasConfigChanged) {
    clickTargets.forEach((el: HTMLElement) => {
      const previousHandler = startHandlers.get(el);
      if (previousHandler) {
        el.removeEventListener('mousedown', previousHandler);
        el.removeEventListener('pointerdown', previousHandler);
        el.removeEventListener('touchstart', previousHandler);
      }

      const nextHandler: EventListener = () => {
        loadingController.start();
      };

      startHandlers.set(el, nextHandler);
      el.addEventListener('pointerdown', nextHandler);
      el.addEventListener('mousedown', nextHandler);
      el.addEventListener('touchstart', nextHandler, { passive: true });
    });
  }

  const syncLoadingWithEntity = () => {
    if (!moduleConfig.enable_entity) return;

    const entity = __bubbleRuntimeContext?.config?.entity;
    if (!entity) return;

    const state = hass?.states?.[entity]?.state;
    if (!state) return;

    if (ENTITY_ON_STATES.includes(`${state}`.toLocaleLowerCase())) loadingController.start();
    else loadingController.stop();
  };

  loadingController.restoreActiveState();

  if (!moduleConfig.enable_entity) {
    syncLoadingWithCondition();
    return;
  }

  syncLoadingWithEntity();
}

main();
