import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BASE_STRAP_HEIGHT,
  buildRemixDraft,
  buildSampleAnalytics,
  computeAnalyticsSummary,
  computeLanyardTetherGeometry,
  createDefaultBlock,
  cycleBlockColor,
  cycleTitleFont,
  DEFAULT_PAGE_CONFIG,
  getCardContrastClasses,
  getGridSpanClass,
  getTitleFontClass,
  normalizeProfile,
  PROFILE_THEME_PRESETS,
  sanitizeExternalUrl,
  sanitizeImageSource,
  STICKER_CATALOG,
  validateUsername,
} from './bentoLogic';

test('validateUsername enforces lowercase slug 3-20 chars', () => {
  assert.equal(validateUsername('kiran_01'), true);
  assert.equal(validateUsername('zine-studio'), true);
  assert.equal(validateUsername('ab'), false);
  assert.equal(validateUsername('bad name!'), false);
  assert.equal(validateUsername('waytoolongusername12345'), false);
});

test('sanitizeExternalUrl allows http/https/local assets and blocks javascript/data schemes', () => {
  assert.equal(sanitizeExternalUrl('https://are.na/kiran'), 'https://are.na/kiran');
  assert.equal(sanitizeExternalUrl('http://example.com'), 'http://example.com/');
  assert.equal(
    sanitizeExternalUrl('/src/assets/images/test.jpg'),
    '/src/assets/images/test.jpg'
  );
  assert.equal(sanitizeExternalUrl('are.na/demo'), 'https://are.na/demo');
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), undefined);
  assert.equal(sanitizeExternalUrl('data:text/html,<script>alert(1)</script>'), undefined);
});

test('getGridSpanClass maps sizes and full-width dividers accurately', () => {
  assert.equal(getGridSpanClass('1x1', 'smart_link'), 'col-span-1 row-span-1');
  assert.equal(getGridSpanClass('2x1', 'note'), 'col-span-2 row-span-1');
  assert.equal(getGridSpanClass('1x2', 'media'), 'col-span-1 row-span-2');
  assert.equal(getGridSpanClass('2x2', 'media'), 'col-span-2 row-span-2');
  assert.equal(
    getGridSpanClass('1x1', 'divider', false),
    'col-span-2 md:col-span-4 row-span-1'
  );
  assert.equal(getGridSpanClass('1x1', 'divider', true), 'col-span-2 row-span-1');
});

test('cycleBlockColor rotates through the 4 zine palette colors', () => {
  assert.equal(cycleBlockColor('#D4FF33'), '#B469FF');
  assert.equal(cycleBlockColor('#B469FF'), '#FFFFFF');
  assert.equal(cycleBlockColor('#FFFFFF'), '#141414');
  assert.equal(cycleBlockColor('#141414'), '#D4FF33');
});

test('getCardContrastClasses keeps high contrast on obsidian vs bright cards', () => {
  assert.equal(getCardContrastClasses('#141414').text, 'text-[#F4F4F2]');
  assert.equal(getCardContrastClasses('#B469FF').text, 'text-[#141414]');
  assert.equal(getCardContrastClasses('#D4FF33').text, 'text-[#141414]');
});

test('computeAnalyticsSummary aggregates views, clicks, CTR, and top block', () => {
  const blocks = [
    createDefaultBlock('smart_link', 'b1'),
    createDefaultBlock('note', 'b2'),
    createDefaultBlock('divider', 'd1'),
  ];
  const summary = computeAnalyticsSummary(
    'kiran',
    200,
    { b1: 30, b2: 20, d1: 99 },
    blocks,
    false
  );
  assert.equal(summary.totalViews, 200);
  assert.equal(summary.totalClicks, 50);
  assert.equal(summary.ctr, 25);
  assert.equal(summary.topBlock?.blockId, 'b1');
  assert.equal(summary.breakdown.length, 2);
});

test('buildSampleAnalytics returns deterministic positive preview metrics with realistic CTR', () => {
  const sample = buildSampleAnalytics(DEFAULT_PAGE_CONFIG.blocks);
  assert.equal(sample.isSample, true);
  assert.ok(sample.totalViews > 0);
  assert.ok(sample.totalClicks > 0);
  assert.ok(sample.ctr > 0 && sample.ctr <= 100);
  assert.ok(sample.breakdown.length > 0);
});

test('cycleTitleFont and getTitleFontClass rotate display, hand, and graffiti fonts', () => {
  assert.equal(cycleTitleFont(undefined), 'hand');
  assert.equal(cycleTitleFont('display'), 'hand');
  assert.equal(cycleTitleFont('hand'), 'graffiti');
  assert.equal(cycleTitleFont('graffiti'), 'display');

  assert.equal(getTitleFontClass('display'), 'font-display');
  assert.ok(getTitleFontClass('hand').includes('font-hand'));
  assert.ok(getTitleFontClass('graffiti').includes('font-graffiti'));
});

