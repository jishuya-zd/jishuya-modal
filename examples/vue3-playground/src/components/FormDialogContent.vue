<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    state: {
      name: string;
      owner: string;
    };
    compact?: boolean;
  }>(),
  {
    compact: false,
  },
);

const emit = defineEmits<{
  saved: [payload: { name: string; owner: string }];
  close: [];
}>();

const summary = computed(() => `${props.state.name || '未命名'} / ${props.state.owner || '未知作者'}`);

function sure() {
  if (!props.state.name.trim() || !props.state.owner.trim()) {
    window.alert('请先把项目名称和作者填完整');
    return true;
  }

  emit('saved', {
    name: props.state.name.trim(),
    owner: props.state.owner.trim(),
  });
}

function close() {
  emit('close');
}

defineExpose({
  sure,
  close,
});
</script>

<template>
  <div class="dialog-form" :class="{ compact: props.compact }">
    <p class="dialog-intro">
      这个组件会通过 <code>defineExpose({ sure, close })</code> 把方法暴露给统一弹窗层调用。
    </p>

    <label class="field">
      <span>项目名称</span>
      <input
        v-model="props.state.name"
        data-dialog-field="name"
        type="text"
        placeholder="请输入项目名称"
      />
    </label>

    <label class="field">
      <span>作者</span>
      <input
        v-model="props.state.owner"
        data-dialog-field="owner"
        type="text"
        placeholder="请输入作者"
      />
    </label>

    <div class="summary-box">
      <strong>当前草稿</strong>
      <p>{{ summary }}</p>
    </div>

    <button class="inner-link" data-dialog-action="inner-close" type="button" @click="close">
      组件内部主动关闭
    </button>
  </div>
</template>
