import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, relative, resolve, sep } from 'node:path';
import ts from 'typescript';

const ALLOWED_TOP_LEVEL_APP_DIRS = new Set(['core', 'shared', 'features', 'game-engine', 'layout']);

const FORBIDDEN_ENGINE_PACKAGES = ['@angular/', 'three', 'dexie'];
const INLINE_HTML_RE =
  /^\s*<(div|section|header|footer|main|nav|button|span|p|h[1-6]|ul|li|form|input|app-[a-z-]+)\b[^>]*>/i;
const INLINE_CSS_RE = /display\s*:\s*(flex|grid|block)\s*;[\s\S]*padding\s*:/i;

function toPosix(p) {
  return p.split(sep).join('/');
}

function collectTsFiles(dir, out = []) {
  if (!existsSync(dir)) {
    return out;
  }
  for (const entry of readdirSync(dir)) {
    const full = resolve(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      collectTsFiles(full, out);
    } else if (entry.endsWith('.ts') && !entry.endsWith('.d.ts') && !entry.endsWith('.spec.ts')) {
      out.push(full);
    }
  }
  return out;
}

function getLineCol(sourceFile, node) {
  const pos = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile));
  return { line: pos.line + 1, column: pos.character + 1 };
}

function createViolation(code, file, line, column, message, suggestion) {
  return { code, file: toPosix(file), line, column, message, suggestion };
}

function getPropertyNameText(nameNode) {
  if (ts.isIdentifier(nameNode) || ts.isStringLiteral(nameNode)) {
    return nameNode.text;
  }
  return '';
}

function getStringLiteralValue(expr) {
  if (ts.isStringLiteral(expr) || ts.isNoSubstitutionTemplateLiteral(expr)) {
    return expr.text;
  }
  return null;
}

function resolveRelativeImport(fromFile, specifier) {
  const baseDir = dirname(fromFile);
  const candidates = [
    resolve(baseDir, `${specifier}.ts`),
    resolve(baseDir, specifier, 'index.ts'),
    resolve(baseDir, specifier),
  ];
  for (const c of candidates) {
    if (existsSync(c) && statSync(c).isFile()) {
      return c;
    }
  }
  return null;
}

function findCircularDependencies(graph, rootDir) {
  const violations = [];
  const state = new Map(); // 0=unvisited, 1=visiting, 2=visited
  const stack = [];
  const reportedCycles = new Set();

  function dfs(node) {
    state.set(node, 1);
    stack.push(node);

    for (const next of graph.get(node) ?? []) {
      const nextState = state.get(next) ?? 0;
      if (nextState === 1) {
        const idx = stack.indexOf(next);
        const cycle = stack.slice(idx).map((p) => toPosix(relative(rootDir, p)));
        const key = [...cycle].sort().join('|');
        if (!reportedCycles.has(key)) {
          reportedCycles.add(key);
          violations.push(
            createViolation(
              'ARCH-010',
              relative(rootDir, node),
              1,
              1,
              `Circular dependency detected: ${[...cycle, cycle[0]].join(' -> ')}`,
              'Break the cycle by extracting shared contracts into a *.model.ts file.',
            ),
          );
        }
      } else if (nextState === 0) {
        dfs(next);
      }
    }

    stack.pop();
    state.set(node, 2);
  }

  for (const node of graph.keys()) {
    if ((state.get(node) ?? 0) === 0) {
      dfs(node);
    }
  }
  return violations;
}

