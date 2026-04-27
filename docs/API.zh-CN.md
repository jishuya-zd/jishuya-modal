# API 参考

## 包导出

### 根导出

| 导出项 | 类型 | 说明 |
| --- | --- | --- |
| `AnyDialogAdapter` | type | 适配器联合类型 |
| `BaseInstallOptions` | type | 共享安装参数 |
| `DialogButton` | type | 底部按钮配置 |
| `DialogOptions` | type | 打开弹窗时的主配置 |
| `UiLibrary` | type | 支持的 UI 库标识 |
| `Vue2DialogAdapter` | type | Vue2 adapter 协议 |
| `Vue2InstallOptions` | type | Vue2 安装参数 |
| `Vue3DialogAdapter` | type | Vue3 adapter 协议 |
| `Vue3InstallOptions` | type | Vue3 安装参数 |

### `jishuya-modal/vue3`

| 导出项 | 类型 | 说明 |
| --- | --- | --- |
| `addDialog` | function | 打开弹窗 |
| `closeDialog` | function | 关闭指定弹窗 |
| `closeAll` | function | 关闭全部弹窗 |
| `JmDialogHost` | component | `autoMount: false` 时手动挂载的宿主组件 |
| `createJishuyaModalVue3` | function | 创建 Vue3 插件 |
| `installJishuyaModalVue3` | function | 直接安装 Vue3 插件 |
| `vue3BuiltinAdapter` | object | Vue3 PC 内置弹窗 adapter |
| `vue3Adapters` | array | 内置 Vue3 adapter 列表 |

### `jishuya-modal/vue2`

| 导出项 | 类型 | 说明 |
| --- | --- | --- |
| `addDialog` | function | 打开弹窗 |
| `closeDialog` | function | 关闭指定弹窗 |
| `closeAll` | function | 关闭全部弹窗 |
| `JmDialogHost` | 组件工厂 | `autoMount: false` 时手动挂载的宿主组件 |
| `createJishuyaModalVue2` | function | 创建 Vue2 插件 |
| `installJishuyaModalVue2` | function | 直接安装 Vue2 插件 |
| `vue2Adapters` | array | 内置 Vue2 adapter 列表 |

## 快速签名

```ts
createJishuyaModalVue3(options?: Vue3InstallOptions): Plugin
createJishuyaModalVue2(options?: Vue2InstallOptions): { install(Vue: any): void }

addDialog(options: DialogOptions): DialogItem
closeDialog(item: DialogItem, index?: number, args?: any, isNativeClose?: boolean): void
closeAll(): void
```

## UiLibrary

| 取值 | 运行时 | 说明 |
| --- | --- | --- |
| `none` | Vue2 / Vue3 | 不指定 UI 库 |
| `custom` | Vue2 / Vue3 | 使用用户自定义 adapter |
| `arco` | Vue3 | 代理 Arco Design 弹窗 |
| `element-plus` | Vue3 | 代理 Element Plus 弹窗 |
| `naive-ui` | Vue3 | 代理 Naive UI 弹窗 |
| `ant-design-vue` | Vue2 / Vue3 | 代理 Ant Design Vue 弹窗 |
| `element-ui` | Vue2 | 代理 Element UI 弹窗 |
| `view-design` | Vue2 | 代理 View Design 弹窗 |
| `vant2` | Vue2 | 代理 Vant 2 弹窗 |
| `vant3` | Vue3 | 代理 Vant 3 弹窗 |
| `nutui2` | Vue2 | 代理 NutUI 2 弹窗 |
| `nutui3` | Vue3 | 代理 NutUI 3 弹窗 |

## BaseInstallOptions

所有安装参数都继承自 `BaseInstallOptions`。

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `uiLibrary` | `UiLibrary` | `'none'` | 通过这个值匹配内置 adapter |
| `useBuiltinModal` | `boolean` | `false` | 强制使用 Vue3 PC 内置弹窗。Vue2 中会被忽略 |
| `fallbackToBuiltin` | `boolean` | Vue3 中为 `true`，Vue2 中为 `false` | Vue3 在没有匹配 adapter 时是否回退到内置弹窗 |
| `autoMount` | `boolean` | `true` | 是否自动挂载弹窗宿主 |
| `mountTo` | `string \| HTMLElement` | `document.body` | 自动挂载时的目标容器 |
| `components` | `Record<string, any>` | `{}` | 显式传入 UI 库组件，供内置 adapter 使用 |
| `adapter` | `AnyDialogAdapter` | `undefined` | 主自定义 adapter |
| `adapters` | `AnyDialogAdapter[]` | `[]` | 额外自定义 adapter 列表 |
| `warn` | `(message: string) => void` | 基于 `console.warn` 的默认实现 | warning 输出钩子 |

