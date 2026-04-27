# API Reference

## Package Exports

### Root export

| Export | Type | Description |
| --- | --- | --- |
| `AnyDialogAdapter` | type | Shared adapter union type |
| `BaseInstallOptions` | type | Shared install options |
| `DialogButton` | type | Dialog footer button config |
| `DialogOptions` | type | Main dialog open options |
| `UiLibrary` | type | Supported UI library identifiers |
| `Vue2DialogAdapter` | type | Vue2 adapter contract |
| `Vue2InstallOptions` | type | Vue2 install options |
| `Vue3DialogAdapter` | type | Vue3 adapter contract |
| `Vue3InstallOptions` | type | Vue3 install options |

### `jishuya-modal/vue3`

| Export | Type | Description |
| --- | --- | --- |
| `addDialog` | function | Opens a dialog |
| `closeDialog` | function | Closes a dialog item |
| `closeAll` | function | Closes all dialogs |
| `JmDialogHost` | component | Manual host component for `autoMount: false` |
| `createJishuyaModalVue3` | function | Creates the Vue3 plugin |
| `installJishuyaModalVue3` | function | Installs the Vue3 plugin directly |
| `vue3BuiltinAdapter` | object | Built-in Vue3 PC dialog adapter |
| `vue3Adapters` | array | Built-in Vue3 adapter registry |

### `jishuya-modal/vue2`

| Export | Type | Description |
| --- | --- | --- |
| `addDialog` | function | Opens a dialog |
| `closeDialog` | function | Closes a dialog item |
| `closeAll` | function | Closes all dialogs |
| `JmDialogHost` | component factory | Manual host component for `autoMount: false` |
| `createJishuyaModalVue2` | function | Creates the Vue2 plugin |
| `installJishuyaModalVue2` | function | Installs the Vue2 plugin directly |
| `vue2Adapters` | array | Built-in Vue2 adapter registry |

## Quick Signatures

```ts
createJishuyaModalVue3(options?: Vue3InstallOptions): Plugin
createJishuyaModalVue2(options?: Vue2InstallOptions): { install(Vue: any): void }

addDialog(options: DialogOptions): DialogItem
closeDialog(item: DialogItem, index?: number, args?: any, isNativeClose?: boolean): void
closeAll(): void
```

## `UiLibrary`

| Value | Runtime | Meaning |
| --- | --- | --- |
| `none` | Vue2 / Vue3 | Do not target a specific UI library |
| `custom` | Vue2 / Vue3 | Use a custom adapter supplied by the user |
| `arco` | Vue3 | Proxy Arco Design dialog components |
| `element-plus` | Vue3 | Proxy Element Plus dialog components |
| `naive-ui` | Vue3 | Proxy Naive UI dialog components |
| `ant-design-vue` | Vue2 / Vue3 | Proxy Ant Design Vue dialog components |
| `element-ui` | Vue2 | Proxy Element UI dialog components |
| `view-design` | Vue2 | Proxy View Design dialog components |
| `vant2` | Vue2 | Proxy Vant 2 dialog components |
| `vant3` | Vue3 | Proxy Vant 3 dialog components |
| `nutui2` | Vue2 | Proxy NutUI 2 dialog components |
| `nutui3` | Vue3 | Proxy NutUI 3 dialog components |

## `BaseInstallOptions`

All runtime install options inherit from `BaseInstallOptions`.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `uiLibrary` | `UiLibrary` | `'none'` | Target UI library identifier used to resolve a built-in adapter |
| `useBuiltinModal` | `boolean` | `false` | Forces the built-in Vue3 PC dialog. Ignored in Vue2 |
| `fallbackToBuiltin` | `boolean` | `true` in Vue3, `false` in Vue2 | Whether Vue3 should fall back to the built-in dialog when no matching adapter is found |
| `autoMount` | `boolean` | `true` | Whether the package should mount the host automatically |
| `mountTo` | `string \| HTMLElement` | `document.body` | Mount target used when auto-mount is enabled |
| `components` | `Record<string, any>` | `{}` | Explicit UI library components used by built-in adapters |
| `adapter` | `AnyDialogAdapter` | `undefined` | Primary custom adapter |
| `adapters` | `AnyDialogAdapter[]` | `[]` | Additional custom adapters |
| `warn` | `(message: string) => void` | `console.warn` wrapper | Warning hook used for unsupported or conflicting options |

