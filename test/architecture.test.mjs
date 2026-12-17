// Giữ ranh giới giữa các lớp. Xem docs/ARCHITECTURE.md.
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import test from 'node:test';

const root = resolve('src');
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const files = walk(root).filter((f) => /\.tsx?$/.test(f));
const slash = (p) => p.replace(/\\/g, '/');
const name = (file) => slash(relative(root, file));

/** Mọi import/export-from: { spec, typeOnly, target }; target là đường dẫn trong src, null nếu là thư viện. */
function imports(file) {
  const code = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
  const found = [...code.matchAll(/^(?:import|export)(\s+type)?\b[^'";]*?from\s+['"]([^'"]+)['"]|^import\s+['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]\s*\)/gm)];
  return found.map((m) => {
    const spec = m[2] ?? m[3] ?? m[4];
    return { spec, typeOnly: Boolean(m[1]), target: spec.startsWith('.') ? slash(relative(root, resolve(dirname(file), spec))) : null };
  });
}

const layerOf = (path) => {
  const [first, second] = path.split('/');
  if (first === 'features') return `features/${second}`;
  return first.replace(/\.tsx?$/, '');
};

/** Lớp nào được dùng lớp nào. */
const ALLOWED = {
  domain: [],
  i18n: ['domain'],
  services: ['domain'],
  ui: ['domain', 'services', 'i18n'],
  infra: ['domain', 'services', 'i18n'],
  testing: ['domain', 'services'],
  config: [],
};
function allowed(from, to) {
  if (from === to || from === 'app') return true;
  if (from.startsWith('features/')) return ['domain', 'services', 'ui', 'i18n'].includes(to);
  return (ALLOWED[from] ?? []).includes(to);
}

const violations = (check) => files.flatMap((file) => imports(file).filter((i) => check(name(file), i)).map((i) => `${name(file)} -> ${i.spec}`));

test('đọc được import (chặn test rỗng)', () => {
  assert.ok(files.flatMap(imports).filter((i) => i.target).length > 100);
});

test('mỗi lớp chỉ import lớp được phép', () => {
  assert.deepEqual(violations((from, { target }) => target && !allowed(layerOf(from), layerOf(target))), []);
});

test('chỉ composition root được import infra', () => {
  assert.deepEqual(violations((from, { target }) => !from.startsWith('infra/') && from !== 'app/createServices.ts' && target?.startsWith('infra/')), []);
});

test('domain và phần chữ là TypeScript thuần, không thư viện', () => {
  const pure = (from) => from.startsWith('domain/') || (from.startsWith('i18n/') && from !== 'i18n/LangContext.tsx');
  assert.deepEqual(files.map(name).filter((f) => pure(f) && f.endsWith('.tsx')), []);
  assert.deepEqual(violations((from, { target }) => pure(from) && !target), []);
});

test('file mà node nạp phải ghi đuôi .ts trong import', () => {
  const loadedByNode = (from) => /^(domain|i18n|infra|testing)\//.test(from) && from.endsWith('.ts') && !from.startsWith('infra/health/');
  assert.deepEqual(violations((from, { spec, typeOnly, target }) => loadedByNode(from) && target && !typeOnly && !/\.tsx?$/.test(spec)), []);
});

test('app chỉ gọi feature qua index', () => {
  assert.deepEqual(violations((from, { target }) => from.startsWith('app/') && target && /^features\/[^/]+\/./.test(target)), []);
});

test('Health: đủ ba file, chỉ composition root dùng và không ghi đuôi nền tảng', () => {
  for (const file of ['health.ios.ts', 'health.android.ts', 'health.d.ts']) assert.ok(existsSync(join(root, 'infra/health', file)), file);
  assert.ok(!existsSync(join(root, 'infra/health/health.ts')), 'health.ts sẽ che mất hai file theo nền tảng');
  const users = files.flatMap((f) => imports(f).filter((i) => /infra\/health\/health/.test(i.target ?? '')).map((i) => `${name(f)} ${i.spec}`));
  assert.deepEqual(users, ['app/createServices.ts ../infra/health/health']);
});
