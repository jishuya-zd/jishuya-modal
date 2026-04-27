import type { Vue2InstallOptions } from '../core/types.js';
import { createVue2DialogHost } from './host.js';
import { configureVue2Runtime, vue2RuntimeState } from './runtime.js';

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

export const installJishuyaModalVue2 = (Vue: any, options: Vue2InstallOptions = {}) => {
  configureVue2Runtime(options);
  vue2RuntimeState.VueCtor = Vue;

  const HostComponent = createVue2DialogHost();
  Vue.component('JmDialogHost', HostComponent);

  if (options.autoMount === false || typeof document === 'undefined' || vue2RuntimeState.hostVm) {
    return;
  }

  const mountTarget = resolveMountTarget(options.mountTo);
  if (!mountTarget) {
    return;
  }

  const vm = new Vue({
    render(h: (...args: any[]) => any) {
      return h(HostComponent);
    },
  }).$mount();

  mountTarget.appendChild(vm.$el);
  vue2RuntimeState.hostVm = vm;
};

export const createJishuyaModalVue2 = (options: Vue2InstallOptions = {}) => ({
  install(Vue: any) {
    installJishuyaModalVue2(Vue, options);
  },
});
