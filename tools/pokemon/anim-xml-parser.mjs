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
      durations: a.durations.length > 0 ? a.durations : [...target.durations],
      rushFrame: a.rushFrame ?? target.rushFrame,
      hitFrame: a.hitFrame ?? target.hitFrame,
      returnFrame: a.returnFrame ?? target.returnFrame,
    };
  });

  return { shadowSize, anims: resolved };
}

/** Strict validator for AnimData.xml catching malformed tags, orphan CopyOf, and invalid dimensions/durations. */
export function validateAnimDataXml(xmlText) {
  const errors = [];
  if (
    typeof xmlText !== 'string' ||
    !/<AnimData[\s>]/i.test(xmlText) ||
    !/<\/AnimData>/i.test(xmlText)
  ) {
    return {
      valid: false,
      errors: ['Malformed XML: missing <AnimData> root element.'],
      shadowSize: 1,
      anims: [],
    };
  }

  const parsed = parseAnimDataXml(xmlText);
  if (parsed.anims.length === 0) {
    errors.push('AnimData.xml contains zero valid <Anim> entries.');
  }

  const names = new Set(parsed.anims.map((a) => a.name));
  for (const anim of parsed.anims) {
    if (anim.copyOf && !names.has(anim.copyOf)) {
      errors.push(`Animation "${anim.name}" has orphan CopyOf="${anim.copyOf}".`);
    }
    if (!Number.isInteger(anim.frameWidth) || anim.frameWidth <= 0) {
      errors.push(`Animation "${anim.name}" has invalid FrameWidth=${anim.frameWidth}.`);
    }
    if (!Number.isInteger(anim.frameHeight) || anim.frameHeight <= 0) {
      errors.push(`Animation "${anim.name}" has invalid FrameHeight=${anim.frameHeight}.`);
    }
    if (
      !Array.isArray(anim.durations) ||
      anim.durations.length === 0 ||
      anim.durations.some((d) => d <= 0)
    ) {
      errors.push(`Animation "${anim.name}" has missing or non-positive <Duration> entries.`);
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    shadowSize: parsed.shadowSize,
    anims: parsed.anims,
  };
}

/** Validates spritesheet pixel dimensions against FrameWidth, FrameHeight, frame count, and direction count. */
export function validateSpriteSheetDimensions({
  frameWidth,
  frameHeight,
  frameCount,
  directionCount,
  imageWidth,
  imageHeight,
}) {
  const errors = [];
  if (frameWidth <= 0 || frameHeight <= 0) {
    errors.push(`Invalid frame dimensions ${frameWidth}x${frameHeight}.`);
  }
  if (imageWidth < frameWidth * frameCount || imageWidth % frameWidth !== 0) {
    errors.push(
      `Sheet width ${imageWidth} incompatible with frameWidth=${frameWidth} x ${frameCount} frames.`,
    );
  }
  if (imageHeight < frameHeight * directionCount || imageHeight % frameHeight !== 0) {
    errors.push(
      `Sheet height ${imageHeight} incompatible with frameHeight=${frameHeight} x ${directionCount} directions.`,
    );
  }
  return { valid: errors.length === 0, errors };
}
