import type { BubbleCard, ModuleConfig, ModuleState } from './types';
import { ICON_STATE_CLASSNAME, TEXT_STATE_CLASSNAME } from './utils/constants';
import { debug } from './utils/debug';
import { toggleClass } from './utils/helpers';

interface LoadingControllerOptions {
  cardElement: HTMLElement;
  bubbleCard: BubbleCard;
  moduleConfig: ModuleConfig;
}

interface LoadingController {
  state: ModuleState;
  start: () => void;
  stop: () => void;
  syncVisualState: () => void;
  restoreActiveState: () => void;
}

const runtimeState = new WeakMap<HTMLElement, ModuleState>();

const getOrCreateModuleState = (cardElement: HTMLElement): ModuleState => {
  const existing = runtimeState.get(cardElement);
  if (existing) {
    return existing;
  }

  const created: ModuleState = {
    active: false,
    timer: null,
    timeoutEndsAt: null,
    originalState: '',
  };

  runtimeState.set(cardElement, created);
  return created;
};

export const createLoadingController = ({
  cardElement,
  bubbleCard,
  moduleConfig,
}: LoadingControllerOptions): LoadingController => {
  const state = getOrCreateModuleState(cardElement);
  debug('State value: ', state);

  const syncTextState = () => {
    if (!moduleConfig.show_loading_text || !moduleConfig.replace_state || !bubbleCard.$state) return;
    debug('Replacing card state...');

    const entity = __bubbleRuntimeContext?.config?.entity;
    debug('Card entity value: ', entity);
    if (!entity) return;

    if (state.active) state.originalState = hass.states[entity]?.state ?? bubbleCard.$state?.innerText ?? '';

    const newStateText = state.active ? moduleConfig.text : (hass.states[entity]?.state ?? state.originalState);
    debug('Setting card state text to: ', newStateText);
    bubbleCard.$state.innerText = newStateText;
    toggleClass(bubbleCard.$state, state.active, TEXT_STATE_CLASSNAME);
  };

  const syncVisualState = () => {
    const previousValue = cardElement.dataset.adaptive_loadingShow ?? '(unset)';
    const nextValue = state.active ? 'true' : 'false';

    debug('Visual state value [prev, next]: ', previousValue, nextValue);
    if (previousValue === nextValue) return;

    if (moduleConfig.start_on_click || moduleConfig.enable_entity) cardElement.dataset.adaptive_loadingShow = nextValue;

    syncTextState();
  };

  const clearLoadingTimeout = () => {
    if (state.timer) {
      clearTimeout(state.timer);
      state.timer = null;
      debug('Timeout cleared!');
    }

    state.timeoutEndsAt = null;
  };

  const stop = () => {
    debug('Stopping loading...');
    if (!state.active) {
      syncVisualState();
      return;
    }

    state.active = false;
    clearLoadingTimeout();
    syncVisualState();
  };

  const scheduleLoadingTimeout = () => {
    if (!moduleConfig.enable_timeout) {
      clearLoadingTimeout();
      return;
    }

    debug('Starting loading timer');
    const timeoutMs = moduleConfig.timeout_seconds * 1000;
    if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
      clearLoadingTimeout();
      return;
    }

    const deadline = state.timeoutEndsAt ?? Date.now() + timeoutMs;
    const remainingMs = deadline - Date.now();
    debug('Deadline: ', deadline, ' - Remaining: ', remainingMs);

    state.timeoutEndsAt = deadline;

    if (state.timer) {
      clearTimeout(state.timer);
      state.timer = null;
    }

    if (remainingMs <= 0) {
      stop();
      return;
    }

    state.timer = setTimeout(stop, remainingMs);
  };

  const start = () => {
    debug('Starting loading...');
    if (state.active) {
      syncVisualState();
      debug('Loading is already active, skipping...');
      return;
    }

    state.active = true;
    syncVisualState();

    state.timeoutEndsAt = null;
    scheduleLoadingTimeout();
  };

  const restoreActiveState = () => {
    debug('Restoring active state...');
    if (!state.active) {
      debug('Loading state is not active, skipping...');
      return;
    }

    syncVisualState();
    scheduleLoadingTimeout();
  };

  return {
    state,
    start,
    stop,
    syncVisualState,
    restoreActiveState,
  };
};
