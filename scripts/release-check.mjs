import { spawn } from 'node:child_process';
import process from 'node:process';

const commands = [
  ['npm', ['run', 'typecheck']],
  ['npm', ['run', 'build']],
  ['npm', ['run', 'test:core']],
  ['npm', ['run', 'build:playground']],
  ['npm', ['run', 'test:playground']],
  ['npm', ['pack', '--dry-run']],
];

const resolveCommand = (command, args) => {
  if (process.platform === 'win32') {
    return {
      command: process.env.ComSpec || 'cmd.exe',
      args: ['/c', command, ...args],
    };
  }

  return { command, args };
};

const runCommand = async (command, args) => {
  const target = resolveCommand(command, args);

  await new Promise((resolve, reject) => {
    const child = spawn(target.command, target.args, {
      cwd: process.cwd(),
      stdio: 'inherit',
      env: process.env,
    });

    child.once('error', reject);
    child.once('exit', (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(`Command failed: ${command} ${args.join(' ')}`));
    });
  });
};

for (const [command, args] of commands) {
  console.log(`\n> ${command} ${args.join(' ')}`);
  await runCommand(command, args);
}

console.log('\nrelease check passed');
