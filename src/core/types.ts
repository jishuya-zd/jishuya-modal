export type RuntimeKind = 'vue2' | 'vue3';

export type UiLibrary =
  | 'none'
  | 'custom'
  | 'arco'
  | 'element-plus'
  | 'naive-ui'
  | 'ant-design-vue'
  | 'element-ui'
  | 'view-design'
  | 'vant2'
  | 'vant3'
  | 'nutui2'
  | 'nutui3';

export type DialogSize = 'medium' | 'small' | 'mini';
export type DialogDirection = 'rtl' | 'ltr' | 'ttb' | 'btt';
export type DialogType = 'modal' | 'drawer';
export type DialogPlacement = 'top' | 'right' | 'bottom' | 'left';
export type DialogActionHandler = (...args: any[]) => any;
export type DialogRenderCallback = (payload: {
  h: (...args: any[]) => any;
  row?: Record<string, any>;
}) => any;
export type DialogRender = any;

export type DialogButton = {
  label: string;
  value: string;
  loading?: boolean;
  disabled?: boolean;
  size?: string;
  type?: string;
  status?: string;
  props?: Record<string, any>;
  [key: string]: any;
};

export type DialogOptions = {
  title?: any;
  render: DialogRender;
  defaultProps?: Record<string, any>;
  width?: string | number;
  height?: string | number;
  visible?: boolean;
  callBack?: (...args: any[]) => void;
  type?: DialogType;
  direction?: DialogDirection;
  placement?: DialogPlacement;
  size?: DialogSize;
  emit?: string[];
  btns?: DialogButton[] | false;
  key?: string | number;
  mask?: boolean;
  maskClosable?: boolean;
  closable?: boolean;
  popupContainer?: string | HTMLElement | null;
  renderToBody?: boolean;
  simple?: boolean;
  draggable?: boolean;
  fullscreen?: boolean;
  escToClose?: boolean;
  alignCenter?: boolean;
  titleAlign?: 'start' | 'center';
  hideTitle?: boolean;
  modalClass?: string | any[];
  modalStyle?: Record<string, any>;
  bodyClass?: string | any[];
  bodyStyle?: Record<string, any>;
  contentClass?: string | any[];
  contentStyle?: Record<string, any>;
  maskStyle?: Record<string, any>;
  top?: string | number;
  drawerStyle?: Record<string, any>;
  header?: boolean;
  uiProps?: Record<string, any>;
  adapter?: string;
  [key: string]: any;
};

export type DialogItem = DialogOptions & {
  key: string | number;
  visible: boolean;
  buttons: DialogButton[] | false;
};

export type DialogStoreListener = (dialogs: DialogItem[]) => void;

export type BaseInstallOptions = {
  uiLibrary?: UiLibrary;
  useBuiltinModal?: boolean;
  fallbackToBuiltin?: boolean;
  autoMount?: boolean;
  mountTo?: string | HTMLElement;
  components?: Record<string, any>;
  adapter?: AnyDialogAdapter;
  adapters?: AnyDialogAdapter[];
  warn?: (message: string) => void;
};

export type Vue3InstallOptions = BaseInstallOptions & {
  runtime?: 'vue3';
};

export type Vue2InstallOptions = BaseInstallOptions & {
  runtime?: 'vue2';
};

export type DialogManagerConfig = {
  runtime: RuntimeKind;
  uiLibrary: UiLibrary;
  useBuiltinModal: boolean;
  fallbackToBuiltin: boolean;
  autoMount: boolean;
  mountTo?: string | HTMLElement;
  components: Record<string, any>;
  adapter?: AnyDialogAdapter;
  adapters: AnyDialogAdapter[];
  warn: (message: string) => void;
};

export type AdapterBase = {
  name: string;
  runtime: RuntimeKind;
  uiLibrary: UiLibrary;
  isBuiltin?: boolean;
};

export type Vue3RenderContext = {
  item: DialogItem;
  content: any;
  requestClose: () => void;
  onButtonClick: (button: DialogButton) => void;
  resolveComponent: (name: string) => any;
  renderButtons: () => any;
  normalizeDimension: (value?: string | number) => string | number | undefined;
  getBuiltinSurfaceStyle: () => Record<string, any> | null;
  getBuiltinHeaderProps: () => Record<string, any>;
};

export type Vue2RenderContext = {
  item: DialogItem;
  h: (...args: any[]) => any;
  content: any;
  requestClose: () => void;
  resolveComponent: (name: string) => any;
  renderButtons: () => any;
  normalizeDimension: (value?: string | number) => string | number | undefined;
};

export type Vue3DialogAdapter = AdapterBase & {
  runtime: 'vue3';
  render: (context: Vue3RenderContext) => any;
};

export type Vue2DialogAdapter = AdapterBase & {
  runtime: 'vue2';
  render: (context: Vue2RenderContext) => any;
};

export type AnyDialogAdapter = Vue2DialogAdapter | Vue3DialogAdapter;

export type DialogManager = {
  getConfig: () => DialogManagerConfig;
  configure: (options?: BaseInstallOptions) => DialogManagerConfig;
  subscribe: (listener: DialogStoreListener) => () => void;
  getDialogs: () => DialogItem[];
  addDialog: (options: DialogOptions) => DialogItem;
  closeDialog: (
    item: DialogItem,
    index?: number,
    args?: any,
    isNativeClose?: boolean,
  ) => void;
  closeAll: () => void;
};
