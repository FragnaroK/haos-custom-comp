export type Placement = 'left' | 'center' | 'right';

export interface BubbleCard {
  $bg?: HTMLElement | null | undefined;
  $icon?: HTMLElement | null | undefined;
  $state?: HTMLElement | null | undefined;
}

export interface AdaptiveLoadingIcon {
  $iconWrapper: HTMLElement | null;
  $icon: HTMLElement | null;
}

export interface ModuleState {
  active: boolean;
  timer: ReturnType<typeof setTimeout> | null;
  timeoutEndsAt: number | null;
  originalState: string;
}

export interface ModuleConfig extends Record<string, unknown> {
  show_loading_text: boolean;
  show_loading_icon: boolean;

  block_clicks: boolean;

  icon: string;
  icon_placement: Placement;
  icon_scale: number;
  icon_style: string;

  text: string;
  text_placement: Placement;
  text_size: string;
  text_style: string;

  start_on_click: boolean;

  enable_timeout: boolean;
  timeout_seconds: number;

  enable_condition: boolean;
  condition_result: any;

  enable_custom_animation: boolean;
  custom_animation_name: string;
  custom_animation_style: string;
}

export interface ModuleRuntimeContext {
  config?: {
    adaptive_loading: Partial<ModuleConfig>;
  };
}