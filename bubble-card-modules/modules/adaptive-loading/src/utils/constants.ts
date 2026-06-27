import type { ModuleConfig } from "../types";

export const DEBUG_MODE = true;
export const LOG_NAME = 'Bubble Card Module: adaptive_loading - ';

export const CONFIG_DEFAULTS: Partial<ModuleConfig> = {
    show_loading_icon: true,
    show_loading_text: false,

    block_clicks: true,
    
    icon: 'mdi:loading',
    icon_placement: 'right',
    icon_scale: 1,

    text: 'Loading...',
    text_placement: 'right',
    text_size: '1.6rem',

    start_on_click: true,

    enable_timeout: true,
    timeout_seconds: 5,

    enable_condition: false,

    enable_custom_animation: false,
}