// npm postinstall: apply the startup optimization only to a private, pinned copy.
import { createHash, randomUUID } from 'node:crypto';
import { readFileSync, realpathSync, renameSync, statSync, writeFileSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const root = realpathSync(resolve(import.meta.dirname, '..'));
const target = resolve(root, 'node_modules/@tintinweb/pi-subagents/src/index.ts');
const digest = source => createHash('sha256').update(source).digest('hex');

function install() {
  if (realpathSync(target) !== target || statSync(target).nlink !== 1) return false;
  const manifest = resolve(root, 'node_modules/@tintinweb/pi-subagents/package.json');
  if (JSON.parse(readFileSync(manifest, 'utf8')).version !== '0.27.0') return false;
  const original = readFileSync(target, 'utf8');
  const expected = '620f9189eff302c6f9a3d1b5c9ff8157fe597f9dc46231a42e53366579f8653b';
  if (digest(original) === expected) return true;
  if (digest(original) !== '4572d5228c402488a7927854ca0c776eae7ed759f4f2dc9b747c05beb0f3b763') return false;

  const patched = original
    .replace(`import { createWorkflowHost } from "./workflow/host.js";
`, ``)
    .replace(`import { runWorkflow } from "./workflow/runtime.js";
`, ``)
    .replace(`      const result = await runWorkflow({`, `      // 仅执行工作流时加载 worker 和 JSON Schema 依赖；保留启动注册和错误回报。
      const [{ runWorkflow }, { createWorkflowHost }] = await Promise.all([
        import("./workflow/runtime.js"), import("./workflow/host.js"),
      ]);
      const result = await runWorkflow({`);
  if (digest(patched) !== expected) return false;
  const temp = target + '.' + randomUUID();
  try {
    writeFileSync(temp, patched, { flag: 'wx' });
    if (readFileSync(target, 'utf8') !== original) return false;
    renameSync(temp, target);
  } finally {
    rmSync(temp, { force: true });
  }
  return true;
}

try {
  if (!install()) console.warn('[pi-subagents-lean] Skipping startup patch: shared or unexpected dependency.');
} catch (error) {
  console.warn('[pi-subagents-lean] Startup patch skipped:', error.message);
}
