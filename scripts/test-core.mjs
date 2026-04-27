import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const importDist = async (relativePath) => {
  return await import(pathToFileURL(path.join(rootDir, 'dist', relativePath)).href);
};

const run = async () => {
  const { createDialogManager } = await importDist('core/manager.js');
  const { resolveVue3Adapter, resolveVue3AdapterByName, configureVue3Runtime, vue3DialogManager } =
    await importDist('vue3/runtime.js');
  const { resolveVue2Adapter, configureVue2Runtime, vue2DialogManager } =
    await importDist('vue2/runtime.js');

  {
    const manager = createDialogManager('vue3');
    const buttonSource = [{ label: '保存', value: 'sure', type: 'primary' }];
    const closePayloads = [];

    const dialog = manager.addDialog({
      title: '测试弹窗',
      render: 'hello',
      btns: buttonSource,
      callBack: (...args) => closePayloads.push(args),
    });

    assert.equal(dialog.visible, true, 'dialog should be visible by default');
    assert.equal(dialog.closable, true, 'dialog should be closable by default');
    assert.equal(dialog.mask, true, 'dialog should show mask by default');
    assert.equal(dialog.draggable, true, 'dialog should be draggable by default');
    assert.notEqual(dialog.buttons, buttonSource, 'buttons should be cloned');
    assert.notEqual(dialog.buttons[0], buttonSource[0], 'button item should be cloned');

    manager.closeDialog(dialog, undefined, 'done');
    assert.deepEqual(closePayloads, [['done']], 'close callback should receive scalar payloads');

    const dialog2 = manager.addDialog({
      render: 'world',
      callBack: (...args) => closePayloads.push(args),
    });
    manager.closeDialog(dialog2, undefined, ['a', 'b']);
    assert.deepEqual(closePayloads[1], ['a', 'b'], 'close callback should preserve array payloads');

    const dialog3 = manager.addDialog({
      render: 'native-close',
      callBack: (...args) => closePayloads.push(args),
    });
    manager.closeDialog(dialog3, undefined, undefined, true);
    assert.equal(closePayloads.length, 2, 'native close should not trigger callback');
  }

  {
    const manager = createDialogManager('vue3');
    let notifyCount = 0;
    const stop = manager.subscribe(() => {
      notifyCount += 1;
    });

    const first = manager.addDialog({ render: 'one' });
    const second = manager.addDialog({ render: 'two' });
    assert.equal(manager.getDialogs().length, 2, 'manager should track dialogs');
    manager.closeAll();
    assert.equal(manager.getDialogs().length, 0, 'closeAll should clear dialogs');
    assert.ok(notifyCount >= 4, 'subscribe should be notified for initial, add, add, closeAll');
    stop();
    manager.addDialog({ render: 'three' });
    assert.equal(manager.getDialogs().length, 1, 'manager should keep working after unsubscribe');
    manager.closeDialog(first, undefined, undefined, true);
    manager.closeDialog(second, undefined, undefined, true);
    manager.closeAll();
  }

  {
    vue3DialogManager.closeAll();
    configureVue3Runtime({
      uiLibrary: 'naive-ui',
      fallbackToBuiltin: true,
    });
    assert.equal(resolveVue3Adapter()?.name, 'naive-ui-vue3', 'should resolve Naive UI adapter by uiLibrary');
    assert.equal(
      resolveVue3AdapterByName('naive-ui-vue3')?.uiLibrary,
      'naive-ui',
      'should resolve adapter by explicit name',
    );

    configureVue3Runtime({
      uiLibrary: 'arco',
      useBuiltinModal: true,
    });
    assert.equal(resolveVue3Adapter()?.name, 'builtin-vue3-pc', 'built-in modal should override uiLibrary');

    const customVue3Adapter = {
      name: 'custom-vue3-test',
      runtime: 'vue3',
      uiLibrary: 'custom',
      render() {
        return null;
      },
    };
    configureVue3Runtime({
      uiLibrary: 'custom',
      adapter: customVue3Adapter,
    });
    assert.equal(resolveVue3Adapter()?.name, 'custom-vue3-test', 'custom vue3 adapter should take precedence');
  }

  {
    vue2DialogManager.closeAll();
    const warnings = [];
    configureVue2Runtime({
      uiLibrary: 'element-ui',
      useBuiltinModal: true,
      warn: (message) => warnings.push(message),
    });
    assert.equal(resolveVue2Adapter()?.name, 'element-ui-vue2', 'should resolve Element UI adapter');
    assert.equal(
      vue2DialogManager.getConfig().useBuiltinModal,
      false,
      'vue2 should ignore built-in modal option',
    );
    assert.equal(warnings.length, 1, 'vue2 should warn when built-in modal is requested');

    const customVue2Adapter = {
      name: 'custom-vue2-test',
      runtime: 'vue2',
      uiLibrary: 'custom',
      render() {
        return null;
      },
    };
    configureVue2Runtime({
      uiLibrary: 'custom',
      adapter: customVue2Adapter,
    });
    assert.equal(resolveVue2Adapter()?.name, 'custom-vue2-test', 'custom vue2 adapter should take precedence');
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        tests: [
          'dialog manager defaults and callback normalization',
          'dialog store subscription and closeAll',
          'vue3 adapter resolution and built-in override',
          'vue2 adapter resolution and built-in warning',
        ],
      },
      null,
      2,
    ),
  );
};

await run();