test('STICKER_CATALOG includes all 16 classic, Y2K, and halftone sticker entries', () => {
  const types = new Set(STICKER_CATALOG.map((s) => s.type));
  assert.equal(types.size, 16);
  for (const required of [
    'y2k_orbit',
    'pixel_cursor',
    'triple_bang',
    'halftone_burst',
    'lily_cutout',
    'paint_drip',
    'chrome_star',
    'halftone_camera',
    'halftone_headphones',
    'hand_camera',
    'halftone_pencil',
  ] as const) {
    assert.ok(types.has(required), `Missing ${required}`);
  }
});

test('sanitizeImageSource allows safe raster data URLs and gradients while blocking SVG/HTML data URLs', () => {
  assert.equal(
    sanitizeImageSource('data:image/png;base64,iVBORw0KGgo='),
    'data:image/png;base64,iVBORw0KGgo='
  );
  assert.equal(
    sanitizeImageSource('linear-gradient(135deg, #6E35D9 0%, #D4FF33 100%)'),
    'linear-gradient(135deg, #6E35D9 0%, #D4FF33 100%)'
  );
  assert.equal(sanitizeImageSource('data:image/svg+xml;base64,PHN2Zz4='), undefined);
  assert.equal(sanitizeImageSource('javascript:alert(1)'), undefined);
});

test('normalizeProfile backfills Discord profile defaults cleanly', () => {
  const normalized = normalizeProfile({ displayName: 'Nadia', statusType: 'online' }, 'nadia');
  assert.equal(normalized.displayName, 'Nadia');
  assert.equal(normalized.handle, 'nadia');
  assert.equal(normalized.statusType, 'online');
  assert.equal(normalized.themePreset, 'discord_dark');
  assert.ok(normalized.badges.length > 0);
  assert.ok(PROFILE_THEME_PRESETS.electric_violet.primaryColor === '#6E35D9');
});

test('computeLanyardTetherGeometry tracks real-time vector stretch and angle without detaching', () => {
  const rest = computeLanyardTetherGeometry(0, 0);
  assert.equal(BASE_STRAP_HEIGHT, 150);
  assert.equal(rest.strapLength, 150);
  assert.equal(rest.strapAngleDeg, 0);
  assert.equal(rest.cardRotate, 0);

  const pulledRightDown = computeLanyardTetherGeometry(120, 40);
  assert.ok(Math.abs(pulledRightDown.strapLength - Math.hypot(120, 190)) < 1e-6);
  assert.ok(pulledRightDown.strapAngleDeg < -30);
  assert.ok(pulledRightDown.cardRotate < 0);

  const pushedUp = computeLanyardTetherGeometry(0, -140);
  assert.equal(pushedUp.strapLength, 40);
  assert.equal(pushedUp.strapAngleDeg, 0);
});

test('normalizeProfile sanitizes rich presence activity and freeform sticker coordinates', () => {
  const normalized = normalizeProfile(
    {
      activity: {
        enabled: true,
        type: 'listening',
        title: 'Midnight Synth',
        detail: '180g vinyl loop',
        accentTag: 'ON AIR',
      },
      freeformStickers: [
        {
          id: 'stk-1',
          type: 'halftone_camera',
          xPercent: 140,
          yPercent: -5,
          scale: 5,
          rotation: -15,
        },
      ],
    },
    'demo'
  );
  assert.equal(normalized.activity.enabled, true);
  assert.equal(normalized.activity.type, 'listening');
  assert.equal(normalized.activity.title, 'Midnight Synth');
  assert.equal(normalized.freeformStickers.length, 1);
  assert.equal(normalized.freeformStickers[0].xPercent, 96);
  assert.equal(normalized.freeformStickers[0].yPercent, 6);
  assert.equal(normalized.freeformStickers[0].scale, 2.2);
});

test('buildRemixDraft clones visual blocks and theme into sandbox without private handle', () => {
  const remixed = buildRemixDraft(DEFAULT_PAGE_CONFIG, 'demo');
  assert.equal(remixed.profile.handle, 'remix-draft');
  assert.ok(remixed.profile.statusText.includes('@demo'));
  assert.equal(remixed.blocks.length, DEFAULT_PAGE_CONFIG.blocks.length);
  assert.notEqual(remixed.blocks[0].id, DEFAULT_PAGE_CONFIG.blocks[0].id);
  assert.equal(remixed.themeMode, DEFAULT_PAGE_CONFIG.themeMode);
});
