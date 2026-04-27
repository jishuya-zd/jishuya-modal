import type {
  DialogButton,
  DialogDirection,
  DialogItem,
  DialogPlacement,
  DialogRender,
  DialogRenderCallback,
  DialogSize,
  UiLibrary,
} from './types.js';

export const dialogWidthMap: Record<DialogSize, string> = {
  medium: '1200px',
  small: '934px',
  mini: '490px',
};

let dialogSeed = 0;

export const createDialogKey = () => `jm-dialog-${Date.now()}-${dialogSeed++}`;

export const createDefaultButtons = (): DialogButton[] => [
  { label: '取消', value: 'cancel', loading: false },
  {
    label: '确定',
    value: 'sure',
    type: 'primary',
    loading: false,
  },
];

export const isFunction = (value: unknown): value is Function => {
  return (
    Object.prototype.toString.call(value) === '[object Function]' ||
    Object.prototype.toString.call(value) === '[object AsyncFunction]'
  );
};

export const camelize = (value: string) => {
  return value.replace(/[-_](\w)/g, (_, letter: string) => letter.toUpperCase());
};

export const capitalize = (value: string) => {
  if (!value) {
    return '';
  }

  const normalized = camelize(value);
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
};

export const toHandlerKey = (value: string) => `on${capitalize(value)}`;

export const normalizeCloseArgs = (args?: any) => {
  if (Array.isArray(args)) {
    return args;
  }

  if (args === undefined || args === '') {
    return [];
  }

  return [args];
};

export const getDialogWidth = (item: DialogItem) => {
  if (item.width) {
    return item.width;
  }

  if (item.size && dialogWidthMap[item.size]) {
    return dialogWidthMap[item.size];
  }

  return dialogWidthMap.mini;
};

export const getDrawerPlacement = (item: DialogItem): DialogPlacement => {
  if (item.placement) {
    return item.placement;
  }

  if (item.direction === 'ltr') {
    return 'left';
  }

  if (item.direction === 'ttb') {
    return 'top';
  }

  if (item.direction === 'btt') {
    return 'bottom';
  }

  return 'right';
};

export const cloneButtons = (buttons?: DialogButton[] | false): DialogButton[] | false => {
  if (buttons === false) {
    return false;
  }

  return (buttons || createDefaultButtons()).map((button) => ({ ...button }));
};

export const normalizeRender = (render: DialogRender) => render;

export const typeOf = (data: any, type?: string[] | string) => {
  const rawType = Object.prototype.toString.call(data);
  const typeString = rawType.slice(8, -1).toLowerCase();
  return type === undefined
    ? typeString
    : Array.isArray(type)
      ? type.includes(typeString)
      : typeString === type;
};

export const renderFunctionContent = (
  callback: DialogRenderCallback,
  h: (...args: any[]) => any,
  row?: Record<string, any>,
) => {
  return callback({ h, row });
};

export const normalizeDimension = (value?: string | number) => {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }

  if (typeof value === 'number') {
    return `${value}px`;
  }

  return value;
};

export const getButtonNodeProps = (button: DialogButton) => {
  const { loading, size, props, type, status, ...restProps } = button;

  return {
    ...restProps,
    ...(props || {}),
    ...(status !== undefined ? { status } : {}),
    ...(type !== undefined ? { type } : {}),
    loading: !!loading,
    disabled: !!button.disabled,
    ...(size && size !== 'default' ? { size } : {}),
  };
};

export const isProbablyVue2Component = (value: any) => {
  return Boolean(
    value &&
      (typeof value === 'object' ||
        (typeof value === 'function' &&
          ('cid' in value || 'options' in value || 'super' in value || 'extendOptions' in value))),
  );
};

export const defaultWarn = (message: string) => {
  if (typeof console !== 'undefined' && console.warn) {
    console.warn(`[jishuya-modal] ${message}`);
  }
};

export const isMobileLibrary = (value: UiLibrary) => {
  return ['vant2', 'vant3', 'nutui2', 'nutui3'].includes(value);
};