### Adapter 解析优先级

#### Vue3

1. `useBuiltinModal === true`
2. `adapter` 且它是 Vue3 adapter
3. 按 `uiLibrary` 匹配内置 adapter
4. `fallbackToBuiltin !== false` 时回退到内置弹窗
5. 注册表中的第一个 adapter

#### Vue2

1. `adapter` 且它是 Vue2 adapter
2. 按 `uiLibrary` 匹配内置 adapter
3. 注册表中的第一个 adapter

## DialogOptions

`DialogOptions` 是 `addDialog(options)` 的主参数。

### 核心行为

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `title` | `any` | `' '` | 弹窗标题 |
| `render` | `DialogRender` | 必填 | 弹窗主体内容 |
| `defaultProps` | `Record<string, any>` | `undefined` | 传给组件型 `render` 的 props |
| `visible` | `boolean` | `true` | 初始可见状态 |
| `callBack` | `(...args: any[]) => void` | `undefined` | 通过 `closeDialog()` 非原生关闭时触发的回调 |
| `key` | `string \| number` | 自动生成 | 弹窗唯一 key |
| `adapter` | `string` | `undefined` | 对当前弹窗显式指定 adapter 名称 |
| `uiProps` | `Record<string, any>` | `undefined` | 透传给底层 UI 弹窗组件的额外参数 |

### 尺寸与布局

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `width` | `string \| number` | 由 `size` 推导 | 弹窗宽度 |
| `height` | `string \| number` | `undefined` | 弹窗高度 |
| `size` | `'medium' \| 'small' \| 'mini'` | 宽度兜底为 `'mini'` | 当没有传 `width` 时使用的预设宽度 |
| `top` | `string \| number` | 由底层库决定 | 顶部偏移，取决于底层库是否支持 |
| `fullscreen` | `boolean` | `undefined` | 全屏模式 |
| `alignCenter` | `boolean` | `undefined` | 居中对齐模式 |
| `hideTitle` | `boolean` | `undefined` | 是否隐藏标题区 |
| `titleAlign` | `'start' \| 'center'` | `undefined` | 标题对齐方式 |

### Modal / Drawer 切换

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `type` | `'modal' \| 'drawer'` | `'modal'` | 弹窗形态 |
| `direction` | `'rtl' \| 'ltr' \| 'ttb' \| 'btt'` | 兜底为 `'rtl'` | Drawer 方向别名 |
| `placement` | `'top' \| 'right' \| 'bottom' \| 'left'` | 由 `direction` 推导 | Drawer 的显式停靠位置 |
| `drawerStyle` | `Record<string, any>` | `undefined` | Drawer 专用样式，取决于底层库是否支持 |
| `header` | `boolean` | `undefined` | 某些库使用的头部开关，例如 Arco Drawer |

### 遮罩与关闭行为

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `mask` | `boolean` | `true` | 是否显示遮罩 |
| `maskClosable` | `boolean` | 由 adapter 决定 | 点击遮罩是否关闭 |
| `closable` | `boolean` | `true` | 是否显示关闭入口 |
| `escToClose` | `boolean` | 由 adapter 决定 | 是否允许按 `Esc` 关闭 |
| `popupContainer` | `string \| HTMLElement \| null` | `undefined` | 某些库支持的挂载容器配置 |
| `renderToBody` | `boolean` | 由 adapter 决定 | 偏 Arco 语义的 body 渲染开关 |

