import {
  capitalize,
  getButtonNodeProps,
  isFunction,
  isProbablyVue2Component,
  normalizeDimension,
  renderFunctionContent,
  toHandlerKey,
  typeOf,
} from '../core/helpers.js';
import type { DialogActionHandler, DialogButton, DialogItem } from '../core/types.js';
import { resolveVue2Adapter, vue2DialogManager } from './runtime.js';

const CONTENT_STYLE = {
  maxHeight: '70vh',
  overflow: 'auto',
};

const createListeners = (item: DialogItem) => {
  const listeners = new Map<string, DialogActionHandler[]>();

  const register = (eventName: string, callback?: DialogActionHandler) => {
    if (!eventName || !isFunction(callback)) {
      return;
    }

    if (!listeners.has(eventName)) {
      listeners.set(eventName, []);
    }

    listeners.get(eventName)?.push(callback);
  };

  if (Array.isArray(item.emit)) {
    item.emit.forEach((eventName) => {
      register(eventName, item[`on${capitalize(eventName)}`]);
    });
  }

  Object.keys(item).forEach((key) => {
    if (!key.startsWith('emit') || key.length <= 4) {
      return;
    }

    const eventName = key.slice(4).replace(/^./, (letter) => letter.toLowerCase());
    register(eventName, item[key]);
  });

  return listeners;
};

export const createVue2DialogHost = (): any => ({
  name: 'JmDialogHostVue2',
  data() {
    return {
      dialogs: vue2DialogManager.getDialogs(),
      stopDialogSubscription: null as null | (() => void),
    };
  },
  created(this: any) {
    this.stopDialogSubscription = vue2DialogManager.subscribe((dialogs) => {
      this.dialogs = dialogs;
    });
  },
  beforeDestroy(this: any) {
    this.stopDialogSubscription?.();
  },
  methods: {
    resolveComponent(this: any, name: string) {
      const components = vue2DialogManager.getConfig().components;
      return components[name] || name;
    },
    async callDialogMethod(this: any, item: DialogItem, methodName: string): Promise<any> {
      const refValue: any = this.$refs[String(item.key)];
      const target: any = Array.isArray(refValue) ? refValue[0] : refValue;

      if (isFunction(target?.[methodName])) {
        return target[methodName]();
      }

      return null;
    },
    async callOptionMethod(this: any, item: DialogItem, methodName: string, args?: any) {
      const target = item[methodName];
      if (!isFunction(target)) {
        return null;
      }

      return target(args);
    },
    async handleNativeClose(this: any, item: DialogItem) {
      const dialogMethodResult = await this.callDialogMethod(item, 'close');
      if (dialogMethodResult === true) {
        return;
      }

      const optionResult = await this.callOptionMethod(item, 'onClose', dialogMethodResult);
      if (optionResult === true) {
        return;
      }

      vue2DialogManager.closeDialog(item, undefined, undefined, true);
    },
    async publishClick(this: any, button: DialogButton, item: DialogItem) {
      try {
        button.loading = true;

        const dialogMethodResult = await this.callDialogMethod(item, button.value);
        if (dialogMethodResult === true) {
          return;
        }

        const optionMethodName = `on${capitalize(button.value)}`;
        const optionResult = await this.callOptionMethod(item, optionMethodName, dialogMethodResult);
        if (optionResult === true) {
          return;
        }

        vue2DialogManager.closeDialog(item, undefined, undefined, true);
      } finally {
        button.loading = false;
      }
    },
    renderButtons(this: any, h: (...args: any[]) => any, item: DialogItem) {
      if (item.buttons === false) {
        return null;
      }

      return h(
        'div',
        {
          staticClass: 'jm-dialog-vue2-footer',
          style: {
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
          },
        },
        item.buttons.map((button) =>
          h(
            'button',
            {
              attrs: {
                type: 'button',
                disabled: button.disabled || button.loading,
              },
              domProps: {
                innerText: button.loading ? `${button.label}...` : button.label,
              },
              on: {
                click: () => this.publishClick(button, item),
              },
            },
          ),
        ),
      );
    },
    renderContent(this: any, h: (...args: any[]) => any, item: DialogItem) {
      if ((typeOf(item.render, 'object') && !isFunction(item.render)) || isProbablyVue2Component(item.render)) {
        const listenerMap = createListeners(item);
        const closePropName = toHandlerKey('close');
        const onMap: Record<string, DialogActionHandler> = {};

        listenerMap.forEach((handlers, eventName) => {
          onMap[eventName] = (...args: any[]) => {
            handlers.forEach((handler) => handler(...args));
          };
        });

        const closeEventName = closePropName.slice(2).replace(/^./, (letter) => letter.toLowerCase());
        const userClose = onMap[closeEventName];
        onMap[closeEventName] = (...args: any[]) => {
          userClose?.(...args);
          vue2DialogManager.closeDialog(item, undefined, args);
        };

        return h(item.render, {
          ref: String(item.key),
          props: item.defaultProps,
          on: onMap,
        });
      }

      if (isFunction(item.render)) {
        return renderFunctionContent(item.render, h, item.defaultProps);
      }

      if (typeOf(item.render, 'string')) {
        return h('div', String(item.render));
      }

      return null;
    },
  },
  render(this: any, h: (...args: any[]) => any) {
    const adapter = resolveVue2Adapter();
    if (!adapter) {
      return h('div');
    }

    return h(
      'div',
      this.dialogs.map((item: DialogItem) => {
        (item as any).__onButtonClick = (button: DialogButton) => this.publishClick(button, item);

        return adapter.render({
          item,
          h,
          content: h(
            'div',
            {
              class: ['jm-dialog-body', item.contentClass],
              style: [CONTENT_STYLE, item.contentStyle],
            },
            [this.renderContent(h, item)],
          ),
          requestClose: () => {
            void this.handleNativeClose(item);
          },
          resolveComponent: this.resolveComponent,
          renderButtons: () => this.renderButtons(h, item),
          normalizeDimension,
        });
      }),
    );
  },
});
