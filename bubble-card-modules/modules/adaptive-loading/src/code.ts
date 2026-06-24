interface ModuleRuntimeContext {
  card?: HTMLElement | null;
  config?: Record<string, unknown>;
}

function main() {
  const runtime = globalThis as unknown as ModuleRuntimeContext;
  const card = runtime.card;

  if (!card) {
    return;
  }

  const moduleConfig = (runtime.config?.adaptive_loading ?? {}) as Record<string, unknown>;
  const settingsKey = JSON.stringify(moduleConfig);

  if (card.dataset.adaptive_loadingSettings === settingsKey) {
    return;
  }

  card.dataset.adaptive_loadingSettings = settingsKey;

  // Add your module logic here.
}

main();
