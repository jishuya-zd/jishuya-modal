# jishuya-modal

`jishuya-modal` 提供一套稳定的业务弹窗 API。你的业务代码始终使用同一种调用方式，底层则由这个包决定是代理现有 UI 库的弹窗，还是使用包内置的弹窗实现。

## 文档导航

- English README: [README.md](./README.md)
- API 文档: [docs/API.zh-CN.md](./docs/API.zh-CN.md)
- English API: [docs/API.md](./docs/API.md)

## 核心设计

- 用户侧 API 保持一致
- 运行时实现按 `Vue2 / Vue3` 切换
- 适配器按 `uiLibrary` 切换

也就是说，你可以一直这样写业务代码：

```ts
addDialog({
  title: '删除项目',
  render: DeleteProjectDialogContent,
  defaultProps: {
    projectName: project.name,
  },
  btns: [
    { label: '取消', value: 'cancel' },
    { label: '删除', value: 'sure', status: 'danger' },
  ],
  onSure: () => {
    removeProject(project.id);
  },
});
```

然后在安装时决定：

- 代理哪个 UI 库的弹窗
- 是否启用包内置弹窗
- Vue3 在找不到适配器时是否回退到内置弹窗

## 安装

```bash
npm i jishuya-modal
```

## 入口

- `jishuya-modal/vue3`
- `jishuya-modal/vue2`

根导出主要暴露共享类型。

## Vue3 快速开始

```ts
import { createApp } from 'vue';
import App from './App.vue';
import { createJishuyaModalVue3 } from 'jishuya-modal/vue3';

const app = createApp(App);

app.use(
  createJishuyaModalVue3({
    uiLibrary: 'arco',
    useBuiltinModal: false,
    fallbackToBuiltin: true,
  }),
);

app.mount('#app');
```

业务侧调用：

```ts
import { addDialog, closeAll } from 'jishuya-modal/vue3';
```

如果你不想自动挂载宿主组件：

```ts
app.use(
  createJishuyaModalVue3({
    uiLibrary: 'element-plus',
    autoMount: false,
  }),
);
```

```vue
<template>
  <RouterView />
  <JmDialogHost />
</template>

<script setup lang="ts">
import { JmDialogHost } from 'jishuya-modal/vue3';
</script>
```

## Vue2 快速开始

```ts
import Vue from 'vue';
import App from './App.vue';
import { createJishuyaModalVue2 } from 'jishuya-modal/vue2';

Vue.use(
  createJishuyaModalVue2({
    uiLibrary: 'vant2',
  }),
);

new Vue({
  render: (h) => h(App),
}).$mount('#app');
```

业务侧调用：

```ts
import { addDialog, closeDialog } from 'jishuya-modal/vue2';
```

## 内置弹窗

包内置弹窗的定位是明确收敛的：

- 支持：`Vue3 + PC`
- 不支持：`Vue2`
- 不作为移动端 UI 库的主路径

例如：

```ts
createJishuyaModalVue3({
  uiLibrary: 'none',
  useBuiltinModal: true,
})
```

## 当前支持的适配器

内置 Vue3 adapter：

- `arco`
- `element-plus`
- `naive-ui`
- `ant-design-vue`
- `vant3`
- `nutui3`
- 内置 Vue3 PC 兜底弹窗

内置 Vue2 adapter：

- `element-ui`
- `ant-design-vue`
- `view-design`
- `vant2`
- `nutui2`

## 显式传入组件

如果业务项目没有全局注册 UI 库组件，建议在安装时显式传入：

```ts
app.use(
  createJishuyaModalVue3({
    uiLibrary: 'element-plus',
    components: {
      ElDialog,
      ElDrawer,
      ElButton,
    },
  }),
);
```

这比运行时去猜测组件来源更稳定。

## 本地 Playground

项目内置了一个 Vue3 测试页，目录在：

```text
examples/vue3-playground
```

在包根目录执行：

```bash
npm run install:playground
npm run dev:playground
```

Playground 覆盖内容：

- 单页 tab 切换不同 adapter
- 内置 Vue3 PC 弹窗
- `arco`
- `element-plus`
- `naive-ui`
- `ant-design-vue`
- `vant3`
- `nutui3`
- 字符串 `render`
- 组件 `render`
- `defaultProps`
- 组件暴露方法，如 `sure()` / `close()`
- `emit: ['close', 'save']`
- `drawer` 模式
- 运行日志输出

## 测试

仓库内已经补了面向发版的检查命令：

```bash
npm run test:core
npm run test:playground
npm run check:release
```

覆盖内容包括：

- 核心弹窗管理器行为
- adapter 解析逻辑
- 内置弹窗兜底行为
- Vue3 playground 交互 smoke test
- 打开、关闭、表单提交、事件派发、drawer 流程
- 内置弹窗拖拽
- `npm pack --dry-run`

## API 文档

完整的参数表、取值范围和适配说明请看：

- [docs/API.zh-CN.md](./docs/API.zh-CN.md)
- [docs/API.md](./docs/API.md)
