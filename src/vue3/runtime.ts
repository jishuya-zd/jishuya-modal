import type { AppContext } from 'vue';

import { createDialogManager } from '../core/manager.js';
import type { BaseInstallOptions, DialogManager, Vue3DialogAdapter } from '../core/types.js';
import { vue3Adapters, vue3BuiltinAdapter } from './adapters.js';

export const vue3DialogManager: DialogManager = createDialogManager('vue3');

type Vue3RuntimeState = {
  appContext: AppContext | null;
  mountedContainer: HTMLElement | null;
};

export const vue3RuntimeState: Vue3RuntimeState = {
  appContext: null,
  mountedContainer: null,
};

export const configureVue3Runtime = (options?: BaseInstallOptions) => {
  return vue3DialogManager.configure(options);
};

export const getVue3AdapterRegistry = (): Vue3DialogAdapter[] => {
  const config = vue3DialogManager.getConfig();
  const customAdapters = config.adapters.filter(
    (adapter): adapter is Vue3DialogAdapter => adapter.runtime === 'vue3',
  );

  if (config.adapter?.runtime === 'vue3') {
    return [config.adapter as Vue3DialogAdapter, ...customAdapters, ...vue3Adapters];
  }

  return [...customAdapters, ...vue3Adapters];
};

export const resolveVue3AdapterByName = (name?: string | null) => {
  if (!name) {
    return null;
  }

  if (name === vue3BuiltinAdapter.name) {
    return vue3BuiltinAdapter;
  }

  return getVue3AdapterRegistry().find((adapter) => adapter.name === name) ?? null;
};

export const resolveVue3Adapter = () => {
  const config = vue3DialogManager.getConfig();

  if (config.useBuiltinModal) {
    return vue3BuiltinAdapter;
  }

  if (config.adapter?.runtime === 'vue3') {
    return config.adapter as Vue3DialogAdapter;
  }

  if (config.uiLibrary !== 'none') {
    const matched = getVue3AdapterRegistry().find((adapter) => adapter.uiLibrary === config.uiLibrary);
    if (matched) {
      return matched;
    }
  }

  if (config.fallbackToBuiltin) {
    return vue3BuiltinAdapter;
  }

  return getVue3AdapterRegistry()[0] ?? vue3BuiltinAdapter;
};
