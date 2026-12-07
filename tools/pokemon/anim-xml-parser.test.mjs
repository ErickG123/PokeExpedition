import assert from 'node:assert/strict';
import test from 'node:test';
import { parseAnimDataXml } from './anim-xml-parser.mjs';

test('parses AnimData.xml and resolves CopyOf animations', () => {
  const xml = `<?xml version="1.0" ?>
  <AnimData>
    <ShadowSize>2</ShadowSize>
    <Anims>
      <Anim>
        <Name>Walk</Name>
        <Index>0</Index>
        <FrameWidth>40</FrameWidth>
        <FrameHeight>48</FrameHeight>
        <Durations><Duration>4</Duration><Duration>6</Duration></Durations>
      </Anim>
      <Anim>
        <Name>Strike</Name>
        <Index>1</Index>
        <CopyOf>Walk</CopyOf>
      </Anim>
    </Anims>
  </AnimData>`;

  const parsed = parseAnimDataXml(xml);
  assert.equal(parsed.shadowSize, 2);
  assert.equal(parsed.anims.length, 2);
  assert.equal(parsed.anims[0].frameWidth, 40);
  assert.deepEqual(parsed.anims[1].durations, [4, 6]);
  assert.equal(parsed.anims[1].frameHeight, 48);
});
