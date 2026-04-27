export { addDialog, closeAll, closeDialog } from './manager-api.js';
export { createVue2DialogHost as JmDialogHost } from './host.js';
export { createJishuyaModalVue2, installJishuyaModalVue2 } from './plugin.js';
export { vue2Adapters } from './adapters.js';
export type {
  DialogButton,
  DialogOptions,
  UiLibrary,
  Vue2DialogAdapter,
  Vue2InstallOptions,
} from '../core/types.js';
