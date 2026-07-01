import type { ModuleConfig, Placement } from '../types';

export const DEBUG_MODE = false;
export const LOG_NAME = 'Bubble Card Module: adaptive_loading - ';

export const MODULE_STORAGE_BUCKET = 'bcm-adaptive-loading-config';
export const ADAPTIVE_ICON_KEY = 'adaptive_icon';
export const ADAPTIVE_TEXT_KEY = 'adaptive_text';
export const ADAPTIVE_ICON_STATE_KEY = 'adaptive_icon_state';

export const MODULE_WRAPPER_CLASSNAME = 'bcm-adaptive-loading-wrapper';
export const ICON_WRAPPER_CLASSNAME = 'bcm-adaptive-loading-icon';
export const ICON_STYLE_CLASSNAME = 'bcm-adaptive-loading-icon-style';
export const ICON_STATE_CLASSNAME = 'bcm-adaptive-loading-icon-state';
export const TEXT_WRAPPER_CLASSNAME = 'bcm-adaptive-loading-text';
export const TEXT_STYLE_CLASSNAME = 'bcm-adaptive-loading-text-style';
export const TEXT_STATE_CLASSNAME = 'bcm-adaptive-loading-state';
export const PLACEMENT_CLASSES: Placement[] = ['left', 'center', 'right'];

export const LOADING_SHOW_ATTR = 'data-adaptive_loading-show';
export const LOADING_CONDITIONAL_SHOW_ATTR = 'data-adaptive_loading-condition';

export const ENTITY_ON_STATES = ['on', 'open', 'detected', 'locked', 'enabled'];
export const ENTITY_OFF_STATES = ['off', 'closed', 'clear', 'unlocked', 'disabled'];

export const AnimationsMap = {
  spin: 'adaptive-loading-animation_spin',
  spinReverse: 'adaptive-loading-animation_spin-reverse',
  pulse: 'adaptive-loading-animation_pulse',
  bounce: 'adaptive-loading-animation_bounce',
  breathing: 'adaptive-loading-animation_breathing',
  blink: 'adaptive-loading-animation_blink',
  fadeInOut: 'adaptive-loading-animation_fade-in-out',
  wobble: 'adaptive-loading-animation_wobble',
  swing: 'adaptive-loading-animation_swing',
  shake: 'adaptive-loading-animation_shake',
  jelly: 'adaptive-loading-animation_jelly',
  flip: 'adaptive-loading-animation_flip',
  zoom: 'adaptive-loading-animation_zoom',
  heartbeat: 'adaptive-loading-animation_heartbeat',
  orbit: 'adaptive-loading-animation_orbit',
  roll: 'adaptive-loading-animation_roll',
  pop: 'adaptive-loading-animation_pop',
  glow: 'adaptive-loading-animation_glow',
  float: 'adaptive-loading-animation_float',
} as const;

export const CONFIG_DEFAULTS: Partial<ModuleConfig> = {
  show_loading_icon: true,
  show_loading_text: true,

  block_clicks: true,

  replace_icon: true,
  icon: 'mdi:loading',
  icon_placement: 'right',
  icon_scale: 1,
  icon_color: '',
  icon_animation: AnimationsMap.spin,
  icon_animation_speed: '.25s',
  icon_animation_timing: 'ease-in-out',
  icon_animation_direction: 'normal',

  replace_state: true,
  text: 'Loading...',
  text_placement: 'right',
  text_size: '1.4rem',
  text_animation: AnimationsMap.blink,

  start_on_click: true,
  enable_entity: false,

  enable_timeout: true,
  timeout_seconds: 5,

  enable_condition: false,

  enable_custom_animation: false,
};
