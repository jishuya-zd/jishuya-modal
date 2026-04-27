import './style.css';

import { h, createApp } from 'vue';
import type { Vue3DialogAdapter } from 'jishuya-modal/vue3';

import App from './App.vue';
import { createJishuyaModalVue3 } from 'jishuya-modal/vue3';

const createAntdPlaygroundAdapter = (components: Record<string, any>): Vue3DialogAdapter => ({
  name: 'ant-design-vue3-playground',
  runtime: 'vue3',
  uiLibrary: 'ant-design-vue',
  render({ item, content, requestClose, renderButtons, normalizeDimension }) {
    const isDrawer = item.type === 'drawer';
    const target = isDrawer ? components.AntDrawer : components.AntModal;

    if (isDrawer) {
      return h(
        target,
        {
          open: item.visible,
          title: item.title,
          placement: item.placement || 'right',
          width: normalizeDimension(item.width ?? 460),
          height: normalizeDimension(item.height),
          mask: item.mask ?? true,
          closable: item.closable ?? true,
          maskClosable: item.maskClosable ?? false,
          onClose: requestClose,
          'onUpdate:open': (visible: boolean) => {
            if (!visible) {
              requestClose();
            }
          },
        },
        {
          default: () => content,
          footer: item.buttons === false ? undefined : () => renderButtons(),
        },
      );
    }

    return h(
      target,
      {
        open: item.visible,
        title: item.title,
        width: normalizeDimension(item.width ?? 560),
        centered: item.alignCenter,
        mask: item.mask ?? true,
        closable: item.closable ?? true,
        maskClosable: item.maskClosable ?? false,
        keyboard: item.escToClose ?? true,
        onCancel: requestClose,
        'onUpdate:open': (visible: boolean) => {
          if (!visible) {
            requestClose();
          }
        },
      },
      {
        default: () => content,
        footer: item.buttons === false ? undefined : () => renderButtons(),
      },
    );
  },
});

const loadAllComponents = async () => {
  await Promise.all([
    import('@arco-design/web-vue/dist/arco.css'),
    import('element-plus/dist/index.css'),
    import('ant-design-vue/dist/reset.css'),
    import('vant/lib/index.css'),
    import('@nutui/nutui/dist/style.css'),
  ]);

  const [arcoModule, elementModule, antModule, naiveModule, vantModule, nutuiModule] = await Promise.all([
    import('@arco-design/web-vue'),
    import('element-plus'),
    import('ant-design-vue'),
    import('naive-ui'),
    import('vant'),
    import('@nutui/nutui'),
  ]);

  return {
    AModal: arcoModule.Modal,
    ADrawer: arcoModule.Drawer,
    AButton: arcoModule.Button,
    ElDialog: elementModule.ElDialog,
    ElDrawer: elementModule.ElDrawer,
    ElButton: elementModule.ElButton,
    AntModal: antModule.Modal,
    AntDrawer: antModule.Drawer,
    NModal: naiveModule.NModal,
    NDrawer: naiveModule.NDrawer,
    NDrawerContent: naiveModule.NDrawerContent,
    NButton: naiveModule.NButton,
    VanDialog: vantModule.Dialog,
    Dialog: vantModule.Dialog,
    NutDialog: nutuiModule.Dialog,
    'nut-dialog': nutuiModule.Dialog,
  };
};

const bootstrap = async () => {
  const components = await loadAllComponents();

  const app = createApp(App);

  app.use(
    createJishuyaModalVue3({
      uiLibrary: 'none',
      useBuiltinModal: false,
      fallbackToBuiltin: true,
      components: {
        AModal: components.AModal,
        ADrawer: components.ADrawer,
        AButton: components.AButton,
        ElDialog: components.ElDialog,
        ElDrawer: components.ElDrawer,
        ElButton: components.ElButton,
        NModal: components.NModal,
        NDrawer: components.NDrawer,
        NDrawerContent: components.NDrawerContent,
        NButton: components.NButton,
        VanDialog: components.VanDialog,
        Dialog: components.Dialog,
        NutDialog: components.NutDialog,
        'nut-dialog': components['nut-dialog'],
      },
      adapters: [createAntdPlaygroundAdapter(components)],
    }),
  );

  app.mount('#app');
};

void bootstrap();
