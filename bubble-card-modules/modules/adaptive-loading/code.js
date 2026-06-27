const cfg = this.config?.adaptive_loading || {};

// --- CONFIG DEFAULTS ---
const {
  show_loading_text: showLoadingText = true,
  show_loading_icon: showLoadingIcon = true,
  loading_icon_placement: placement = 'Right',
  loading_icon_size: size = 40,
  loading_timeout: timeoutSec = 8,
  block_clicks_while_loading: blockClicks = true,
} = cfg;

const timeoutMs = timeoutSec * 1000;

if (!card) return;
const bg = card.querySelector('.bubble-background');
const icon = card.querySelector('.bubble-content-container');
const stateEl = card.querySelector('.state');

if (!bg || bg.classList.contains('AddonUniversalLoading')) return;

const targets = [bg, icon].filter(Boolean);
bg.classList.add('AddonUniversalLoading');

let loadingIcon = card.querySelector('.addon-loading-icon');
let active = false;
let observer = null;
let timer = null;
let originalState = stateEl?.innerText || '';

const prevPointerEvents = new Map();
const prevCursor = card.style.cursor || '';

// --- Create loading SVG icon ---
if (!loadingIcon) {
  loadingIcon = document.createElement('div');
  loadingIcon.className = 'addon-loading-icon';
  loadingIcon.style.display = 'none';
  loadingIcon.style.position = 'absolute';
  loadingIcon.style.pointerEvents = 'none';
  loadingIcon.style.zIndex = '9999';
  loadingIcon.style.transition = 'opacity 0.2s';
  loadingIcon.innerHTML = `
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" preserveAspectRatio="xMidYMid">
            ${[...Array(12)]
              .map(
                (_, i) => `
              <g transform="rotate(${i * 30} 50 50)">
                <rect x="48" y="23.5" width="4" height="13" rx="0.78" ry="0.78" fill="#0e1315">
                  <animate attributeName="opacity" values="1;0" keyTimes="0;1" dur="1.27s" begin="${-(i * 0.105)}s" repeatCount="indefinite"/>
                </rect>
              </g>
            `,
              )
              .join('')}
          </svg>
        `;
  card.appendChild(loadingIcon);
}

// --- Loading icon placement ---
const setLoadingPlacement = () => {
  loadingIcon.style.width = loadingIcon.style.height = size + 'px';
  loadingIcon.style.top = '50%';
  if (placement === 'Center') {
    loadingIcon.style.left = '50%';
    loadingIcon.style.right = '';
    loadingIcon.style.transform = 'translate(-50%, -50%)';
  } else if (placement === 'Right') {
    loadingIcon.style.right = '0';
    loadingIcon.style.left = '';
    loadingIcon.style.transform = 'translateY(-50%)';
  } else {
    // Left
    loadingIcon.style.left = '0';
    loadingIcon.style.right = '';
    loadingIcon.style.transform = 'translateY(-50%)';
  }
};

const restoreClicks = () => {
  if (!blockClicks) return;
  targets.forEach((el) => {
    if (prevPointerEvents.has(el)) {
      el.style.pointerEvents = prevPointerEvents.get(el);
      prevPointerEvents.delete(el);
    }
  });
};

// --- STOP LOADING ---
const stopLoading = () => {
  if (!active) return;
  active = false;

  if (observer) {
    observer.disconnect();
    observer = null;
  }
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }

  loadingIcon.style.opacity = '0';
  card.style.cursor = prevCursor;

  if (showLoadingText && stateEl?.innerText === 'Loading..') {
    stateEl.innerText = originalState;
  }

  setTimeout(() => {
    loadingIcon.style.display = 'none';
    restoreClicks();
  }, 200);
};

// --- START LOADING ---
const startLoading = () => {
  if (active) return;
  active = true;

  originalState = stateEl?.innerText || '';

  if (showLoadingIcon) {
    setLoadingPlacement();
    loadingIcon.style.display = 'block';
    loadingIcon.style.opacity = '1';
  }

  if (showLoadingText && stateEl) {
    stateEl.innerText = 'Loading..';
  }

  card.style.cursor = 'wait';
  if (blockClicks) {
    targets.forEach((el) => {
      prevPointerEvents.set(el, el.style.pointerEvents || '');
      el.style.pointerEvents = 'none';
    });
  }

  observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.attributeName === 'class' || m.attributeName === 'style') {
        stopLoading();
        break;
      }
    }
  });
  targets.forEach((el) => observer.observe(el, { attributes: true, attributeFilter: ['class', 'style'] }));

  timer = setTimeout(stopLoading, timeoutMs);
};

targets.forEach((el) => el.addEventListener('mousedown', startLoading));
