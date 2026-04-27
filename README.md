# jishuya-modal

`jishuya-modal` gives business code one stable dialog API. Your app keeps one calling style, while the package decides whether to proxy an existing UI library dialog or use its own built-in implementation.

## Documentation

- Chinese README: [README.zh-CN.md](./README.zh-CN.md)
- API reference: [docs/API.md](./docs/API.md)
- Chinese API reference: [docs/API.zh-CN.md](./docs/API.zh-CN.md)

## Core Idea

- The business-side API stays the same
- Runtime implementation changes by `Vue2 / Vue3`
- Adapter selection changes by `uiLibrary`

That means you can keep writing code like this:

```ts
addDialog({
  title: 'Delete Project',
  render: DeleteProjectDialogContent,
  defaultProps: {
    projectName: project.name,
  },
  btns: [
    { label: 'Cancel', value: 'cancel' },
    { label: 'Delete', value: 'sure', status: 'danger' },
  ],
  onSure: () => {
    removeProject(project.id);
  },
});
```

Then choose at install time:

- which UI library to proxy
- whether to use the built-in dialog
- whether Vue3 should fall back to the built-in dialog when no adapter is available

## Install

```bash
npm i jishuya-modal
```

## Entrypoints

- `jishuya-modal/vue3`
- `jishuya-modal/vue2`

The root package export mainly exposes shared types.

## Vue3 Quick Start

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

Business-side usage:

```ts
import { addDialog, closeAll } from 'jishuya-modal/vue3';
```

If you do not want auto-mount:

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

## Vue2 Quick Start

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

Business-side usage:

```ts
import { addDialog, closeDialog } from 'jishuya-modal/vue2';
```

## Built-In Dialog

The built-in dialog support is intentionally scoped:

- Supported: `Vue3 + PC`
- Not supported: `Vue2`
- Not intended as the primary path for mobile UI libraries

Example:

```ts
createJishuyaModalVue3({
  uiLibrary: 'none',
  useBuiltinModal: true,
})
```

## Supported Adapters

Vue3 adapters included now:

- `arco`
- `element-plus`
- `naive-ui`
- `ant-design-vue`
- `vant3`
- `nutui3`
- built-in Vue3 PC fallback

Vue2 adapters included now:

- `element-ui`
- `ant-design-vue`
- `view-design`
- `vant2`
- `nutui2`

## Passing Components Explicitly

If the consuming project does not globally register UI library components, pass them explicitly during installation:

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

This is more reliable than trying to infer components from the runtime app context.

## Local Playground

The package includes a Vue3 playground here:

```text
examples/vue3-playground
```

From the package root:

```bash
npm run install:playground
npm run dev:playground
```

The playground covers:

- adapter tab switching on one page
- built-in Vue3 PC dialog
- `arco`
- `element-plus`
- `naive-ui`
- `ant-design-vue`
- `vant3`
- `nutui3`
- string `render`
- component `render`
- `defaultProps`
- exposed component methods such as `sure()` / `close()`
- `emit: ['close', 'save']`
- drawer mode
- runtime log output

## Testing

Release-oriented checks are built into the repo:

```bash
npm run test:core
npm run test:playground
npm run check:release
```

What they cover:

- core dialog manager behavior
- adapter resolution
- built-in fallback behavior
- Vue3 playground interaction smoke tests
- open, close, form submit, event emit, drawer flow
- built-in drag behavior
- `npm pack --dry-run`

## API Reference

For full option tables and value ranges, see:

- [docs/API.md](./docs/API.md)
- [docs/API.zh-CN.md](./docs/API.zh-CN.md)
