import { CONFIG_DEFAULTS } from './utils/constants';
import type { ModuleConfig, ModuleRuntimeContext } from './types';
import { checkCondition } from './utils/conditions';
import {
  createAdaptiveIcon,
  createAdaptiveText,
  createAdaptiveWrapper,
  getBubbleCard,
  getClickTargets,
} from './utils/dom';
import { createLoadingController } from './loading-controller';
import { debug } from './utils/debug';

const startHandlers = new WeakMap<HTMLElement, EventListener>();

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

    if (!moduleConfig.start_on_click) card?.removeAttribute('data-adaptive_loading-show');
    if (!moduleConfig.enable_condition) card?.removeAttribute('data-adaptive_loading-condition');
  }

  // --- Start module logic

  const bubbleCard = getBubbleCard();
  const clickTargets = getClickTargets(bubbleCard, cardElement);

  const wrapper = hasConfigChanged && createAdaptiveWrapper();

  const icon = hasConfigChanged && moduleConfig.show_loading_icon
    ? createAdaptiveIcon(wrapper, moduleConfig.icon, {
        placement: moduleConfig.icon_placement,
        scale: moduleConfig.icon_scale,
        animation: moduleConfig.icon_animation,
        style: moduleConfig.icon_style,
      })
    : null;

  const text = hasConfigChanged && !moduleConfig.replace_state && moduleConfig.show_loading_text
    ? createAdaptiveText(wrapper, moduleConfig.text, {
        placement: moduleConfig.text_placement,
        size: moduleConfig.text_size,
        style: moduleConfig.text_style,
      })
    : null;
    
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

  loadingController.restoreActiveState();
  syncLoadingWithCondition();
}

main();
