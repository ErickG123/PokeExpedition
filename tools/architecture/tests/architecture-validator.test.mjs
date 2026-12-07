import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { validateArchitecture } from '../validators/ast-validator.mjs';

function withTempWorkspace(setupFn) {
  const root = mkdtempSync(join(tmpdir(), 'poke-arch-test-'));
  try {
    mkdirSync(join(root, 'src/app/core'), { recursive: true });
    mkdirSync(join(root, 'src/app/shared'), { recursive: true });
    mkdirSync(join(root, 'src/app/features'), { recursive: true });
    mkdirSync(join(root, 'src/app/game-engine/domain'), { recursive: true });
    mkdirSync(join(root, 'src/app/game-engine/procedural'), { recursive: true });
    mkdirSync(join(root, 'src/app/game-engine/rendering'), { recursive: true });
    setupFn(root);
    return validateArchitecture(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function writeRel(root, relPath, content) {
  const full = join(root, relPath);
  mkdirSync(join(full, '..'), { recursive: true });
  writeFileSync(full, content, 'utf8');
}

test('accepts valid component with external template/scss, .model.ts, procedural, and Three.js/GLSL code', () => {
  const result = withTempWorkspace((root) => {
    writeRel(root, 'src/app/features/bag/bag.component.html', '<p>Bag</p>');
    writeRel(root, 'src/app/features/bag/bag.component.scss', ':host { display: block; }');
    writeRel(
      root,
      'src/app/features/bag/bag.model.ts',
      'export interface BagItem { id: string; }\nexport type BagSlot = number;\n',
    );
    writeRel(
      root,
      'src/app/features/bag/bag.component.ts',
      `import { Component } from '@angular/core';
const mathExpr = 'a < b && c > d';
@Component({
  selector: 'app-bag',
  templateUrl: './bag.component.html',
  styleUrl: './bag.component.scss',
})
export class BagComponent { readonly note = mathExpr; }`,
    );
    writeRel(
      root,
      'src/app/game-engine/procedural/noise.ts',
      'export function sample(x: number): number { return Math.sin(x); }',
    );
    writeRel(
      root,
      'src/app/game-engine/rendering/shader.ts',
      'export const VERTEX_SHADER = `void main() { gl_Position = vec4(0.0); }`;',
    );
  });

  assert.equal(result.violations.length, 0, JSON.stringify(result.violations, null, 2));
});

test('detects inline template (ARCH-001/003) and inline styles (ARCH-002/004)', () => {
  const result = withTempWorkspace((root) => {
    writeRel(
      root,
      'src/app/features/bad/bad.component.ts',
      `import { Component } from '@angular/core';
@Component({
  selector: 'app-bad',
  template: '<div>Hi</div>',
  styles: ['.x { color: red; }'],
})
export class BadComponent {}`,
    );
  });

  const codes = new Set(result.violations.map((v) => v.code));
  assert.ok(codes.has('ARCH-001'));
  assert.ok(codes.has('ARCH-002'));
  assert.ok(codes.has('ARCH-003'));
  assert.ok(codes.has('ARCH-004'));
});

test('detects interface in component/service (ARCH-005) and type alias in service (ARCH-006)', () => {
  const result = withTempWorkspace((root) => {
    writeRel(root, 'src/app/features/dex/dex.component.html', '<p>Dex</p>');
    writeRel(root, 'src/app/features/dex/dex.component.scss', ':host {}');
    writeRel(
      root,
      'src/app/features/dex/dex.component.ts',
      `import { Component } from '@angular/core';
interface LocalProps { count: number; }
@Component({ selector: 'app-dex', templateUrl: './dex.component.html', styleUrl: './dex.component.scss' })
export class DexComponent {}`,
    );
    writeRel(
      root,
      'src/app/features/dex/dex.service.ts',
      `export interface DexEntry { id: number; }
export type DexFilter = 'all' | 'seen';
export class DexService {}`,
    );
  });

  const arch005 = result.violations.filter((v) => v.code === 'ARCH-005');
  const arch006 = result.violations.filter((v) => v.code === 'ARCH-006');
  assert.equal(arch005.length, 2);
  assert.equal(arch006.length, 1);
});

test('detects circular dependencies (ARCH-010) and boundary violations (ARCH-007, 008, 009, 013)', () => {
  const result = withTempWorkspace((root) => {
    writeRel(root, 'src/app/features/alpha/a.ts', `import { b } from './b'; export const a = 1;`);
    writeRel(root, 'src/app/features/alpha/b.ts', `import { a } from './a'; export const b = 2;`);
    writeRel(root, 'src/app/features/beta/private.ts', `export const secret = 42;`);
    writeRel(
      root,
      'src/app/features/alpha/use-beta.ts',
      `import { secret } from '../beta/private'; export const x = secret;`,
    );
    writeRel(
      root,
      'src/app/shared/bad-shared.ts',
      `import { secret } from '../features/beta/private'; export const y = secret;`,
    );
    writeRel(
      root,
      'src/app/core/bad-core.ts',
      `import { secret } from '../features/beta/private'; export const z = secret;`,
    );
    writeRel(
      root,
      'src/app/game-engine/domain/bad-domain.ts',
      `import { Injectable } from '@angular/core'; export const k = Injectable;`,
    );
  });

  const codes = new Set(result.violations.map((v) => v.code));
  assert.ok(codes.has('ARCH-007'));
  assert.ok(codes.has('ARCH-008'));
  assert.ok(codes.has('ARCH-009'));
  assert.ok(codes.has('ARCH-010'));
  assert.ok(codes.has('ARCH-013'));
});

test('detects missing templateUrl and styleUrl files (ARCH-011)', () => {
  const result = withTempWorkspace((root) => {
    writeRel(
      root,
      'src/app/features/missing/missing.component.ts',
      `import { Component } from '@angular/core';
@Component({
  selector: 'app-missing',
  templateUrl: './does-not-exist.html',
  styleUrl: './does-not-exist.scss',
})
export class MissingComponent {}`,
    );
  });

  const arch011 = result.violations.filter((v) => v.code === 'ARCH-011');
  assert.equal(arch011.length, 2);
});
