import {
  getButtonNodeProps,
  getDialogWidth,
  getDrawerPlacement,
} from '../core/helpers.js';
import type { DialogButton, UiLibrary, Vue2DialogAdapter, Vue2RenderContext } from '../core/types.js';

const renderLibraryButtons = (
  context: Vue2RenderContext,
  buttonComponentName: string,
  typeMapper?: (button: DialogButton) => Record<string, any>,
) => {
  if (context.item.buttons === false) {
    return null;
  }

  const ButtonComponent = context.resolveComponent(buttonComponentName);

  return context.h(
    'div',
    {
      style: {
        display: 'flex',
        justifyContent: 'flex-end',
        gap: '12px',
      },
    },
    context.item.buttons.map((button) =>
      context.h(
        ButtonComponent,
        {
          props: {
            ...getButtonNodeProps(button),
            ...(typeMapper ? typeMapper(button) : {}),
          },
          on: {
            click: () => (context.item as any).__onButtonClick?.(button),
          },
        },
        [button.label],
      ),
    ),
  );
};

const createVue2Adapter = (
  name: string,
  uiLibrary: UiLibrary,
  render: Vue2DialogAdapter['render'],
): Vue2DialogAdapter => ({
  name,
  runtime: 'vue2',
  uiLibrary,
  render,
});

export const createElementUiVue2Adapter = () =>
  createVue2Adapter('element-ui-vue2', 'element-ui', (context) => {
    const item = context.item;

    return context.h(
      context.resolveComponent('el-dialog'),
      {
        props: {
          visible: item.visible,
          title: item.title,
          width: context.normalizeDimension(getDialogWidth(item)),
          modal: item.mask ?? true,
          closeOnClickModal: item.maskClosable ?? false,
          showClose: item.closable ?? true,
          fullscreen: item.fullscreen,
          ...item.uiProps,
        },
        on: {
          'update:visible': (visible: boolean) => {
            if (!visible) {
              context.requestClose();
            }
          },
          close: context.requestClose,
        },
      },
      [
        context.content,
        item.buttons === false
          ? null
          : context.h(
              'div',
              {
                slot: 'footer',
              },
              [renderLibraryButtons(context, 'el-button')],
            ),
      ],
    );
  });

export const createAntDesignVue2Adapter = () =>
  createVue2Adapter('ant-design-vue2', 'ant-design-vue', (context) => {
    const item = context.item;
    const isDrawer = item.type === 'drawer';

    return context.h(
      context.resolveComponent(isDrawer ? 'a-drawer' : 'a-modal'),
      {
        props: isDrawer
          ? {
              visible: item.visible,
              title: item.title,
              placement: getDrawerPlacement(item),
              width: context.normalizeDimension(getDialogWidth(item)),
              height: context.normalizeDimension(item.height),
              maskClosable: item.maskClosable ?? false,
              closable: item.closable ?? true,
              ...item.uiProps,
            }
          : {
              visible: item.visible,
              title: item.title,
              width: context.normalizeDimension(getDialogWidth(item)),
              centered: item.alignCenter,
              maskClosable: item.maskClosable ?? false,
              closable: item.closable ?? true,
              ...item.uiProps,
            },
        on: {
          close: context.requestClose,
          cancel: context.requestClose,
        },
      },
      [
        context.content,
        item.buttons === false
          ? null
          : context.h(
              'div',
              {
                slot: 'footer',
              },
              [
                renderLibraryButtons(context, 'a-button', (button) => ({
                  type: button.type === 'primary' ? 'primary' : 'default',
                })),
              ],
            ),
      ],
    );
  });

export const createViewDesignVue2Adapter = () =>
  createVue2Adapter('view-design-vue2', 'view-design', (context) => {
    const item = context.item;
    const isDrawer = item.type === 'drawer';

    return context.h(
      context.resolveComponent(isDrawer ? 'Drawer' : 'Modal'),
      {
        props: isDrawer
          ? {
              value: item.visible,
              title: item.title,
              placement: getDrawerPlacement(item),
              width: getDialogWidth(item),
              maskClosable: item.maskClosable ?? false,
              closable: item.closable ?? true,
              ...item.uiProps,
            }
          : {
              value: item.visible,
              title: item.title,
              width: getDialogWidth(item),
              maskClosable: item.maskClosable ?? false,
              closable: item.closable ?? true,
              ...item.uiProps,
            },
        on: {
          'on-visible-change': (visible: boolean) => {
            if (!visible) {
              context.requestClose();
            }
          },
        },
      },
      [
        context.content,
        item.buttons === false
          ? null
          : context.h(
              'div',
              {
                slot: 'footer',
              },
              [renderLibraryButtons(context, 'Button', (button) => ({ type: button.type || 'default' }))],
            ),
      ],
    );
  });

export const createVant2Vue2Adapter = () =>
  createVue2Adapter('vant2-vue2', 'vant2', (context) => {
    const item = context.item;

    return context.h(
      context.resolveComponent('van-dialog'),
      {
        props: {
          value: item.visible,
          title: item.title,
          showConfirmButton: false,
          showCancelButton: false,
          closeOnClickOverlay: item.maskClosable ?? false,
          ...item.uiProps,
        },
        on: {
          input: (visible: boolean) => {
            if (!visible) {
              context.requestClose();
            }
          },
          close: context.requestClose,
        },
      },
      [
        context.content,
        item.buttons === false
          ? null
          : context.h(
              'div',
              {
                slot: 'footer',
              },
              [context.renderButtons()],
            ),
      ],
    );
  });

export const createNutui2Vue2Adapter = () =>
  createVue2Adapter('nutui2-vue2', 'nutui2', (context) => {
    const item = context.item;

    return context.h(
      context.resolveComponent('nut-dialog'),
      {
        props: {
          visible: item.visible,
          title: item.title,
          noFooter: true,
          closeOnClickOverlay: item.maskClosable ?? false,
          ...item.uiProps,
        },
        on: {
          'update:visible': (visible: boolean) => {
            if (!visible) {
              context.requestClose();
            }
          },
          close: context.requestClose,
        },
      },
      [
        context.content,
        item.buttons === false
          ? null
          : context.h(
              'div',
              {
                slot: 'footer',
              },
              [context.renderButtons()],
            ),
      ],
    );
  });

export const vue2Adapters: Vue2DialogAdapter[] = [
  createElementUiVue2Adapter(),
  createAntDesignVue2Adapter(),
  createViewDesignVue2Adapter(),
  createVant2Vue2Adapter(),
  createNutui2Vue2Adapter(),
];