export function validateArchitecture(rootDir) {
  const appDir = resolve(rootDir, 'src/app');
  const files = collectTsFiles(appDir);
  const violations = [];
  const importGraph = new Map();

  let inlineTemplatesCount = 0;
  let inlineStylesCount = 0;
  let interfacesOutsideModelsCount = 0;
  let typeAliasesOutsideModelsCount = 0;

  // ARCH-014: Check top-level directories under src/app
  if (existsSync(appDir)) {
    for (const entry of readdirSync(appDir)) {
      const full = resolve(appDir, entry);
      if (statSync(full).isDirectory() && !ALLOWED_TOP_LEVEL_APP_DIRS.has(entry)) {
        violations.push(
          createViolation(
            'ARCH-014',
            relative(rootDir, full),
            1,
            1,
            `Unexpected top-level directory "${entry}" in src/app/.`,
            'Organize code under core/, shared/, features/, game-engine/, or layout/.',
          ),
        );
      }
    }
  }

  for (const filePath of files) {
    const relPath = toPosix(relative(rootDir, filePath));
    const sourceText = readFileSync(filePath, 'utf8');
    const sourceFile = ts.createSourceFile(filePath, sourceText, ts.ScriptTarget.Latest, true);
    const isModelFile = relPath.endsWith('.model.ts');
    const isPureEngineFile =
      relPath.startsWith('src/app/game-engine/domain/') ||
      relPath.startsWith('src/app/game-engine/simulation/') ||
      relPath.startsWith('src/app/game-engine/procedural/');
    const isGameEngineFile = relPath.startsWith('src/app/game-engine/');

    const deps = [];
    importGraph.set(filePath, deps);

    function visit(node) {
      // ARCH-005: Interface outside .model.ts
      if (ts.isInterfaceDeclaration(node) && !isModelFile) {
        interfacesOutsideModelsCount++;
        const { line, column } = getLineCol(sourceFile, node);
        violations.push(
          createViolation(
            'ARCH-005',
            relPath,
            line,
            column,
            `Interface "${node.name.text}" declared outside a .model.ts file.`,
            `Move "${node.name.text}" into a dedicated *.model.ts file in the same functional context.`,
          ),
        );
      }

      // ARCH-006: Type alias outside .model.ts
      if (ts.isTypeAliasDeclaration(node) && !isModelFile) {
        typeAliasesOutsideModelsCount++;
        const { line, column } = getLineCol(sourceFile, node);
        violations.push(
          createViolation(
            'ARCH-006',
            relPath,
            line,
            column,
            `Type alias "${node.name.text}" declared outside a .model.ts file.`,
            `Move "${node.name.text}" into a dedicated *.model.ts file in the same functional context.`,
          ),
        );
      }

      // Import boundary checks (ARCH-007, ARCH-008, ARCH-009, ARCH-010, ARCH-013)
      if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
        const spec = node.moduleSpecifier.text;
        const { line, column } = getLineCol(sourceFile, node);

        if (isPureEngineFile) {
          for (const pkg of FORBIDDEN_ENGINE_PACKAGES) {
            if (spec === pkg || spec.startsWith(pkg)) {
              violations.push(
                createViolation(
                  'ARCH-009',
                  relPath,
                  line,
                  column,
                  `Pure game-engine layer imports forbidden dependency "${spec}".`,
                  'Remove Angular, Three.js, and Dexie imports from domain/simulation/procedural layers.',
                ),
              );
            }
          }
        } else if (isGameEngineFile && spec.startsWith('@angular/')) {
          violations.push(
            createViolation(
              'ARCH-009',
              relPath,
              line,
              column,
              `Game Engine file imports Angular dependency "${spec}".`,
              'Keep game-engine/ independent from Angular; bridge through Angular services.',
            ),
          );
        }

        if (spec.startsWith('.')) {
          const resolved = resolveRelativeImport(filePath, spec);
          if (resolved) {
            deps.push(resolved);
            const targetRel = toPosix(relative(rootDir, resolved));

            if (
              relPath.startsWith('src/app/shared/') &&
              targetRel.startsWith('src/app/features/')
            ) {
              violations.push(
                createViolation(
                  'ARCH-007',
                  relPath,
                  line,
                  column,
                  `Shared module imports from feature "${targetRel}".`,
                  'Shared modules must remain independent of features.',
                ),
              );
            }

            if (relPath.startsWith('src/app/core/') && targetRel.startsWith('src/app/features/')) {
              violations.push(
                createViolation(
                  'ARCH-008',
                  relPath,
                  line,
                  column,
                  `Core module imports from feature "${targetRel}".`,
                  'Core modules must remain independent of features.',
                ),
              );
            }

            const srcMatch = /^src\/app\/features\/([^/]+)\//.exec(relPath);
            const dstMatch = /^src\/app\/features\/([^/]+)\//.exec(targetRel);
            if (
              srcMatch &&
              dstMatch &&
              srcMatch[1] !== dstMatch[1] &&
              !targetRel.endsWith('.model.ts') &&
              !targetRel.endsWith('/index.ts')
            ) {
              violations.push(
                createViolation(
                  'ARCH-013',
                  relPath,
                  line,
                  column,
                  `Feature "${srcMatch[1]}" imports private file "${targetRel}" from feature "${dstMatch[1]}".`,
                  'Use public contracts (*.model.ts or index.ts) for cross-feature integration.',
                ),
              );
            }
          }
        }
      }

      // Angular @Component checks (ARCH-001, ARCH-002, ARCH-003, ARCH-004, ARCH-011, ARCH-012)
      if (ts.isClassDeclaration(node)) {
        const decorators = ts.getDecorators(node) ?? [];
        for (const dec of decorators) {
          if (!ts.isCallExpression(dec.expression)) {
            continue;
          }
          const decName = dec.expression.expression.getText(sourceFile);
          const { line, column } = getLineCol(sourceFile, dec);

          if (decName === 'Component') {
            if (!relPath.endsWith('.component.ts') && relPath !== 'src/app/app.ts') {
              violations.push(
                createViolation(
                  'ARCH-012',
                  relPath,
                  line,
                  column,
                  '@Component class must reside in a *.component.ts file.',
                  'Rename file to follow *.component.ts convention.',
                ),
              );
            }

            const arg = dec.expression.arguments[0];
            if (arg && ts.isObjectLiteralExpression(arg)) {
              let hasTemplateUrl = false;
              let hasStyleUrl = false;

              for (const prop of arg.properties) {
                if (!ts.isPropertyAssignment(prop)) {
                  continue;
                }
                const propName = getPropertyNameText(prop.name);

                if (propName === 'template') {
                  inlineTemplatesCount++;
                  const pLoc = getLineCol(sourceFile, prop);
                  violations.push(
                    createViolation(
                      'ARCH-001',
                      relPath,
                      pLoc.line,
                      pLoc.column,
                      'Inline "template" property is forbidden in @Component.',
                      'Move template to an external *.component.html file and use templateUrl.',
                    ),
                  );
                } else if (propName === 'styles') {
                  inlineStylesCount++;
                  const pLoc = getLineCol(sourceFile, prop);
                  violations.push(
                    createViolation(
                      'ARCH-002',
                      relPath,
                      pLoc.line,
                      pLoc.column,
                      'Inline "styles" property is forbidden in @Component.',
                      'Move styles to an external *.component.scss file and use styleUrl.',
                    ),
                  );
                } else if (propName === 'templateUrl') {
                  hasTemplateUrl = true;
                  const tplVal = getStringLiteralValue(prop.initializer);
                  if (tplVal) {
                    const target = resolve(dirname(filePath), tplVal);
                    if (!existsSync(target)) {
                      const pLoc = getLineCol(sourceFile, prop);
                      violations.push(
                        createViolation(
                          'ARCH-011',
                          relPath,
                          pLoc.line,
                          pLoc.column,
                          `Referenced templateUrl "${tplVal}" does not exist.`,
                          'Create the referenced HTML template file or fix templateUrl.',
                        ),
                      );
                    }
                  }
                } else if (propName === 'styleUrl' || propName === 'styleUrls') {
                  hasStyleUrl = true;
                  if (propName === 'styleUrl') {
                    const styleVal = getStringLiteralValue(prop.initializer);
                    if (styleVal) {
                      const target = resolve(dirname(filePath), styleVal);
                      if (!existsSync(target)) {
                        const pLoc = getLineCol(sourceFile, prop);
                        violations.push(
                          createViolation(
                            'ARCH-011',
                            relPath,
                            pLoc.line,
                            pLoc.column,
                            `Referenced styleUrl "${styleVal}" does not exist.`,
                            'Create the referenced SCSS file or fix styleUrl.',
                          ),
                        );
                      }
                    }
                  } else if (ts.isArrayLiteralExpression(prop.initializer)) {
                    for (const el of prop.initializer.elements) {
                      const styleVal = getStringLiteralValue(el);
                      if (styleVal) {
                        const target = resolve(dirname(filePath), styleVal);
                        if (!existsSync(target)) {
                          const pLoc = getLineCol(sourceFile, el);
                          violations.push(
                            createViolation(
                              'ARCH-011',
                              relPath,
                              pLoc.line,
                              pLoc.column,
                              `Referenced styleUrls entry "${styleVal}" does not exist.`,
                              'Create the referenced SCSS file or fix styleUrls.',
                            ),
                          );
                        }
                      }
                    }
                  }
                }
              }

              if (!hasTemplateUrl) {
                violations.push(
                  createViolation(
                    'ARCH-003',
                    relPath,
                    line,
                    column,
                    '@Component must specify an external templateUrl.',
                    'Add templateUrl pointing to an external *.component.html file.',
                  ),
                );
              }
              if (!hasStyleUrl) {
                violations.push(
                  createViolation(
                    'ARCH-004',
                    relPath,
                    line,
                    column,
                    '@Component must specify an external styleUrl or styleUrls.',
                    'Add styleUrl pointing to an external *.component.scss file.',
                  ),
                );
              }
            }
          }
        }
      }

      // ARCH-015: Evident inline HTML/CSS string literals in Angular UI files (excluding game-engine)
      if (
        !isGameEngineFile &&
        (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
      ) {
        const text = node.text;
        if (INLINE_HTML_RE.test(text) || INLINE_CSS_RE.test(text)) {
          const { line, column } = getLineCol(sourceFile, node);
          violations.push(
            createViolation(
              'ARCH-015',
              relPath,
              line,
              column,
              'Evident inline HTML or CSS string detected in Angular TypeScript file.',
              'Move HTML/CSS markup into external .html/.scss files.',
            ),
          );
        }
      }

      ts.forEachChild(node, visit);
    }

    visit(sourceFile);
  }

  const cycleViolations = findCircularDependencies(importGraph, rootDir);
  violations.push(...cycleViolations);

  return {
    filesScanned: files.length,
    metrics: {
      inlineTemplates: inlineTemplatesCount,
      inlineStyles: inlineStylesCount,
      interfacesOutsideModels: interfacesOutsideModelsCount,
      typeAliasesOutsideModels: typeAliasesOutsideModelsCount,
      circularDependencies: cycleViolations.length,
      totalViolations: violations.length,
    },
    violations,
  };
}
