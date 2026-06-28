import type { ModuleConfig } from "../types";

export const DEBUG_MODE = true;
export const LOG_NAME = 'Bubble Card Module: adaptive_loading - ';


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
    replace_state: true,

    block_clicks: true,
    
    icon: 'mdi:loading',
    icon_placement: 'right',
    icon_scale: 1,
    icon_animation: AnimationsMap.spin,

    text: 'Loading...',
    text_placement: 'right',
    text_size: '1.4rem',

    start_on_click: true,

    enable_timeout: true,
    timeout_seconds: 5,

    enable_condition: false,

    enable_custom_animation: false,
}
