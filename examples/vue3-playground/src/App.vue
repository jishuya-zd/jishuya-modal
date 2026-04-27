<script setup lang="ts">
import { computed, reactive, ref } from 'vue';

import { addDialog, closeAll } from 'jishuya-modal/vue3';

import EmitterDialogContent from './components/EmitterDialogContent.vue';
import FormDialogContent from './components/FormDialogContent.vue';

type PlaygroundAdapterTab = {
  key: string;
  label: string;
  detail: string;
  adapter: string;
  supportsDrawer: boolean;
};

const adapterTabs: PlaygroundAdapterTab[] = [
  {
    key: 'arco',
    label: 'Arco 代理模式',
    detail: '当前由 jishuya-modal 代理 Arco 的 Modal / Drawer',
    adapter: 'arco-vue3',
    supportsDrawer: true,
  },
  {
    key: 'builtin',
    label: '内置弹窗模式',
    detail: '当前走 jishuya-modal 自带的 Vue3 PC 弹窗',
    adapter: 'builtin-vue3-pc',
    supportsDrawer: true,
  },
  {
    key: 'element',
    label: 'Element Plus 代理模式',
    detail: '当前由 jishuya-modal 代理 Element Plus 的 Dialog / Drawer',
    adapter: 'element-plus-vue3',
    supportsDrawer: true,
  },
  {
    key: 'antd',
    label: 'Ant Design Vue 代理模式',
    detail: '当前由 jishuya-modal 代理 Ant Design Vue 的 Modal / Drawer',
    adapter: 'ant-design-vue3-playground',
    supportsDrawer: true,
  },
  {
    key: 'naive',
    label: 'Naive UI 代理模式',
    detail: '当前由 jishuya-modal 代理 Naive UI 的 Modal / Drawer',
    adapter: 'naive-ui-vue3',
    supportsDrawer: true,
  },
  {
    key: 'vant',
    label: 'Vant 代理模式',
    detail: '当前由 jishuya-modal 代理 Vant 的移动端 Dialog',
    adapter: 'vant3-vue3',
    supportsDrawer: false,
  },
  {
    key: 'nutui',
    label: 'NutUI 代理模式',
    detail: '当前由 jishuya-modal 代理 NutUI 的移动端 Dialog',
    adapter: 'nutui3-vue3',
    supportsDrawer: false,
  },
];

const activeAdapterKey = ref('arco');
const activityLog = ref<string[]>([]);
const projectDraft = reactive({
  name: '剪映项目 A',
  owner: 'jishuya',
});

const activeMode = computed(
  () => adapterTabs.find((item) => item.key === activeAdapterKey.value) ?? adapterTabs[0],
);
const orderedLog = computed(() => [...activityLog.value].reverse());

const pushLog = (message: string) => {
  activityLog.value.push(`${new Date().toLocaleTimeString()} - ${message}`);
};

function switchAdapter(key: string) {
  activeAdapterKey.value = key;
  pushLog(`已切换到 ${activeMode.value.label}`);
}

function openStringDialog() {
  addDialog({
    adapter: activeMode.value.adapter,
    title: '最简单的文本弹窗',
    width: '460px',
    render:
      '这个弹窗没有业务组件，直接传了字符串 render。它适合先确认统一 API 的最小能力是通的。',
    onSure: () => {
      pushLog(`[${activeMode.value.key}] 最简单的文本弹窗点击了确定`);
    },
  });
}

function openFormDialog() {
  addDialog({
    adapter: activeMode.value.adapter,
    title: '组件表单弹窗',
    width: activeMode.value.supportsDrawer ? '560px' : '92vw',
    render: FormDialogContent,
    defaultProps: {
      state: projectDraft,
    },
    btns: [
      {
        label: '取消',
        value: 'cancel',
      },
      {
        label: '保存项目',
        value: 'sure',
        type: 'primary',
      },
    ],
    emit: ['saved'],
    onSaved: (payload: { name: string; owner: string }) => {
      pushLog(`[${activeMode.value.key}] 表单组件 emit(saved): ${payload.name} / ${payload.owner}`);
    },
    onSure: () => {
      pushLog(`[${activeMode.value.key}] 表单弹窗 onSure: ${projectDraft.name} / ${projectDraft.owner}`);
    },
    onClose: () => {
      pushLog(`[${activeMode.value.key}] 表单弹窗被关闭`);
    },
  });
}

