import type { AdaptiveLoadingIcon, BubbleCard, ModuleConfig, ModuleState } from './types';

interface LoadingControllerOptions {
  cardElement: HTMLElement;
  bubbleCard: BubbleCard;
  moduleConfig: ModuleConfig;
  icon: AdaptiveLoadingIcon | null;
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

export const createLoadingController = ({ cardElement, bubbleCard, moduleConfig, icon }: LoadingControllerOptions): LoadingController => {
  const state = getOrCreateModuleState(cardElement);

  const syncVisualState = () => {
    cardElement.dataset.adaptive_loadingShow = state.active ? 'true' : 'false';
  };

  const clearLoadingTimeout = () => {
    if (state.timer) {
      clearTimeout(state.timer);
      state.timer = null;
    }

    state.timeoutEndsAt = null;
  };

  const stop = () => {
    if (!state.active) {
      syncVisualState();
      return;
    }

    state.active = false;
    clearLoadingTimeout();
    syncVisualState();

    if (moduleConfig.show_loading_text && bubbleCard.$state?.innerText === moduleConfig.text) {
      bubbleCard.$state.innerText = state.originalState;
    }
  };

  const scheduleLoadingTimeout = () => {
    if (!moduleConfig.enable_timeout) {
      clearLoadingTimeout();
      return;
    }

    const timeoutMs = moduleConfig.timeout_seconds * 1000;
    if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
      clearLoadingTimeout();
      return;
    }

    const deadline = state.timeoutEndsAt ?? Date.now() + timeoutMs;
    const remainingMs = deadline - Date.now();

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
    if (state.active) {
      syncVisualState();
      return;
    }

    state.active = true;
    state.originalState = bubbleCard.$state?.innerText ?? '';

    syncVisualState();

    if (moduleConfig.show_loading_text && bubbleCard.$state) {
      bubbleCard.$state.innerText = moduleConfig.text;
    }

    state.timeoutEndsAt = null;
    scheduleLoadingTimeout();
  };

  const restoreActiveState = () => {
    if (!state.active) {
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