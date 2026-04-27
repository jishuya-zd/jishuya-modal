import {
  cloneButtons,
  createDialogKey,
  defaultWarn,
  normalizeCloseArgs,
  normalizeRender,
} from './helpers.js';
import type {
  BaseInstallOptions,
  DialogItem,
  DialogManager,
  DialogManagerConfig,
  DialogOptions,
  DialogStoreListener,
  RuntimeKind,
} from './types.js';

const normalizeConfig = (runtime: RuntimeKind, options?: BaseInstallOptions): DialogManagerConfig => {
  const warn = options?.warn ?? defaultWarn;
  const uiLibrary = options?.uiLibrary ?? 'none';
  const useBuiltinModal = runtime === 'vue3' ? !!options?.useBuiltinModal : false;

  if (runtime === 'vue2' && options?.useBuiltinModal) {
    warn('内置弹窗仅支持 Vue3 PC 端，Vue2 会自动忽略 `useBuiltinModal: true`。');
  }

  return {
    runtime,
    uiLibrary,
    useBuiltinModal,
    fallbackToBuiltin: runtime === 'vue3' ? options?.fallbackToBuiltin !== false : false,
    autoMount: options?.autoMount !== false,
    mountTo: options?.mountTo,
    components: options?.components ?? {},
    adapter: options?.adapter,
    adapters: options?.adapters ?? [],
    warn,
  };
};

export const createDialogManager = (runtime: RuntimeKind): DialogManager => {
  let config = normalizeConfig(runtime);
  let dialogs: DialogItem[] = [];
  const listeners = new Set<DialogStoreListener>();

  const notify = () => {
    const snapshot = dialogs.slice();
    listeners.forEach((listener) => listener(snapshot));
  };

  const addDialog = (options: DialogOptions) => {
    const dialog = {
      title: ' ',
      closable: true,
      mask: true,
      draggable: true,
      ...options,
      key: options.key ?? createDialogKey(),
      visible: true,
      render: normalizeRender(options.render),
      buttons: cloneButtons(options.btns),
    } as DialogItem;

    dialogs = dialogs.concat(dialog);
    notify();
    return dialog;
  };

  const closeDialog = (
    item: DialogItem,
    _index?: number,
    args?: any,
    isNativeClose?: boolean,
  ) => {
    dialogs = dialogs.filter((dialog) => dialog.key !== item.key);
    notify();

    if (!isNativeClose) {
      item.callBack?.(...normalizeCloseArgs(args));
    }
  };

  const closeAll = () => {
    const current = dialogs.slice();
    current.forEach((dialog) => closeDialog(dialog));
  };

  return {
    getConfig: () => config,
    configure: (options?: BaseInstallOptions) => {
      config = normalizeConfig(runtime, options);
      notify();
      return config;
    },
    subscribe: (listener: DialogStoreListener) => {
      listeners.add(listener);
      listener(dialogs.slice());

      return () => {
        listeners.delete(listener);
      };
    },
    getDialogs: () => dialogs.slice(),
    addDialog,
    closeDialog,
    closeAll,
  };
};
