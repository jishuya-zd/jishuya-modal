import { spawn } from 'node:child_process';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const playgroundDir = path.join(rootDir, 'examples', 'vue3-playground');

const args = process.argv.slice(2);

const getArgValue = (flag) => {
  const exactIndex = args.findIndex((item) => item === flag);
  if (exactIndex >= 0) {
    return args[exactIndex + 1];
  }

  const prefix = `${flag}=`;
  const inline = args.find((item) => item.startsWith(prefix));
  return inline ? inline.slice(prefix.length) : undefined;
};

const hasFlag = (flag) => args.includes(flag);

const headed = hasFlag('--headed');
const inputUrl = getArgValue('--url');
const requestedPort = Number(getArgValue('--port') || 4175);

const resolveNpmProcess = (...npmArgs) => {
  if (process.platform === 'win32') {
    return {
      command: process.env.ComSpec || 'cmd.exe',
      args: ['/c', 'npm', ...npmArgs],
    };
  }

  return {
    command: 'npm',
    args: npmArgs,
  };
};

const importPlaywright = async () => {
  try {
    return await import('playwright');
  } catch (error) {
    const details = error instanceof Error ? error.message : String(error);
    throw new Error(
      `未找到 playwright 依赖，请先在 jishuya-modal 根目录执行 \`npm install\`。\n原始错误: ${details}`,
    );
  }
};

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const stripAnsi = (value) => value.replace(/\u001b\[[0-9;]*m/g, '');
const waitForExit = (child, timeout = 3000) =>
  new Promise((resolve) => {
    const timer = setTimeout(() => resolve(false), timeout);
    child.once('exit', () => {
      clearTimeout(timer);
      resolve(true);
    });
  });

const startPlaygroundServer = async (port) => {
  return await new Promise((resolve, reject) => {
    const npmProcess = resolveNpmProcess(
      '--prefix',
      playgroundDir,
      'run',
      'dev',
      '--',
      '--host',
      '127.0.0.1',
      '--port',
      String(port),
      '--force',
    );

    const child = spawn(
      npmProcess.command,
      npmProcess.args,
      {
        cwd: rootDir,
        stdio: ['ignore', 'pipe', 'pipe'],
        env: process.env,
      },
    );

    let settled = false;
    let combinedOutput = '';

    const finishResolve = (value) => {
      if (settled) {
        return;
      }

      settled = true;
      resolve(value);
    };

    const finishReject = (error) => {
      if (settled) {
        return;
      }

      settled = true;
      void stopServer(child).finally(() => reject(error));
    };

    const inspectChunk = (chunk) => {
      const text = String(chunk);
      combinedOutput += text;
      const normalizedText = stripAnsi(text);

      const urlMatch = normalizedText.match(/http:\/\/127\.0\.0\.1:\d+\//);
      if (urlMatch) {
        finishResolve({
          child,
          url: urlMatch[0],
        });
      }
    };

    child.stdout.on('data', inspectChunk);
    child.stderr.on('data', inspectChunk);

    child.once('error', (error) => {
      finishReject(error);
    });

    child.once('exit', (code) => {
      if (!settled) {
        finishReject(
          new Error(
            `playground 启动失败，退出码: ${String(code)}\n输出信息:\n${combinedOutput.trim() || '(empty)'}`,
          ),
        );
      }
    });

    setTimeout(() => {
      finishReject(
        new Error(`等待 playground 启动超时。\n当前输出:\n${combinedOutput.trim() || '(empty)'}`),
      );
    }, 30000);
  });
};

const stopServer = async (child) => {
  if (!child) {
    return;
  }

  if (process.platform === 'win32') {
    if (!child.pid) {
      return;
    }

    await new Promise((resolve) => {
      const killer = spawn(
        process.env.ComSpec || 'cmd.exe',
        ['/c', 'taskkill', '/pid', String(child.pid), '/t', '/f'],
        {
          cwd: rootDir,
          stdio: 'ignore',
        },
      );

      killer.once('exit', () => resolve());
      killer.once('error', () => resolve());
    });

    await waitForExit(child, 3000);
    return;
  }

  child.kill('SIGTERM');
  const exited = await waitForExit(child, 3000);
  if (!exited) {
    child.kill('SIGKILL');
    await waitForExit(child, 1500);
  }
};

const hardCloseAll = async (page) => {
  await page.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    const target = buttons.find((button) => button.textContent?.includes('关闭全部弹窗'));
    target?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
  await delay(600);
};

const getLogTexts = async (page) => {
  return await page.locator('[data-log-item]').allTextContents();
};

const hasLogContaining = async (page, expected) => {
  const texts = await getLogTexts(page);
  return texts.some((text) => text.includes(expected));
};

const assertLogContaining = async (page, expected, label) => {
  const matched = await hasLogContaining(page, expected);
  if (!matched) {
    throw new Error(`${label} 未找到预期日志: ${expected}`);
  }
};

const openAction = async (page, action) => {
  await page.locator(`[data-action="${action}"]`).click({ force: true });
  await delay(700);
};

const clickDialogAction = async (page, label) => {
  const candidates = [
    page.getByRole('button', { name: label }).last(),
    page.locator('button').filter({ hasText: label }).last(),
    page
      .locator('.jm-dialog-plain__button, .arco-btn, .el-button, .ant-btn, .n-button, .van-button, .nut-button')
      .filter({ hasText: label })
      .last(),
    page.locator(`text=${label}`).last(),
  ];

  for (const candidate of candidates) {
    if ((await candidate.count()) > 0) {
      await candidate.click({ force: true, timeout: 5000 });
      await delay(500);
      return;
    }
  }

  throw new Error(`未找到可点击的弹窗按钮: ${label}`);
};

const testStringDialog = async (page, tab, results) => {
  console.log(`playground: ${tab.key} -> string`);
  await openAction(page, 'string-dialog');
  const stringText = await page.locator('body').textContent();
  results.push({
    tab: tab.key,
    mode: 'string',
    passed: /最简单的文本弹窗/.test(stringText || ''),
  });
  await hardCloseAll(page);
};

const testFormDialog = async (page, tab, results) => {
  console.log(`playground: ${tab.key} -> form`);
  const projectName = `Project-${tab.key}`;
  const ownerName = `Owner-${tab.key}`;

  await openAction(page, 'form-dialog');

  await page.locator('[data-dialog-field="name"]').last().fill(projectName);
  await page.locator('[data-dialog-field="owner"]').last().fill(ownerName);
  await clickDialogAction(page, '保存项目');
  await delay(900);

  const emitSavedOk = await hasLogContaining(page, `[${tab.key}] 表单组件 emit(saved): ${projectName} / ${ownerName}`);
  const onSureOk = await hasLogContaining(page, `[${tab.key}] 表单弹窗 onSure: ${projectName} / ${ownerName}`);

  results.push({
    tab: tab.key,
    mode: 'form',
    passed: emitSavedOk && onSureOk,
  });
};

const testEmitterDialog = async (page, tab, results) => {
  console.log(`playground: ${tab.key} -> emitter`);
  await openAction(page, 'emitter-dialog');

  await page.locator('[data-emitter-action="save"]').last().click({ force: true });
  await delay(500);
  const saveOk = await hasLogContaining(page, `[${tab.key}] EmitterDialogContent emit(save): 组件内部保存按钮已触发`);

  await page.locator('[data-emitter-action="close"]').last().click({ force: true });
  await delay(700);
  const closeOk = await hasLogContaining(page, `[${tab.key}] EmitterDialogContent emit(close) 后弹窗关闭`);

  results.push({
    tab: tab.key,
    mode: 'emitter',
    passed: saveOk && closeOk,
  });
};

const testDrawerDialog = async (page, tab, results) => {
  console.log(`playground: ${tab.key} -> drawer`);
  if (!tab.drawer) {
    await page.locator('[data-action="drawer-dialog"]').click({ force: true });
    await delay(400);
    results.push({
      tab: tab.key,
      mode: 'drawer-skip',
      passed: await hasLogContaining(page, `${tab.label} 当前未启用 drawer 示例，已跳过`),
    });
    return;
  }

  await openAction(page, 'drawer-dialog');
  const drawerText = await page.locator('body').textContent();
  const opened = /Drawer 测试/.test(drawerText || '');

  await clickDialogAction(page, '保存抽屉');
  await delay(900);
  const saved = await hasLogContaining(page, `[${tab.key}] Drawer 点击了保存`);

  results.push({
    tab: tab.key,
    mode: 'drawer',
    passed: opened && saved,
  });
};

const runRegression = async (baseUrl, headless) => {
  const { chromium } = await importPlaywright();
  const browser = await chromium.launch({ headless });
  const page = await browser.newPage({
    viewport: {
      width: 1440,
      height: 960,
    },
  });

  const pageErrors = [];
  const consoleErrors = [];

  page.on('pageerror', (error) => {
    pageErrors.push(String(error));
  });

  page.on('console', (message) => {
    if (message.type() === 'error' || message.type() === 'warning') {
      consoleErrors.push(`${message.type()}: ${message.text()}`);
    }
  });

  const tabs = [
    { key: 'arco', label: 'Arco 代理模式', drawer: true },
    { key: 'builtin', label: '内置弹窗模式', drawer: true },
    { key: 'element', label: 'Element Plus 代理模式', drawer: true },
    { key: 'antd', label: 'Ant Design Vue 代理模式', drawer: true },
    { key: 'naive', label: 'Naive UI 代理模式', drawer: true },
    { key: 'vant', label: 'Vant 代理模式', drawer: false },
    { key: 'nutui', label: 'NutUI 代理模式', drawer: false },
  ];

  const results = [];

  try {
    await page.goto(baseUrl, { waitUntil: 'networkidle' });

    for (const tab of tabs) {
      await hardCloseAll(page);
      await page.locator(`[data-adapter-tab="${tab.key}"]`).click({ force: true });
      await delay(300);

      await testStringDialog(page, tab, results);
      await testFormDialog(page, tab, results);
      await testEmitterDialog(page, tab, results);
      await testDrawerDialog(page, tab, results);
    }

    await page.locator('[data-adapter-tab="builtin"]').click({ force: true });
    await delay(300);
    await page.locator('[data-action="string-dialog"]').click({ force: true });
    await delay(700);

    const box = page.locator('.jm-dialog-plain__surface').first();
    const before = await box.boundingBox();
    if (!before) {
      throw new Error('未找到内置弹窗容器，无法验证拖拽功能。');
    }

    await page.mouse.move(before.x + 120, before.y + 20);
    await page.mouse.down();
    await page.mouse.move(before.x + 260, before.y + 100, { steps: 12 });
    await page.mouse.up();
    await delay(500);

    const after = await box.boundingBox();
    const drag = after
      ? {
          movedX: Math.round(after.x - before.x),
          movedY: Math.round(after.y - before.y),
        }
      : null;

    const failedResults = results.filter((item) => !item.passed);
    const dragPassed = !!drag && (Math.abs(drag.movedX) >= 60 || Math.abs(drag.movedY) >= 40);

    const summary = {
      url: baseUrl,
      results,
      drag,
      pageErrors,
      consoleErrors,
    };

    if (failedResults.length || !dragPassed || pageErrors.length || consoleErrors.length) {
      await page.screenshot({
        path: path.join(rootDir, 'playground-regression-failure.png'),
        fullPage: true,
      });

      throw new Error(
        `playground 回归测试失败:\n${JSON.stringify(summary, null, 2)}`,
      );
    }

    console.log(JSON.stringify(summary, null, 2));
  } finally {
    await browser.close();
  }
};

let serverChild = null;

const cleanup = async () => {
  await stopServer(serverChild);
};

process.on('SIGINT', async () => {
  await cleanup();
  process.exit(130);
});

process.on('SIGTERM', async () => {
  await cleanup();
  process.exit(143);
});

try {
  let targetUrl = inputUrl;

  if (!targetUrl) {
    const server = await startPlaygroundServer(requestedPort);
    serverChild = server.child;
    targetUrl = server.url;
  }

  await runRegression(targetUrl, !headed);
  await cleanup();
} catch (error) {
  await cleanup();
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