### Adapter resolution priority

#### Vue3

1. `useBuiltinModal === true`
2. `adapter` when it is a Vue3 adapter
3. built-in adapter matched by `uiLibrary`
4. built-in fallback when `fallbackToBuiltin !== false`
5. first adapter in the registry

#### Vue2

1. `adapter` when it is a Vue2 adapter
2. built-in adapter matched by `uiLibrary`
3. first adapter in the registry

## `DialogOptions`

`DialogOptions` is the main payload accepted by `addDialog(options)`.

### Core behavior

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | `any` | `' '` | Dialog title |
| `render` | `DialogRender` | required | Dialog body content |
| `defaultProps` | `Record<string, any>` | `undefined` | Props passed to a rendered component |
| `visible` | `boolean` | `true` | Initial visible state |
| `callBack` | `(...args: any[]) => void` | `undefined` | Callback invoked by `closeDialog()` for non-native closes |
| `key` | `string \| number` | auto-generated | Stable dialog key |
| `adapter` | `string` | `undefined` | Explicit adapter name override for this dialog instance |
| `uiProps` | `Record<string, any>` | `undefined` | Pass-through props sent to the underlying UI dialog component |

### Size and layout

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `width` | `string \| number` | resolved from `size` | Dialog width |
| `height` | `string \| number` | `undefined` | Dialog height |
| `size` | `'medium' \| 'small' \| 'mini'` | `'mini'` width fallback | Width preset used when `width` is not provided |
| `top` | `string \| number` | library-specific | Top offset for adapters that support it |
| `fullscreen` | `boolean` | `undefined` | Fullscreen mode where supported |
| `alignCenter` | `boolean` | `undefined` | Center align where supported |
| `hideTitle` | `boolean` | `undefined` | Hide title area where supported |
| `titleAlign` | `'start' \| 'center'` | `undefined` | Title alignment where supported |

### Modal vs drawer

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `type` | `'modal' \| 'drawer'` | `'modal'` | Dialog presentation mode |
| `direction` | `'rtl' \| 'ltr' \| 'ttb' \| 'btt'` | `'rtl'` fallback | Drawer direction alias |
| `placement` | `'top' \| 'right' \| 'bottom' \| 'left'` | derived from `direction` | Explicit drawer placement |
| `drawerStyle` | `Record<string, any>` | `undefined` | Drawer-only style override for adapters that support it |
| `header` | `boolean` | `undefined` | Drawer/header option used by some adapters such as Arco |

### Mask and close behavior

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `mask` | `boolean` | `true` | Whether to show an overlay mask |
| `maskClosable` | `boolean` | adapter-specific | Whether clicking the mask should close the dialog |
| `closable` | `boolean` | `true` | Whether close controls should be shown |
| `escToClose` | `boolean` | adapter-specific | Whether the escape key closes the dialog |
| `popupContainer` | `string \| HTMLElement \| null` | `undefined` | Popup container selector/element for adapters that support it |
| `renderToBody` | `boolean` | adapter-specific | Arco-oriented body render flag |

### Appearance and style hooks

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `simple` | `boolean` | `undefined` | Arco simple mode |
| `draggable` | `boolean` | `true` | Drag flag. Built-in Vue3 PC dialog uses it directly |
| `modalClass` | `string \| any[]` | `undefined` | Outer dialog class |
| `modalStyle` | `Record<string, any>` | `undefined` | Outer dialog style |
| `bodyClass` | `string \| any[]` | `undefined` | Inner body wrapper class |
| `bodyStyle` | `Record<string, any>` | `undefined` | Inner body wrapper style |
| `contentClass` | `string \| any[]` | `undefined` | Content container class |
| `contentStyle` | `Record<string, any>` | `undefined` | Content container style |
| `maskStyle` | `Record<string, any>` | `undefined` | Overlay mask style |

