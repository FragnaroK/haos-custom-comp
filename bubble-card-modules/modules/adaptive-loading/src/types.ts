export type Placement = 'left' | 'center' | 'right';

export interface BubbleCard {
  $bg?: HTMLElement | null | undefined;
  $icon?: HTMLElement | null | undefined;
  $state?: HTMLElement | null | undefined;
  $iconWrapper?: HTMLElement | null | undefined;
  $iconState?: HTMLElement | null | undefined;
}


export interface LoadingSettings {
  placement: Placement;
  color: string;
  animation: string;
  animation_speed: string;
  animation_timing: string;
  animation_direction: string;
  style?: string;
}

export interface IconSettings extends LoadingSettings {
  scale: number;
}

export interface TextSettings extends LoadingSettings {
  size: string;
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
  
  replace_icon: boolean;
  icon: string;
  icon_placement: Placement;
  icon_scale: number;
  icon_color: string;
  icon_animation: string;
  icon_animation_speed: string;
  icon_animation_timing: string;
  icon_animation_direction: string;
  icon_style: string;
  
  replace_state: boolean;
  text: string;
  text_placement: Placement;
  text_size: string;
  text_animation: string;
  text_style: string;

  start_on_click: boolean;
  enable_entity: boolean

  enable_timeout: boolean;
  timeout_seconds: number;

  enable_condition: boolean;
  condition_result: any;
}

export interface ModuleRuntimeContext {
  config?: {
    adaptive_loading: Partial<ModuleConfig>;
  };
}