function openEmitterDialog() {
  addDialog({
    adapter: activeMode.value.adapter,
    title: '组件主动关闭测试',
    width: activeMode.value.supportsDrawer ? '520px' : '92vw',
    render: EmitterDialogContent,
    emit: ['close', 'save'],
    btns: false,
    onSave: (message: string) => {
      pushLog(`[${activeMode.value.key}] EmitterDialogContent emit(save): ${message}`);
    },
    onClose: () => {
      pushLog(`[${activeMode.value.key}] EmitterDialogContent emit(close) 后弹窗关闭`);
    },
  });
}

function openDrawerDialog() {
  if (!activeMode.value.supportsDrawer) {
    pushLog(`${activeMode.value.label} 当前未启用 drawer 示例，已跳过`);
    return;
  }

  addDialog({
    adapter: activeMode.value.adapter,
    title: 'Drawer 测试',
    type: 'drawer',
    direction: 'rtl',
    width: '460px',
    render: FormDialogContent,
    defaultProps: {
      state: projectDraft,
      compact: true,
    },
    btns: [
      {
        label: '关闭',
        value: 'cancel',
      },
      {
        label: '保存抽屉',
        value: 'sure',
        type: 'primary',
      },
    ],
    emit: ['saved'],
    onSaved: (payload: { name: string; owner: string }) => {
      pushLog(`[${activeMode.value.key}] Drawer 内部 emit(saved): ${payload.name} / ${payload.owner}`);
    },
    onSure: () => {
      pushLog(`[${activeMode.value.key}] Drawer 点击了保存`);
    },
  });
}

function clearLog() {
  activityLog.value = [];
}
</script>

<template>
  <main class="playground-shell">
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">jishuya-modal Playground</p>
        <h1>统一 API，本地直接切 Tab 看不同 UI 库弹窗</h1>
        <p class="hero-description">
          这个测试页专门用来验证 `addDialog(...)` 是否能在不同底层实现下保持同一套业务调用方式，而且不需要为了切换 UI 库重启开发服务。
        </p>

        <div class="adapter-tabs" role="tablist" aria-label="测试不同 UI 库适配器">
          <button
            v-for="tab in adapterTabs"
            :key="tab.key"
            class="adapter-tab"
            :class="{ active: activeAdapterKey === tab.key }"
            :data-adapter-tab="tab.key"
            type="button"
            @click="switchAdapter(tab.key)"
          >
            {{ tab.key }}
          </button>
        </div>
      </div>

      <div class="hero-meta">
        <span class="mode-badge">{{ activeMode.label }}</span>
        <strong>{{ activeMode.detail }}</strong>
        <p>
          当前页面已经同时注册好多套 UI 组件。上面切换 tab 后，再点下面的测试按钮，弹窗就会按当前 adapter 打开。
        </p>
      </div>
    </section>

    <section class="panel-grid">
      <article class="demo-panel">
        <header class="panel-head">
          <div>
            <p class="panel-kicker">基础能力</p>
            <h2>操作区</h2>
          </div>
          <button class="ghost-button" type="button" @click="closeAll()">关闭全部弹窗</button>
        </header>

        <div class="action-grid">
          <button class="action-card" data-action="string-dialog" type="button" @click="openStringDialog">
            <strong>字符串 render</strong>
            <span>验证最基础的打开、按钮回调和关闭流程。</span>
          </button>

          <button class="action-card" data-action="form-dialog" type="button" @click="openFormDialog">
            <strong>组件表单</strong>
            <span>验证 `defaultProps`、组件方法 `sure()`、外部 `onSure`。</span>
          </button>

          <button class="action-card" data-action="emitter-dialog" type="button" @click="openEmitterDialog">
            <strong>组件主动关闭</strong>
            <span>验证 `emit: ['close', 'save']` 这种业务通信方式。</span>
          </button>

          <button class="action-card" data-action="drawer-dialog" type="button" @click="openDrawerDialog">
            <strong>Drawer</strong>
            <span>
              {{
                activeMode.supportsDrawer
                  ? '验证同一 API 切换到抽屉型弹窗。'
                  : '当前模式主要验证移动端 Dialog，因此这里不会真正打开 drawer。'
              }}
            </span>
          </button>
        </div>
      </article>

      <article class="demo-panel">
        <header class="panel-head">
          <div>
            <p class="panel-kicker">运行观察</p>
            <h2>实时日志</h2>
          </div>
          <button class="ghost-button" type="button" @click="clearLog">清空日志</button>
        </header>

        <div class="log-list">
          <p v-if="!orderedLog.length" class="log-empty">这里会显示弹窗里的交互结果。</p>
          <p v-for="item in orderedLog" :key="item" class="log-item" data-log-item>
            {{ item }}
          </p>
        </div>
      </article>
    </section>
  </main>
</template>
