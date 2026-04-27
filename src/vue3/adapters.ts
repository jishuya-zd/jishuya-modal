import { h } from 'vue';

import {
  getButtonNodeProps,
  getDialogWidth,
  getDrawerPlacement,
} from '../core/helpers.js';
import type { DialogButton, UiLibrary, Vue3DialogAdapter, Vue3RenderContext } from '../core/types.js';

const renderLibraryButtons = (
  context: Vue3RenderContext,
  buttonComponentName: string,
  typeMapper?: (button: DialogButton) => Record<string, any>,
) => {
  if (context.item.buttons === false) {
    return null;
  }

  const ButtonComponent = context.resolveComponent(buttonComponentName);
  if (!ButtonComponent) {
    return context.renderButtons();
  }

  return h(
    'div',
    {
      style: {
        display: 'flex',
        justifyContent: 'flex-end',
        gap: '12px',
      },
    },
    context.item.buttons.map((button) =>
      h(
        ButtonComponent,
        {
          ...getButtonNodeProps(button),
          ...(typeMapper ? typeMapper(button) : {}),
          onClick: () => context.onButtonClick(button),
        },
        {
          default: () => button.label,
        },
      ),
    ),
  );
};

const createVue3Adapter = (
  name: string,
  uiLibrary: UiLibrary,
  render: Vue3DialogAdapter['render'],
  isBuiltin = false,
): Vue3DialogAdapter => ({
  name,
  runtime: 'vue3',
  uiLibrary,
  isBuiltin,
  render,
});

export const createVue3BuiltinAdapter = () =>
  createVue3Adapter(
    'builtin-vue3-pc',
    'none',
    (context) => {
      const item = context.item;
      const placement = getDrawerPlacement(item);
      const width = context.normalizeDimension(getDialogWidth(item)) ?? '560px';
      const height = context.normalizeDimension(item.height);
      const drawerClass = item.type === 'drawer' ? `drawer-${placement}` : '';

      return h(
        'div',
        {
          class: 'jm-dialog-plain__portal',
        },
        [
          h(
            'div',
            {
              class: ['jm-dialog-plain__wrap', item.type === 'drawer' ? 'is-drawer' : ''],
            },
            [
              item.mask === false
                ? null
                : h('div', {
                    class: 'jm-dialog-plain__mask',
                    style: item.maskStyle,
                    onClick: () => {
                      if (item.maskClosable) {
                        context.requestClose();
                      }
                    },
                  }),
              h(
                'section',
                {
                  class: [
                    'jm-dialog-plain__surface',
                    item.fullscreen ? 'is-fullscreen' : '',
                    item.type === 'drawer' ? 'is-drawer' : '',
                    drawerClass,
                    item.modalClass,
                  ],
                  style: [
                    item.modalStyle,
                    context.getBuiltinSurfaceStyle(),
                    {
                      width:
                        item.type === 'drawer' && (placement === 'top' || placement === 'bottom')
                          ? '100%'
                          : width,
                      height:
                        item.type === 'drawer'
                          ? height ??
                            (placement === 'left' || placement === 'right' ? '100%' : 'auto')
                          : height,
                    },
                  ],
                },
                [
                  item.hideTitle
                    ? null
                    : h('header', { class: 'jm-dialog-plain__header', ...context.getBuiltinHeaderProps() }, [
                        h('h3', { class: 'jm-dialog-plain__title' }, item.title || ''),
                        item.closable === false
                          ? null
                          : h(
                              'button',
                              {
                                type: 'button',
                                class: 'jm-dialog-plain__close',
                                onClick: context.requestClose,
                              },
                              '×',
                            ),
                      ]),
                  h(
                    'div',
                    {
                      class: ['jm-dialog-plain__body', item.bodyClass, item.contentClass],
                      style: [item.bodyStyle, item.contentStyle],
                    },
                    [context.content],
                  ),
                  context.renderButtons(),
                ],
              ),
            ],
          ),
        ],
      );
    },
    true,
  );

