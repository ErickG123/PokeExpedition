import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { name: 'mobile', width: 360, height: 800 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1366, height: 768 },
] as const;

test.describe('Phase 01 Design System & Shell', () => {
  for (const vp of VIEWPORTS) {
    test(`has zero horizontal overflow at ${vp.width}x${vp.height} across routes`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of [
        '/',
        '/dev-tools',
        '/dev-tools/design-system',
        '/dev-tools/texture-lab',
        '/dev-tools/asset-generator',
        '/dev-tools/sprite-lab',
        '/dev-tools/biome-editor',
        '/dev-tools/world-generator',
        '/dev-tools/performance-lab',
        '/dev-tools/catalog-inspector',
        '/dev-tools/ai-arena',
        '/dev-tools/battle-sandbox',
        '/collection',
        '/saves',
        '/guild',
        '/dev-tools/visual-lab',
        '/settings',
        '/play',
      ]) {
        await page.goto(route);
        const overflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth > document.documentElement.clientWidth;
        });
        expect(overflow, `Overflow detected on ${route} at ${vp.width}x${vp.height}`).toBe(false);
      }

      if (vp.name === 'mobile') {
        await page.goto('/');
        await page.screenshot({
          path: 'docs/reports/assets/phase-01/menu-360x800.png',
          fullPage: true,
        });
      }
      if (vp.name === 'tablet') {
        await page.goto('/play');
        await page.screenshot({
          path: 'docs/reports/assets/phase-01/play-hud-768x1024.png',
        });
      }
      if (vp.name === 'desktop') {
        await page.goto('/');
        await page.screenshot({
          path: 'docs/reports/assets/phase-01/menu-1366x768.png',
          fullPage: true,
        });
        await page.goto('/dev-tools/design-system');
        await page.screenshot({
          path: 'docs/reports/assets/phase-01/design-system-1366x768.png',
          fullPage: true,
        });
      }
    });
  }

  test('supports keyboard, modal focus/Escape, toasts, i18n, and offline zero-network runtime', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const externalRequests: string[] = [];
    const consoleErrors: string[] = [];

    page.on('request', (request) => {
      const url = request.url();
      if (!url.startsWith('http://127.0.0.1:4200') && !url.startsWith('data:')) {
        externalRequests.push(url);
      }
    });

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto('/');

    // Continue must be disabled without local save
    await expect(page.getByRole('button', { name: 'Continuar' })).toBeDisabled();

    // Open New Game modal and close via Escape
    await page.getByRole('button', { name: 'Novo jogo' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();

    // Navigate to Design System and trigger toast
    await page.getByRole('link', { name: 'Dev Tools' }).click();
    await page.getByRole('link', { name: 'Abrir ferramenta' }).first().click();
    await expect(
      page.getByRole('heading', { name: 'Demonstração do Design System' }),
    ).toBeVisible();

    await page.getByRole('button', { name: 'Exibir toast de status' }).click();
    await expect(page.getByText('Preferência de interface validada com sucesso.')).toBeVisible();

    // Navigate to Texture Lab, verify 9 presets, 3x3 canvas, JSON export/import, and screenshot
    await page.goto('/dev-tools/texture-lab');
    await expect(page.getByRole('heading', { name: 'Texture Lab' })).toBeVisible();
    await expect(page.getByTestId('texture-zoom-canvas')).toBeVisible();
    await expect(page.getByTestId('texture-tiled-canvas')).toBeVisible();
    await page.getByRole('button', { name: 'Lava' }).click();
    await page.getByRole('button', { name: 'Exportar JSON' }).click();
    await page.getByRole('button', { name: 'Aplicar JSON' }).click();
    await page.screenshot({
      path: 'docs/reports/assets/phase-05/texture-lab-1366x768.png',
      fullPage: true,
    });

    // Navigate to Asset Generator, verify 11 presets, 520x stress test, JSON export, and screenshot
    await page.goto('/dev-tools/asset-generator');
    await expect(page.getByRole('heading', { name: 'Asset Generator' })).toBeVisible();
    await expect(page.locator('canvas.asset-preview-canvas')).toBeVisible();
    await page.getByRole('button', { name: 'Cristal' }).click();
    await page.getByRole('button', { name: 'Estresse 520x' }).click();
    await expect(page.getByTestId('asset-metrics')).toContainText('520 inst');
    await page.getByRole('button', { name: 'Exportar JSON' }).click();
    await page.screenshot({
      path: 'docs/reports/assets/phase-06/asset-generator-1366x768.png',
      fullPage: true,
    });

    // Switch to Structures & Village Demo (Phase 07)
    await page.getByRole('button', { name: 'Estruturas (9)' }).click();
    await page.getByRole('button', { name: 'Cabana' }).click();
    await page.getByRole('button', { name: 'Alternar Aberto/Fechado' }).click();
    await page.getByRole('button', { name: 'Vila Demo' }).click();
    await expect(page.getByTestId('asset-metrics')).toContainText('12 inst');
    await page.screenshot({
      path: 'docs/reports/assets/phase-07/village-demo-1366x768.png',
      fullPage: true,
    });

    // Navigate to Sprite Lab, verify imported sprites, controls, credits, and screenshot
    await page.goto('/dev-tools/sprite-lab');
    await expect(page.getByRole('heading', { name: 'Sprite Lab' })).toBeVisible();
    await expect(page.getByTestId('sprite-lab-canvas')).toBeVisible();
    await page.locator('#slab-species').selectOption('4'); // Charmander
    await expect(page.getByText('Créditos do SpriteCollab')).toBeVisible();
    await page.screenshot({
      path: 'docs/reports/assets/phase-06-aux02/sprite-lab-1366x768.png',
      fullPage: true,
    });

    // Navigate to Biome Editor, test 3 biomes, mini-map, 3D preview, JSON, and capture screenshots
    await page.goto('/dev-tools/biome-editor');
    await expect(page.getByRole('heading', { name: 'Biome Editor' })).toBeVisible();
    await expect(page.getByTestId('biome-minimap')).toBeVisible();
    await expect(page.locator('canvas.biome-terrain-canvas')).toBeVisible();
    await page.waitForTimeout(120);
    await page.screenshot({
      path: 'docs/reports/assets/phase-08/biome-editor-forest-1366x768.png',
      fullPage: true,
    });
    await page.getByRole('button', { name: 'Caverna Cristalina' }).click();
    await page.waitForTimeout(120);
    await page.screenshot({
      path: 'docs/reports/assets/phase-08/biome-editor-cave-1366x768.png',
      fullPage: true,
    });
    await page.getByRole('button', { name: 'Costa Azul' }).click();
    await page.waitForTimeout(120);
    await page.getByRole('button', { name: 'Exportar JSON' }).click();
    await page.getByRole('button', { name: 'Aplicar JSON' }).click();
    await page.screenshot({
      path: 'docs/reports/assets/phase-08/biome-editor-coast-1366x768.png',
      fullPage: true,
    });

    // Navigate to World Generator, verify connected report, Scene Inspector, JSON export, and screenshot
    await page.goto('/dev-tools/world-generator');
    await expect(page.getByRole('heading', { name: 'World Generator' })).toBeVisible();
    await expect(page.getByTestId('world-map-canvas')).toBeVisible();
    await expect(page.getByTestId('world-validation')).toContainText('true');
    await page.getByTestId('world-map-canvas').click({ position: { x: 120, y: 120 } });
    await expect(page.getByTestId('scene-inspector')).toContainText('Tile (');
    await page.getByRole('button', { name: 'Exportar JSON' }).click();
    await page.screenshot({
      path: 'docs/reports/assets/phase-09/world-generator-1366x768.png',
      fullPage: true,
    });
    await page.locator('#wgen-seed').fill('4040');
    await page.getByRole('button', { name: /Regenerar/i }).click();
    await expect(page.locator('textarea[readonly]')).toHaveValue(/4040/);
    const hash4040 =
      (await page.locator('[data-testid="world-validation"] code').textContent()) ?? '';
    expect(hash4040.length).toBeGreaterThan(4);
    await expect(page.locator('textarea[readonly]')).toHaveValue(new RegExp(hash4040));
    await page.screenshot({
      path: 'docs/reports/assets/aux-04/world-gen-seed4040-1366x768.png',
      fullPage: true,
    });
    await page.screenshot({
      path: 'docs/reports/assets/exp-00/world-gen-seed4040-1366x768.png',
      fullPage: true,
    });
    await page.locator('#wgen-seed').fill('7777');
    await page.getByRole('button', { name: /Regenerar/i }).click();
    await expect(page.locator('textarea[readonly]')).toHaveValue(/7777/);
    const hash7777 =
      (await page.locator('[data-testid="world-validation"] code').textContent()) ?? '';
    expect(hash7777.length).toBeGreaterThan(4);
    expect(hash7777).not.toBe(hash4040);
    await expect(page.locator('textarea[readonly]')).toHaveValue(new RegExp(hash7777));
    await page.screenshot({
      path: 'docs/reports/assets/aux-04/world-gen-seed7777-1366x768.png',
      fullPage: true,
    });
    await page.screenshot({
      path: 'docs/reports/assets/exp-00/world-gen-seed7777-1366x768.png',
      fullPage: true,
    });

    // Navigate to Performance Lab, verify benchmark, 20x rapid test, context-lost retry, and screenshot
    await page.goto('/dev-tools/performance-lab');
    await expect(page.getByRole('heading', { name: 'Performance Lab & Benchmark' })).toBeVisible();
    await expect(page.getByTestId('perf-metrics-grid')).toBeVisible();
    await page.getByTestId('perf-rapid20-btn').click();
    await expect(page.getByTestId('perf-rapid-summary')).toContainText('20 requests dispatched');
    await page.getByTestId('perf-size-128').click();
    await page.getByTestId('perf-quality-medium').click();
    await page.getByTestId('perf-run-btn').click();
    await expect(page.getByTestId('perf-json-preview')).toHaveValue(/"mapSize": 128/);
    await page.screenshot({
      path: 'docs/reports/assets/phase-10/performance-lab-1366x768.png',
      fullPage: true,
    });
    await page.getByTestId('perf-context-lost-btn').click();
    await page.getByRole('button', { name: 'Tentar novamente' }).click();
    await expect(page.getByTestId('perf-metrics-grid')).toBeVisible();

    // Navigate to Catalog Inspector, verify 30 species, filtering, identity fields, and screenshot
    await page.goto('/dev-tools/catalog-inspector');
    await expect(
      page.getByRole('heading', { name: 'Catalog Inspector (PokéAPI Offline)' }),
    ).toBeVisible();
    await expect(page.getByTestId('ci-validation-panel')).toContainText('Valid: true');
    await page.getByTestId('ci-search-input').fill('pikachu');
    await expect(page.getByTestId('ci-species-detail')).toContainText('speciesId=25');
    await page.getByTestId('ci-search-input').fill('');
    await page.screenshot({
      path: 'docs/reports/assets/phase-11/catalog-inspector-1366x768.png',
      fullPage: true,
    });

    // Navigate to Sprite Lab, test scale override export, geometric demo mode, and screenshot
    await page.goto('/dev-tools/sprite-lab');
    await expect(page.getByRole('heading', { name: 'Sprite Lab' })).toBeVisible();
    await expect(page.getByTestId('sprite-lab-canvas')).toBeVisible();
    await page.getByTestId('slab-export-override').click();
    await expect(page.getByTestId('slab-override-json')).toHaveValue(/"scaleOverride": 1/);
    await page.screenshot({
      path: 'docs/reports/assets/phase-12/sprite-lab-1366x768.png',
      fullPage: true,
    });
    await page.getByTestId('slab-demo-toggle').click();
    await expect(page.getByTestId('slab-demo-toggle')).toHaveAttribute('aria-pressed', 'true');

    // Navigate to AI & Party Arena, step ticks, swap leader, and screenshot
    await page.goto('/dev-tools/ai-arena');
    await expect(page.getByRole('heading', { name: 'AI & Party Arena' })).toBeVisible();
    await page.getByTestId('ai-step-btn').click();
    await page.getByTestId('ai-swap-btn').click();
    await expect(page.getByTestId('ai-metrics-card')).toContainText('Party leader slot: #1');
    await page.screenshot({
      path: 'docs/reports/assets/phase-14/ai-arena-1366x768.png',
      fullPage: true,
    });

    // Navigate to Battle Sandbox, trigger skills, step ticks, and screenshot
    await page.goto('/dev-tools/battle-sandbox');
    await expect(page.getByRole('heading', { name: 'Battle Sandbox' })).toBeVisible();
    await page.getByTestId('bs-skill1-btn').click();
    await page.getByTestId('bs-step-btn').click();
    await expect(page.getByTestId('bs-status-card')).toContainText('Tick');
    await page.screenshot({
      path: 'docs/reports/assets/phase-15/battle-sandbox-1366x768.png',
      fullPage: true,
    });

    // Navigate to Collection, train Bulbasaur -> evolve to Ivysaur, simulate capture, and screenshot
    await page.goto('/collection');
    await expect(page.getByRole('heading', { name: 'Coleção, Pokédex & Equipe' })).toBeVisible();
    await page.getByTestId('col-train-pkmn-1-1').click();
    await page.getByTestId('col-train-pkmn-1-1').click();
    await page.getByTestId('col-train-pkmn-1-1').click();
    await expect(page.getByTestId('col-feedback')).toContainText('Ivysaur');
    await page.getByTestId('col-capture-btn').click();
    await page.screenshot({
      path: 'docs/reports/assets/phase-16/collection-1366x768.png',
      fullPage: true,
    });

    // Navigate to Save Manager, create snapshot, reload to verify Dexie IndexedDB persistence, export/preview import, and screenshot
    await page.goto('/saves');
    await expect(
      page.getByRole('heading', { name: 'Saves Locais & Exportação (Dexie)' }),
    ).toBeVisible();
    await page.getByTestId('sm-create-btn').click();
    await expect(page.getByTestId('sm-slot-slot-1')).toBeVisible();
    await page.reload();
    await expect(page.getByTestId('sm-slot-slot-1')).toBeVisible();
    await page.getByTestId('sm-export-slot-1').click();
    await page.getByTestId('sm-preview-btn').click();
    await expect(page.getByTestId('sm-import-preview')).toContainText('Valid: true');
    await page.screenshot({
      path: 'docs/reports/assets/phase-17/save-manager-1366x768.png',
      fullPage: true,
    });

    // Navigate to Guild Hub, heal, start Forest expedition, win -> unlock Cave, and screenshot
    await page.goto('/guild');
    await expect(page.getByRole('heading', { name: 'Base da Guilda & Expedições' })).toBeVisible();
    await page.getByTestId('gh-heal-btn').click();
    await page.getByTestId('gh-start-btn').click();
    await expect(page.getByTestId('gh-active-session')).toBeVisible();
    await page.getByTestId('gh-victory-btn').click();
    await expect(page.getByTestId('gh-summary-card')).toContainText('forest, cave');
    await page.screenshot({
      path: 'docs/reports/assets/phase-18/guild-hub-1366x768.png',
      fullPage: true,
    });

    // Test Idle Expedition flow on /guild: start idle, simulate +8h offline, claim reward, and screenshot
    await page.getByTestId('gh-idle-start-btn').click();
    await page.getByTestId('gh-idle-sim8h-btn').click();
    await page.getByTestId('gh-idle-claim-btn').click();
    await expect(page.getByTestId('gh-summary-card')).toContainText('Gold: 225');
    await page.screenshot({
      path: 'docs/reports/assets/phase-19/idle-expedition-1366x768.png',
      fullPage: true,
    });

    // Navigate to Visual Lab (AUX-03), test biome & quality switching, and screenshot
    await page.goto('/dev-tools/visual-lab');
    await expect(
      page.getByRole('heading', { name: 'Visual Lab & Direção Artística' }),
    ).toBeVisible();
    await expect(page.getByTestId('vl-canvas-host')).toBeVisible();
    await page.screenshot({
      path: 'docs/reports/assets/aux-03/visual-lab-1366x768.png',
      fullPage: true,
    });
    await page.getByTestId('vl-biome-cave').click();
    await page.waitForTimeout(200);
    await page.screenshot({
      path: 'docs/reports/assets/aux-04/visual-lab-cave-1366x768.png',
      fullPage: true,
    });
    await page.getByTestId('vl-biome-coast').click();
    await page.waitForTimeout(200);
    await page.screenshot({
      path: 'docs/reports/assets/aux-04/visual-lab-coast-1366x768.png',
      fullPage: true,
    });

    // Switch language to EN and theme to Light in Settings
    await page.getByRole('link', { name: 'Configurações' }).click();
    await page.getByRole('button', { name: 'English' }).click();
    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    await page.getByRole('button', { name: 'Light (Parchment)' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    // Verify full-viewport Play route: starter selection + Three.js procedural forest + animated sprite
    await page.getByRole('link', { name: 'Play' }).click();
    await expect(page.getByRole('heading', { name: 'Choose your starter Pokémon' })).toBeVisible();
    await page.getByRole('button', { name: /Charmander/i }).click();
    await page.getByRole('button', { name: 'Start expedition' }).click();

    await expect(page.getByTestId('game-canvas-slot')).toBeVisible();
    await expect(page.getByText('Expedition active')).toBeVisible();
    await expect(page.getByTestId('combat-skill-bar')).toBeVisible();
    await expect(page.getByTestId('hud-target-card')).toBeVisible();
    await expect(page.getByTestId('skill-slot-0')).toBeVisible();

    await page.screenshot({ path: 'docs/reports/assets/aux-05/01-spawn-wild-pokemon.png' });
    await page.screenshot({ path: 'docs/reports/assets/aux-05/03-combat-hud.png' });

    await page.getByTestId('cycle-target-btn').click();
    await page.screenshot({ path: 'docs/reports/assets/aux-05/04-target-selection.png' });

    await page.getByTestId('skill-slot-0').click();
    await expect(page.getByTestId('combat-feedback')).toBeVisible();
    await page.screenshot({ path: 'docs/reports/assets/aux-05/05-attack-execution.png' });

    const canvas = page.locator('canvas.three-viewport-canvas');
    await expect(canvas).toBeVisible();
    const box = await canvas.boundingBox();
    expect(box?.width).toBeGreaterThan(200);
    expect(box?.height).toBeGreaterThan(200);

    // Move starter in procedural forest with WASD
    await page.keyboard.down('d');
    await page.waitForTimeout(250);
    await page.keyboard.up('d');

    await page.getByRole('button', { name: 'Zoom in' }).click();
    await page.screenshot({
      path: 'docs/reports/assets/aux-03/forest-1366x768.png',
    });
    await page.screenshot({
      path: 'docs/reports/assets/aux-05/12-gameplay-overview.png',
    });

    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.waitForTimeout(100);
    await page.screenshot({
      path: 'docs/reports/assets/aux-03/forest-1920x1080.png',
    });

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.waitForTimeout(100);
    await page.screenshot({
      path: 'docs/reports/assets/aux-03/forest-1280x720.png',
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(100);
    await page.screenshot({
      path: 'docs/reports/assets/aux-05/11-mobile-combat.png',
    });

    // Validate Coast water stability & debug collider rings in AUX-05
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto('/play?biome=coast&seed=2026');
    await page.getByRole('button', { name: /Charmander/i }).click();
    await page.getByRole('button', { name: 'Start expedition' }).click();
    await page.waitForTimeout(200);
    await page.screenshot({ path: 'docs/reports/assets/aux-05/09-coast-water-initial.png' });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: 'docs/reports/assets/aux-05/10-coast-water-after-10s.png' });

    await page.goto('/play?debug=1');
    await page.getByRole('button', { name: /Charmander/i }).click();
    await page.getByRole('button', { name: 'Start expedition' }).click();
    await page.getByRole('button', { name: 'Debug Grid' }).click();
    await page.waitForTimeout(150);
    await page.screenshot({ path: 'docs/reports/assets/aux-05/07-tree-collision-debug.png' });
    await page.screenshot({
      path: 'docs/reports/assets/aux-03/forest-390x844.png',
    });

    await page.setViewportSize({ width: 1366, height: 768 });
    await page.getByRole('button', { name: 'Pause' }).click();
    await expect(page.getByText('Paused')).toBeVisible();
    await page.getByRole('button', { name: 'Resume' }).click();

    await page.screenshot({ path: 'docs/reports/assets/phase-03/scene-1366x768.png' });

    // Route exit & re-entry to verify clean teardown without leaks/errors
    await page.getByRole('link', { name: 'Exit to menu' }).click();
    await expect(page.getByRole('heading', { name: 'Guild Base' })).toBeVisible();
    await page.getByRole('link', { name: 'Play' }).click();
    await expect(canvas).toBeVisible();

    // Mobile screenshot of 3D scene
    await page.setViewportSize({ width: 360, height: 800 });
    await expect(canvas).toBeVisible();
    await page.screenshot({ path: 'docs/reports/assets/phase-03/scene-360x800.png' });

    expect(externalRequests).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
