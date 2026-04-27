import {
  Teleport,
  defineComponent,
  getCurrentInstance,
  h,
  onBeforeUnmount,
  shallowRef,
} from 'vue';

import {
  capitalize,
  getButtonNodeProps,
  isFunction,
  normalizeDimension,
  renderFunctionContent,
  toHandlerKey,
  typeOf,
} from '../core/helpers.js';
import type { DialogActionHandler, DialogButton, DialogItem, Vue3DialogAdapter } from '../core/types.js';
import { resolveVue3Adapter, resolveVue3AdapterByName, vue3DialogManager } from './runtime.js';
import { ensureVue3DialogBaseStyles } from './styles.js';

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

const invokeHandler = async (handler?: DialogActionHandler, ...args: any[]) => {
  if (!isFunction(handler)) {
    return null;
  }

  return handler(...args);
};

export const JmDialogHostVue3 = defineComponent({
  name: 'JmDialogHostVue3',
  setup() {
    ensureVue3DialogBaseStyles();

    const instance = getCurrentInstance();
    const dialogRefs: Record<string | number, any> = {};
    const dialogs = shallowRef<DialogItem[]>(vue3DialogManager.getDialogs());
    const dragOffsets = shallowRef<Record<string | number, { x: number; y: number }>>({});
    const activeDrag = shallowRef<{
      key: string | number;
      startX: number;
      startY: number;
      originX: number;
      originY: number;
    } | null>(null);

    const isDesktopPointer = () => {
      if (typeof window === 'undefined' || !window.matchMedia) {
        return true;
      }

      return window.matchMedia('(pointer: fine)').matches;
    };

    const stop = vue3DialogManager.subscribe((value) => {
      dialogs.value = value;
    });

    const stopDragging = () => {
      activeDrag.value = null;

      if (typeof window === 'undefined') {
        return;
      }

      window.removeEventListener('mousemove', handleDragMove);
      window.removeEventListener('mouseup', stopDragging);
    };

    const handleDragMove = (event: MouseEvent) => {
      const dragState = activeDrag.value;
      if (!dragState) {
        return;
      }

      const nextX = dragState.originX + event.clientX - dragState.startX;
      const nextY = dragState.originY + event.clientY - dragState.startY;

      dragOffsets.value = {
        ...dragOffsets.value,
        [dragState.key]: {
          x: nextX,
          y: nextY,
        },
      };
    };

    onBeforeUnmount(() => {
      stop();
      stopDragging();
    });

    const resolveComponent = (name: string) => {
      const configComponents = vue3DialogManager.getConfig().components;
      if (configComponents[name]) {
        return configComponents[name];
      }

      return instance?.appContext.components[name] ?? null;
    };

    const setDialogRef = (key: string | number, target: any) => {
      if (target) {
        dialogRefs[key] = target;
        return;
      }

      delete dialogRefs[key];
    };

    const callDialogMethod = async (item: DialogItem, methodName: string) => {
      const refValue = dialogRefs[item.key];
      if (isFunction(refValue?.[methodName])) {
        return refValue[methodName]();
      }

      return null;
    };

    const callOptionMethod = async (item: DialogItem, methodName: string, args?: any) => {
      return invokeHandler(item[methodName], args);
    };

    const handleNativeClose = async (item: DialogItem) => {
      const dialogMethodResult = await callDialogMethod(item, 'close');
      if (dialogMethodResult === true) {
        return;
      }

      const optionResult = await callOptionMethod(item, 'onClose', dialogMethodResult);
      if (optionResult === true) {
        return;
      }

      vue3DialogManager.closeDialog(item, undefined, undefined, true);
    };

    const publishClick = async (button: DialogButton, item: DialogItem) => {
      try {
        button.loading = true;

        const dialogMethodResult = await callDialogMethod(item, button.value);
        if (dialogMethodResult === true) {
          return;
        }

        const optionMethodName = `on${capitalize(button.value)}`;
        const optionResult = await callOptionMethod(item, optionMethodName, dialogMethodResult);
        if (optionResult === true) {
          return;
        }

        vue3DialogManager.closeDialog(item, undefined, undefined, true);
      } finally {
        button.loading = false;
      }
    };

    const beginBuiltinDrag = (item: DialogItem, event: MouseEvent) => {
      if (!isDesktopPointer() || item.draggable === false || item.type === 'drawer') {
        return;
      }

      if (event.button !== 0) {
        return;
      }

      event.preventDefault();

      const currentOffset = dragOffsets.value[item.key] ?? { x: 0, y: 0 };
      activeDrag.value = {
        key: item.key,
        startX: event.clientX,
        startY: event.clientY,
        originX: currentOffset.x,
        originY: currentOffset.y,
      };

      if (typeof window === 'undefined') {
        return;
      }

      window.addEventListener('mousemove', handleDragMove);
      window.addEventListener('mouseup', stopDragging);
    };

    const renderContent = (item: DialogItem) => {
      if (typeOf(item.render, 'object') && !isFunction(item.render)) {
        const listenerMap = createListeners(item);
        const closePropName = toHandlerKey('close');
        const listenerProps: Record<string, DialogActionHandler> = {};

        listenerMap.forEach((handlers, eventName) => {
          listenerProps[toHandlerKey(eventName)] = (...args: any[]) => {
            handlers.forEach((handler) => handler(...args));
          };
        });

        const userClose = listenerProps[closePropName];
        listenerProps[closePropName] = (...args: any[]) => {
          userClose?.(...args);
          vue3DialogManager.closeDialog(item, undefined, args);
        };

        return h(item.render, {
          ref: (target: any) => setDialogRef(item.key, target),
          ...item.defaultProps,
          ...listenerProps,
        });
      }

      if (isFunction(item.render)) {
        return renderFunctionContent(item.render, h, item.defaultProps);
      }

      if (typeOf(item.render, 'string')) {
        return h('div', item.render as string);
      }

      return null;
    };

    const renderButtons = (item: DialogItem) => {
      if (item.buttons === false) {
        return null;
      }

      return h(
        'div',
        {
          class: 'jm-dialog-plain__footer',
        },
        item.buttons.map((button) =>
          h(
            'button',
            {
              ...getButtonNodeProps(button),
              type: 'button',
              class: [
                'jm-dialog-plain__button',
                button.type === 'primary' ? 'is-primary' : '',
                button.status === 'danger' || button.type === 'danger' ? 'is-danger' : '',
              ],
              disabled: button.disabled || button.loading,
              onClick: () => publishClick(button, item),
            },
            button.loading ? `${button.label}...` : button.label,
          ),
        ),
      );
    };

    return () =>
      h(
        Teleport,
        { to: 'body' },
        dialogs.value.map((item) => {
          const adapter: Vue3DialogAdapter =
            resolveVue3AdapterByName(item.adapter) ?? resolveVue3Adapter();

          return adapter.render({
            item,
            content: h(
              'div',
              {
                class: ['jm-dialog-body', item.contentClass],
                style: [CONTENT_STYLE, item.contentStyle],
              },
              [renderContent(item)],
            ),
            requestClose: () => {
              void handleNativeClose(item);
            },
            onButtonClick: (button: DialogButton) => {
              void publishClick(button, item);
            },
            resolveComponent,
            renderButtons: () => renderButtons(item),
            normalizeDimension,
            getBuiltinSurfaceStyle: () => {
              const offset = dragOffsets.value[item.key];
              if (!offset || (!offset.x && !offset.y)) {
                return null;
              }

              return {
                transform: `translate(${offset.x}px, ${offset.y}px)`,
              };
            },
            getBuiltinHeaderProps: () => {
              if (!isDesktopPointer() || item.draggable === false || item.type === 'drawer') {
                return {};
              }

              return {
                style: {
                  cursor: 'move',
                  userSelect: 'none',
                },
                onMousedown: (event: MouseEvent) => beginBuiltinDrag(item, event),
              };
            },
          });
        }),
      );
  },
});
