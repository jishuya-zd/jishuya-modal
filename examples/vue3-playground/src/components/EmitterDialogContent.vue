<script setup lang="ts">
const emit = defineEmits<{
  save: [message: string];
  close: [];
}>();

function emitSave() {
  emit('save', '组件内部保存按钮已触发');
}

function emitClose() {
  emit('close');
}
</script>

<template>
  <div class="emitter-panel">
    <p>
      这个组件不依赖底部默认按钮，而是完全由组件自己发出
      <code>save</code>
      和
      <code>close</code>
      事件。
    </p>

    <div class="emitter-actions">
      <button class="emitter-button primary" data-emitter-action="save" type="button" @click="emitSave">
        触发 save
      </button>
      <button class="emitter-button" data-emitter-action="close" type="button" @click="emitClose">
        触发 close
      </button>
    </div>
  </div>
</template>