export const createArcoVue3Adapter = () =>
  createVue3Adapter('arco-vue3', 'arco', (context) => {
    const item = context.item;
    const ModalComponent = context.resolveComponent('AModal');
    const DrawerComponent = context.resolveComponent('ADrawer');

    if (item.type === 'drawer' && DrawerComponent) {
      const placement = getDrawerPlacement(item);
      const dimension = getDialogWidth(item);
      const isHorizontal = placement === 'left' || placement === 'right';

      return h(
        DrawerComponent,
        {
          visible: item.visible,
          title: item.title,
          placement,
          width: isHorizontal ? dimension : item.width,
          height: isHorizontal ? item.height : item.height || dimension,
          popupContainer: item.popupContainer,
          mask: item.mask ?? true,
          closable: item.closable ?? true,
          maskClosable: item.maskClosable,
          escToClose: item.escToClose,
          drawerStyle: item.drawerStyle,
          header: item.header,
          ...item.uiProps,
          'onUpdate:visible': (visible: boolean) => {
            if (!visible) {
              context.requestClose();
            }
          },
        },
        {
          default: () => context.content,
          footer: item.buttons === false ? undefined : () => renderLibraryButtons(context, 'AButton'),
        },
      );
    }

    return h(
      ModalComponent,
      {
        visible: item.visible,
        title: item.title,
        width: getDialogWidth(item),
        renderToBody: item.renderToBody ?? true,
        popupContainer: item.popupContainer,
        mask: item.mask ?? true,
        closable: item.closable ?? true,
        maskClosable: item.maskClosable ?? false,
        simple: item.simple,
        draggable: item.draggable,
        fullscreen: item.fullscreen,
        escToClose: item.escToClose,
        alignCenter: item.alignCenter,
        titleAlign: item.titleAlign,
        hideTitle: item.hideTitle,
        modalClass: item.modalClass,
        modalStyle: item.modalStyle,
        bodyClass: item.bodyClass,
        bodyStyle: item.bodyStyle,
        maskStyle: item.maskStyle,
        top: item.top,
        ...item.uiProps,
        'onUpdate:visible': (visible: boolean) => {
          if (!visible) {
            context.requestClose();
          }
        },
      },
      {
        default: () => context.content,
        footer: item.buttons === false ? undefined : () => renderLibraryButtons(context, 'AButton'),
      },
    );
  });

export const createElementPlusVue3Adapter = () =>
  createVue3Adapter('element-plus-vue3', 'element-plus', (context) => {
    const item = context.item;
    const DialogComponent = context.resolveComponent('ElDialog');
    const DrawerComponent = context.resolveComponent('ElDrawer');

    if (item.type === 'drawer' && DrawerComponent) {
      const placement = getDrawerPlacement(item);

      return h(
        DrawerComponent,
        {
          modelValue: item.visible,
          title: item.title,
          direction:
            placement === 'left'
              ? 'ltr'
              : placement === 'right'
                ? 'rtl'
                : placement === 'top'
                  ? 'ttb'
                  : 'btt',
          size: context.normalizeDimension(getDialogWidth(item)),
          modal: item.mask ?? true,
          closeOnClickModal: item.maskClosable ?? false,
          showClose: item.closable ?? true,
          ...item.uiProps,
          'onUpdate:modelValue': (visible: boolean) => {
            if (!visible) {
              context.requestClose();
            }
          },
        },
        {
          default: () => context.content,
          footer: item.buttons === false ? undefined : () => renderLibraryButtons(context, 'ElButton'),
        },
      );
    }

    return h(
      DialogComponent,
      {
        modelValue: item.visible,
        title: item.title,
        width: context.normalizeDimension(getDialogWidth(item)),
        top: context.normalizeDimension(item.top) ?? '10vh',
        fullscreen: item.fullscreen,
        modal: item.mask ?? true,
        closeOnClickModal: item.maskClosable ?? false,
        showClose: item.closable ?? true,
        closeOnPressEscape: item.escToClose ?? true,
        class: item.modalClass,
        style: item.modalStyle,
        ...item.uiProps,
        'onUpdate:modelValue': (visible: boolean) => {
          if (!visible) {
            context.requestClose();
          }
        },
      },
      {
        default: () => context.content,
        footer: item.buttons === false ? undefined : () => renderLibraryButtons(context, 'ElButton'),
      },
    );
  });

export const createAntDesignVue3Adapter = () =>
  createVue3Adapter('ant-design-vue3', 'ant-design-vue', (context) => {
    const item = context.item;
    const ModalComponent = context.resolveComponent('AModal');
    const DrawerComponent = context.resolveComponent('ADrawer');

    if (item.type === 'drawer' && DrawerComponent) {
      return h(
        DrawerComponent,
        {
          open: item.visible,
          title: item.title,
          placement: getDrawerPlacement(item),
          width: context.normalizeDimension(getDialogWidth(item)),
          height: context.normalizeDimension(item.height),
          mask: item.mask ?? true,
          closable: item.closable ?? true,
          maskClosable: item.maskClosable ?? false,
          ...item.uiProps,
          onClose: context.requestClose,
          'onUpdate:open': (visible: boolean) => {
            if (!visible) {
              context.requestClose();
            }
          },
        },
        {
          default: () => context.content,
          footer: item.buttons === false
            ? undefined
            : () =>
                renderLibraryButtons(context, 'AButton', (button) => ({
                  danger: button.status === 'danger' || button.type === 'danger',
                  type: button.type === 'primary' ? 'primary' : 'default',
                })),
        },
      );
    }

    return h(
      ModalComponent,
      {
        open: item.visible,
        title: item.title,
        width: context.normalizeDimension(getDialogWidth(item)),
        centered: item.alignCenter,
        mask: item.mask ?? true,
        closable: item.closable ?? true,
        maskClosable: item.maskClosable ?? false,
        keyboard: item.escToClose ?? true,
        class: item.modalClass,
        style: item.modalStyle,
        ...item.uiProps,
        onCancel: context.requestClose,
        'onUpdate:open': (visible: boolean) => {
          if (!visible) {
            context.requestClose();
          }
        },
      },
      {
        default: () => context.content,
        footer: item.buttons === false
          ? undefined
          : () =>
              renderLibraryButtons(context, 'AButton', (button) => ({
                danger: button.status === 'danger' || button.type === 'danger',
                type: button.type === 'primary' ? 'primary' : 'default',
              })),
      },
    );
  });