### Footer buttons and component events

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `btns` | `DialogButton[] \| false` | default Cancel + Confirm | Footer buttons. `false` disables the footer |
| `emit` | `string[]` | `undefined` | Component events to listen to and forward to `onXxx` handlers |

### Dynamic handler props

Any prop shaped like `onSure`, `onCancel`, `onClose`, `onSaved`, `onSave`, or `emitSave` is treated as a handler when relevant.

- `onSure` runs after the dialog content component exposes and completes `sure()`
- `onCancel` runs after the dialog content component exposes and completes `cancel()`
- `onClose` runs when native close is requested or when the rendered component emits `close`
- `onSaved` pairs with `emit: ['saved']`
- `emitSave` also pairs with a `save` event

## `DialogRender`

`render` accepts one of these forms:

| Value | Description |
| --- | --- |
| component object | Renders a Vue component and binds `defaultProps` + event handlers |
| render function | Receives `{ h, row }` and returns render output |
| string | Renders a simple text block |

### Exposed component methods

If `render` is a component, the host will try to call methods on the component instance:

- `sure()`
- `cancel()`
- `close()`
- any method whose name matches a footer button `value`

If the method returns `true`, the host treats it as “handled” and does not auto-close the dialog.

## `DialogButton`

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | required | Button text |
| `value` | `string` | required | Action name, also used to resolve exposed component methods and handler names |
| `loading` | `boolean` | `false` | Loading state |
| `disabled` | `boolean` | `false` | Disabled state |
| `size` | `string` | `'default'` | Size forwarded to the button component where supported |
| `type` | `string` | `undefined` | Semantic button type such as `primary` |
| `status` | `string` | `undefined` | Semantic status such as `danger` |
| `props` | `Record<string, any>` | `undefined` | Extra props merged into the rendered button |

### Built-in default buttons

When `btns` is omitted, the package creates:

```ts
[
  { label: '取消', value: 'cancel' },
  { label: '确定', value: 'sure', type: 'primary' },
]
```

## Adapter contracts

### `Vue3DialogAdapter`

```ts
type Vue3DialogAdapter = {
  name: string;
  runtime: 'vue3';
  uiLibrary: UiLibrary;
  isBuiltin?: boolean;
  render: (context: Vue3RenderContext) => any;
};
```

### `Vue2DialogAdapter`

```ts
type Vue2DialogAdapter = {
  name: string;
  runtime: 'vue2';
  uiLibrary: UiLibrary;
  isBuiltin?: boolean;
  render: (context: Vue2RenderContext) => any;
};
```

### Adapter authoring notes

- `name` must be stable and unique
- `runtime` must match the consuming entrypoint
- `uiLibrary` is how install-time resolution finds the adapter
- `render(context)` should map package options to the real UI library component
- custom adapters can ignore unsupported options, but should document their own support level

## Support matrix

| Feature | Built-in Vue3 PC | Arco | Element Plus | Naive UI | Ant Design Vue | Vant 3 | NutUI 3 | Vue2 libs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Modal | yes | yes | yes | yes | yes | yes | yes | yes |
| Drawer | yes | yes | yes | yes | yes | no | no | partial by library |
| Drag | yes | library-native | no | no | no | no | no | no |
| `uiProps` pass-through | n/a | yes | yes | yes | yes | yes | yes | yes |
| Mobile-first | no | no | no | no | no | yes | yes | depends |

## Recommended usage

- Set `uiLibrary` explicitly
- Use `useBuiltinModal: true` only for Vue3 desktop projects
- Keep `fallbackToBuiltin: true` in Vue3 if you want a safe fallback
- Pass `components` explicitly when the host app does not register UI library components globally
- Use `adapter` when you want full control over dialog rendering
