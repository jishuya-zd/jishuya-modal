import { createVNode, render } from 'vue';
import type { App, Plugin } from 'vue';

import type { Vue3InstallOptions } from '../core/types.js';
import { JmDialogHostVue3 } from './host.js';
import { configureVue3Runtime, vue3RuntimeState } from './runtime.js';

const resolveMountTarget = (mountTo?: string | HTMLElement) => {
  if (typeof document === 'undefined') {
    return null;
  }

  if (mountTo instanceof HTMLElement) {
    return mountTo;
  }

  if (typeof mountTo === 'string' && mountTo.trim()) {
    return document.querySelector(mountTo);
  }

  return document.body;
};

export const installJishuyaModalVue3 = (app: App, options: Vue3InstallOptions = {}) => {
  configureVue3Runtime(options);
  vue3RuntimeState.appContext = app._context;

  app.component('JmDialogHost', JmDialogHostVue3);

  if (options.autoMount === false || typeof document === 'undefined' || vue3RuntimeState.mountedContainer) {
    return;
  }

  const mountTarget = resolveMountTarget(options.mountTo);
  if (!mountTarget) {
    return;
  }

  const container = document.createElement('div');
  container.setAttribute('data-jishuya-modal-vue3-root', '');
  mountTarget.appendChild(container);

  const vnode = createVNode(JmDialogHostVue3);
  vnode.appContext = app._context;
  render(vnode, container);
  vue3RuntimeState.mountedContainer = container;
};

export const createJishuyaModalVue3 = (options: Vue3InstallOptions = {}): Plugin => ({
  install(app) {
    installJishuyaModalVue3(app, options);
  },
});