### 外观与样式钩子

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `simple` | `boolean` | `undefined` | Arco 的 simple 模式 |
| `draggable` | `boolean` | `true` | 是否允许拖拽。Vue3 内置弹窗会直接使用 |
| `modalClass` | `string \| any[]` | `undefined` | 外层弹窗 class |
| `modalStyle` | `Record<string, any>` | `undefined` | 外层弹窗 style |
| `bodyClass` | `string \| any[]` | `undefined` | body 包裹层 class |
| `bodyStyle` | `Record<string, any>` | `undefined` | body 包裹层 style |
| `contentClass` | `string \| any[]` | `undefined` | 内容容器 class |
| `contentStyle` | `Record<string, any>` | `undefined` | 内容容器 style |
| `maskStyle` | `Record<string, any>` | `undefined` | 遮罩层 style |

### 底部按钮与组件事件

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `btns` | `DialogButton[] \| false` | 默认生成取消 + 确定 | 底部按钮。传 `false` 表示不渲染 footer |
| `emit` | `string[]` | `undefined` | 组件事件名单，会自动绑定到 `onXxx` 处理器 |

### 动态处理器

形如 `onSure`、`onCancel`、`onClose`、`onSaved`、`onSave`、`emitSave` 的字段会在对应场景下被当作处理函数使用。

- `onSure` 会在组件暴露并执行 `sure()` 后触发
- `onCancel` 会在组件暴露并执行 `cancel()` 后触发
- `onClose` 会在原生关闭请求或组件发出 `close` 事件时触发
- `onSaved` 对应 `emit: ['saved']`
- `emitSave` 也会与 `save` 事件配对

## DialogRender

`render` 支持以下三种形式：

| 形式 | 说明 |
| --- | --- |
| 组件对象 | 渲染 Vue 组件，并自动绑定 `defaultProps` 与事件 |
| 渲染函数 | 接收 `{ h, row }` 并返回渲染结果 |
| 字符串 | 渲染简单文本内容 |

### 组件暴露方法

当 `render` 是组件时，宿主层会尝试调用组件实例上的方法：

- `sure()`
- `cancel()`
- `close()`
- 与 footer 按钮 `value` 同名的方法

如果方法返回 `true`，宿主层会认为这次操作已由组件自行处理，不再自动关闭弹窗。

## DialogButton

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | 必填 | 按钮文本 |
| `value` | `string` | 必填 | 动作名，也用于匹配组件暴露方法和外部处理器名 |
| `loading` | `boolean` | `false` | 加载状态 |
| `disabled` | `boolean` | `false` | 禁用状态 |
| `size` | `string` | `'default'` | 会透传给底层按钮组件 |
| `type` | `string` | `undefined` | 语义类型，例如 `primary` |
| `status` | `string` | `undefined` | 语义状态，例如 `danger` |
| `props` | `Record<string, any>` | `undefined` | 额外按钮参数，会与标准参数合并 |

### 默认按钮

如果没有传 `btns`，包会自动生成：

```ts
[
  { label: '取消', value: 'cancel' },
  { label: '确定', value: 'sure', type: 'primary' },
]
```

## Adapter 协议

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

### 编写 adapter 时的建议

- `name` 要稳定且唯一
- `runtime` 必须与入口匹配
- `uiLibrary` 用来参与安装时的 adapter 解析
- `render(context)` 负责把包的统一参数映射到底层 UI 组件
- 对于不支持的参数，可以忽略，但最好在文档中说明支持范围

## 功能支持矩阵

| 功能 | Vue3 内置 PC | Arco | Element Plus | Naive UI | Ant Design Vue | Vant 3 | NutUI 3 | Vue2 库 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Modal | yes | yes | yes | yes | yes | yes | yes | yes |
| Drawer | yes | yes | yes | yes | yes | no | no | 各库支持度不同 |
| 拖拽 | yes | 库原生支持 | no | no | no | no | no | no |
| `uiProps` 透传 | n/a | yes | yes | yes | yes | yes | yes | yes |
| 偏移动端 | no | no | no | no | no | yes | yes | 视库而定 |

## 推荐使用方式

- 明确传入 `uiLibrary`
- `useBuiltinModal: true` 只建议用于 Vue3 桌面端项目
- Vue3 建议保留 `fallbackToBuiltin: true` 作为兜底
- 如果宿主项目没有全局注册组件，建议显式传入 `components`
- 如果你希望完全掌控弹窗渲染，使用 `adapter`
