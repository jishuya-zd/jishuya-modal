import { createDialogManager } from '../core/manager.js';
import type { BaseInstallOptions, DialogManager, Vue2DialogAdapter } from '../core/types.js';
import { vue2Adapters } from './adapters.js';

export const vue2DialogManager: DialogManager = createDialogManager('vue2');

type Vue2RuntimeState = {
  VueCtor: any;
  hostVm: any;
};

export const vue2RuntimeState: Vue2RuntimeState = {
  VueCtor: null,
  hostVm: null,
};

export const configureVue2Runtime = (options?: BaseInstallOptions) => {
  return vue2DialogManager.configure(options);
};

export const getVue2AdapterRegistry = (): Vue2DialogAdapter[] => {
  const config = vue2DialogManager.getConfig();
  const customAdapters = config.adapters.filter(
    (adapter): adapter is Vue2DialogAdapter => adapter.runtime === 'vue2',
  );

  if (config.adapter?.runtime === 'vue2') {
    return [config.adapter as Vue2DialogAdapter, ...customAdapters, ...vue2Adapters];
  }

  return [...customAdapters, ...vue2Adapters];
};

export const resolveVue2Adapter = () => {
  const config = vue2DialogManager.getConfig();

  if (config.adapter?.runtime === 'vue2') {
    return config.adapter as Vue2DialogAdapter;
  }

  if (config.uiLibrary !== 'none') {
    const matched = getVue2AdapterRegistry().find((adapter) => adapter.uiLibrary === config.uiLibrary);
    if (matched) {
      return matched;
    }
  }

  return getVue2AdapterRegistry()[0] ?? null;
};