export const createNaiveUiVue3Adapter = () =>
  createVue3Adapter('naive-ui-vue3', 'naive-ui', (context) => {
    const item = context.item;
    const ModalComponent = context.resolveComponent('NModal');
    const DrawerComponent = context.resolveComponent('NDrawer');
    const DrawerContentComponent = context.resolveComponent('NDrawerContent');

    if (item.type === 'drawer' && DrawerComponent && DrawerContentComponent) {
      const placement = getDrawerPlacement(item);
      const isHorizontal = placement === 'left' || placement === 'right';

      return h(
        DrawerComponent,
        {
          show: item.visible,
          placement,
          width: isHorizontal ? context.normalizeDimension(getDialogWidth(item)) : undefined,
          height: !isHorizontal ? context.normalizeDimension(item.height ?? getDialogWidth(item)) : undefined,
          maskClosable: item.maskClosable ?? false,
          closeOnEsc: item.escToClose ?? true,
          autoFocus: false,
          trapFocus: false,
          ...item.uiProps,
          'onUpdate:show': (visible: boolean) => {
            if (!visible) {
              context.requestClose();
            }
          },
        },
        {
          default: () =>
            h(
              DrawerContentComponent,
              {
                title: item.title,
                closable: item.closable ?? true,
                bodyContentStyle: item.bodyStyle,
                bodyContentClass: item.bodyClass,
                footerStyle: {
                  paddingTop: '0',
                },
              },
              {
                default: () => context.content,
                footer: item.buttons === false ? undefined : () => renderLibraryButtons(context, 'NButton'),
              },
            ),
        },
      );
    }

    return h(
      ModalComponent,
      {
        show: item.visible,
        preset: 'card',
        title: item.hideTitle ? undefined : item.title,
        style: [
          item.modalStyle,
          {
            width: context.normalizeDimension(getDialogWidth(item)) ?? '560px',
            maxWidth: 'calc(100vw - 32px)',
          },
        ],
        segmented: {
          content: true,
          footer: item.buttons !== false,
        },
        maskClosable: item.maskClosable ?? false,
        closeOnEsc: item.escToClose ?? true,
        autoFocus: false,
        trapFocus: false,
        closable: item.closable ?? true,
        class: item.modalClass,
        ...item.uiProps,
        'onUpdate:show': (visible: boolean) => {
          if (!visible) {
            context.requestClose();
          }
        },
      },
      {
        default: () => context.content,
        action: item.buttons === false ? undefined : () => renderLibraryButtons(context, 'NButton'),
      },
    );
  });

export const createVant3Vue3Adapter = () =>
  createVue3Adapter('vant3-vue3', 'vant3', (context) => {
    const item = context.item;
    const DialogComponent =
      context.resolveComponent('VanDialog') || context.resolveComponent('Dialog');

    return h(
      DialogComponent,
      {
        show: item.visible,
        title: item.title,
        showConfirmButton: false,
        showCancelButton: false,
        closeOnClickOverlay: item.maskClosable ?? false,
        ...item.uiProps,
        'onUpdate:show': (visible: boolean) => {
          if (!visible) {
            context.requestClose();
          }
        },
      },
      {
        default: () => context.content,
        footer: item.buttons === false ? undefined : () => context.renderButtons(),
      },
    );
  });

export const createNutui3Vue3Adapter = () =>
  createVue3Adapter('nutui3-vue3', 'nutui3', (context) => {
    const item = context.item;
    const DialogComponent =
      context.resolveComponent('NutDialog') || context.resolveComponent('nut-dialog');

    return h(
      DialogComponent,
      {
        visible: item.visible,
        title: item.title,
        closeOnClickOverlay: item.maskClosable ?? false,
        ...item.uiProps,
        'onUpdate:visible': (visible: boolean) => {
          if (!visible) {
            context.requestClose();
          }
        },
        onClosed: context.requestClose,
      },
      {
        default: () => context.content,
        footer: item.buttons === false ? undefined : () => context.renderButtons(),
      },
    );
  });

export const vue3BuiltinAdapter = createVue3BuiltinAdapter();

export const vue3Adapters: Vue3DialogAdapter[] = [
  createArcoVue3Adapter(),
  createElementPlusVue3Adapter(),
  createAntDesignVue3Adapter(),
  createNaiveUiVue3Adapter(),
  createVant3Vue3Adapter(),
  createNutui3Vue3Adapter(),
];
