function extractTag(block, tagName) {
  const re = new RegExp(`<${tagName}>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const m = re.exec(block);
  return m ? m[1].trim() : null;
}

function extractIntTag(block, tagName) {
  const raw = extractTag(block, tagName);
  if (raw === null) {
    return undefined;
  }
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) ? n : undefined;
}

/** Parses PMD SpriteCollab AnimData.xml into a normalized structure. */
export function parseAnimDataXml(xmlText) {
  const shadowSize = extractIntTag(xmlText, 'ShadowSize') ?? 1;
  const anims = [];
  const animBlockRe = /<Anim>([\s\S]*?)<\/Anim>/gi;

  let match;
  while ((match = animBlockRe.exec(xmlText)) !== null) {
    const block = match[1];
    const name = extractTag(block, 'Name');
    if (!name) {
      continue;
    }

    const index = extractIntTag(block, 'Index') ?? anims.length;
    const copyOf = extractTag(block, 'CopyOf') ?? undefined;
    const frameWidth = extractIntTag(block, 'FrameWidth') ?? 0;
    const frameHeight = extractIntTag(block, 'FrameHeight') ?? 0;
    const rushFrame = extractIntTag(block, 'RushFrame');
    const hitFrame = extractIntTag(block, 'HitFrame');
    const returnFrame = extractIntTag(block, 'ReturnFrame');

    const durations = [];
    const durRe = /<Duration>(\d+)<\/Duration>/gi;
    let dMatch;
    while ((dMatch = durRe.exec(block)) !== null) {
      durations.push(Number.parseInt(dMatch[1], 10));
    }

    anims.push({
      name,
      index,
      copyOf,
      frameWidth,
      frameHeight,
      rushFrame,
      hitFrame,
      returnFrame,
      durations,
    });
  }

  // Resolve CopyOf references
  const byName = new Map(anims.map((a) => [a.name, a]));
  const resolved = anims.map((a) => {
    if (!a.copyOf) {
      return a;
    }
    const target = byName.get(a.copyOf);
    if (!target) {
      return a;
    }
    return {
      ...a,
      frameWidth: a.frameWidth || target.frameWidth,
      frameHeight: a.frameHeight || target.frameHeight,
      durations: a.durations.length > 0 ? a.durations : target.durations,
      rushFrame: a.rushFrame ?? target.rushFrame,
      hitFrame: a.hitFrame ?? target.hitFrame,
      returnFrame: a.returnFrame ?? target.returnFrame,
    };
  });

  return { shadowSize, anims: resolved };
}
