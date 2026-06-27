import { CONFIG_DEFAULTS, DEBUG_MODE, LOG_NAME } from './utils/constants';
import type { ModuleConfig, ModuleRuntimeContext } from './types';
import { checkCondition } from './utils/conditions';
import { createAdaptiveIcon, getBubbleCard, getClickTargets } from './utils/dom';
import { createLoadingController } from './loading-controller';

const debug = (msg: string, ...args: unknown[]) => (DEBUG_MODE ? console.log(LOG_NAME, msg, ...args) : null);

const startHandlers = new WeakMap<HTMLElement, EventListener>();

// --- Module init
function main() {
  const runtime = (__bubbleRuntimeContext ?? {}) as Partial<ModuleRuntimeContext>;

  if (!card) {
    debug('Card object not found, skipping...');
    return;
  }

  const cardElement = card;

  const moduleConfig = {...CONFIG_DEFAULTS, ...(runtime.config?.adaptive_loading ?? {}) as ModuleConfig}
  const settingsKey = JSON.stringify(moduleConfig);
  const previousSettingsKey = cardElement.dataset.adaptive_loadingSettings;
  cardElement.dataset.adaptive_loadingSettings = settingsKey;

  if (previousSettingsKey !== settingsKey) {
    debug('State: Loaded', moduleConfig);
  }

  // --- Start module logic

  const bubbleCard = getBubbleCard();
  const clickTargets = getClickTargets(bubbleCard, cardElement);
  const icon = moduleConfig.show_loading_icon ? createAdaptiveIcon(moduleConfig.icon, moduleConfig.icon_placement) : null;
  const loadingController = createLoadingController({
    cardElement,
    bubbleCard,
    moduleConfig,
    icon,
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
    const conditionValue = String(conditionNow);

    if (moduleConfig.start_on_click) {
      loadingController.stop();
    } else {
      if (conditionNow) loadingController.start();
      if (!conditionNow) loadingController.stop();
    }

    cardElement.dataset.adaptive_loadingCondition = conditionValue;
  };

  if (moduleConfig.start_on_click) {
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
