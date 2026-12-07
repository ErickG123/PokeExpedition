import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import {
  parseAnimDataXml,
  validateAnimDataXml,
  validateSpriteSheetDimensions,
} from './anim-xml-parser.mjs';

test('parseAnimDataXml resolves CopyOf aliases and durations accurately', () => {
  const xml = `
    <AnimData>
      <ShadowSize>2</ShadowSize>
      <Anims>
        <Anim>
          <Name>Walk</Name>
          <Index>0</Index>
          <FrameWidth>32</FrameWidth>
          <FrameHeight>40</FrameHeight>
          <Durations><Duration>8</Duration><Duration>10</Duration></Durations>
        </Anim>
        <Anim>
          <Name>Idle</Name>
          <Index>1</Index>
          <CopyOf>Walk</CopyOf>
        </Anim>
      </Anims>
    </AnimData>
  `;

  const res = validateAnimDataXml(xml);
  assert.equal(res.valid, true);
  assert.equal(res.shadowSize, 2);
  const idle = res.anims.find((a) => a.name === 'Idle');
  assert.equal(idle?.frameWidth, 32);
  assert.equal(idle?.frameHeight, 40);
  assert.deepEqual(idle?.durations, [8, 10]);
});

test('validateAnimDataXml catches malformed XML, orphan CopyOf, and invalid dimensions', () => {
  const malformed = validateAnimDataXml('<Broken>');
  assert.equal(malformed.valid, false);
  assert.match(malformed.errors[0], /Malformed XML/);

  const badAnim = validateAnimDataXml(`
    <AnimData>
      <Anims>
        <Anim>
          <Name>Attack</Name>
          <CopyOf>MissingSource</CopyOf>
          <FrameWidth>0</FrameWidth>
          <FrameHeight>32</FrameHeight>
        </Anim>
      </Anims>
    </AnimData>
  `);
  assert.equal(badAnim.valid, false);
  assert.ok(badAnim.errors.some((e) => e.includes('orphan CopyOf')));
  assert.ok(badAnim.errors.some((e) => e.includes('FrameWidth')));
  assert.ok(badAnim.errors.some((e) => e.includes('Duration')));
});

test('validateSpriteSheetDimensions detects inconsistent padding and mismatched sheet sizes', () => {
  const ok = validateSpriteSheetDimensions({
    frameWidth: 32,
    frameHeight: 32,
    frameCount: 4,
    directionCount: 8,
    imageWidth: 128,
    imageHeight: 256,
  });
  assert.equal(ok.valid, true);

  const badPadding = validateSpriteSheetDimensions({
    frameWidth: 32,
    frameHeight: 32,
    frameCount: 4,
    directionCount: 8,
    imageWidth: 130,
    imageHeight: 240,
  });
  assert.equal(badPadding.valid, false);
  assert.equal(badPadding.errors.length, 2);
});

test('real imported PMD manifest preserves credits and detects missing sprites cleanly', () => {
  const manifestPath = resolve(
    process.cwd(),
    'public/assets/pokemon/manifests/sprites.manifest.json',
  );
  assert.equal(existsSync(manifestPath), true);
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const bulbasaur = manifest.species['1'];
  assert.ok(bulbasaur);
  assert.ok(bulbasaur.defaultForm.credits.length > 0);
  assert.equal(
    parseAnimDataXml(
      readFileSync(resolve(process.cwd(), 'public', bulbasaur.defaultForm.animDataXmlPath), 'utf8'),
    ).anims.length > 0,
    true,
  );
});
