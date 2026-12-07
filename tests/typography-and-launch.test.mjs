import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { BRAND_MESSAGE, FONTS, LAUNCH_TIMINGS } from '../src/typography.ts';

const root = path.resolve(import.meta.dirname, '..');

test('FONTS exposes all static Cairo and Amiri font families', () => {
  assert.deepEqual(FONTS, {
    uiRegular: 'Cairo_400Regular',
    uiSemiBold: 'Cairo_600SemiBold',
    uiBold: 'Cairo_700Bold',
    uiExtraBold: 'Cairo_800ExtraBold',
    dhikrRegular: 'Amiri_400Regular',
    dhikrBold: 'Amiri_700Bold',
  });
});

test('app.json configures expo-font with existing offline .ttf assets and keeps INTERNET blocked', () => {
  const appJson = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8'));
  const blocked = appJson.expo?.android?.blockedPermissions ?? [];
  assert.ok(blocked.includes('android.permission.INTERNET'));

  const fontPlugin = (appJson.expo?.plugins ?? []).find(
    (entry) => Array.isArray(entry) && entry[0] === 'expo-font',
  );
  assert.ok(fontPlugin, 'expo-font plugin must be configured in app.json');
  const fontPaths = fontPlugin[1]?.fonts ?? [];
  assert.equal(fontPaths.length, 6);
  for (const relPath of fontPaths) {
    assert.ok(relPath.endsWith('.ttf'), `expected .ttf font path, got ${relPath}`);
    assert.ok(fs.existsSync(path.join(root, relPath)), `missing font file ${relPath}`);
  }
});

test('source code remains 100% offline with zero external Google Fonts CDN references', () => {
  const filesToCheck = [
    path.join(root, 'App.tsx'),
    path.join(root, 'app.json'),
    ...fs
      .readdirSync(path.join(root, 'src'), { recursive: true })
      .filter((entry) => typeof entry === 'string' && /\.(ts|tsx)$/.test(entry))
      .map((entry) => path.join(root, 'src', entry)),
  ];

  for (const file of filesToCheck) {
    const content = fs.readFileSync(file, 'utf8');
    assert.equal(content.includes('fonts.googleapis.com'), false, `${file} must not reference Google Fonts CDN`);
    assert.equal(content.includes('fonts.gstatic.com'), false, `${file} must not reference gstatic fonts CDN`);
  }
});

test('launch timings and canonical brand message match Design Lab and Modals.tsx', () => {
  assert.deepEqual(LAUNCH_TIMINGS, {
    firstLaunchMs: 3200,
    coldLaunchMs: 1250,
  });

  const modalsSource = fs.readFileSync(path.join(root, 'src/components/Modals.tsx'), 'utf8');
  assert.ok(modalsSource.includes(BRAND_MESSAGE.headline));
  assert.ok(modalsSource.includes(BRAND_MESSAGE.subtext));
});
