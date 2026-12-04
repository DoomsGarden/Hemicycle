'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');
const slides = require('./slides.js');

const base = new URL(process.env.HEMICYCLE_MARKETING_BASE || 'http://127.0.0.1:8055/Hemicycle/');
const out = 'press/google-play/es-ES';
const thumbs = 'docs/media/promos';
const capture = JSON.parse(fs.readFileSync('_dev/marketing/captures.json', 'utf8'));
const dimensions = { width: 1080, height: 1920 };

async function prepare(page, route) {
  await page.goto(new URL(route, base).href);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => Promise.all(Array.from(document.images, image => image.decode())));
}

(async () => {
  fs.mkdirSync(thumbs, { recursive: true });
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });
  const manifest = [];
  try {
    const page = await browser.newPage({ viewport: dimensions, deviceScaleFactor: 1 });
    for (const [index, slide] of slides.entries()) {
      await prepare(page, '_dev/marketing/promo.html?slide=' + index);
      const geometry = await page.evaluate(() => {
        const image = document.querySelector('.game-screen');
        const frame = document.querySelector('.screen-frame').getBoundingClientRect();
        const brand = document.querySelector('.brand').getBoundingClientRect();
        const title = document.querySelector('.headline').getBoundingClientRect();
        const lines = Array.from(document.querySelectorAll('.headline span'), span => {
          const range = document.createRange();
          range.selectNodeContents(span);
          return range.getClientRects().length;
        });
        return {
          imageWidth: image.naturalWidth,
          imageHeight: image.naturalHeight,
          displayAspect: image.clientWidth / image.clientHeight,
          brandBottom: brand.bottom,
          titleTop: title.top,
          titleBottom: title.bottom,
          titleLines: lines,
          frame: { left: frame.left, right: frame.right, top: frame.top, bottom: frame.bottom },
          overflow: document.documentElement.scrollWidth > innerWidth
        };
      });
      assert.equal(geometry.imageWidth, 786, slide.id);
      assert.equal(geometry.imageHeight, 1702, slide.id);
      assert.ok(Math.abs(geometry.displayAspect - 786 / 1702) < .001, slide.id);
      assert.equal(geometry.overflow, false, slide.id);
      assert.deepEqual(geometry.titleLines, [1, 1], slide.id);
      assert.ok(geometry.brandBottom < geometry.titleTop, slide.id);
      assert.ok(geometry.titleBottom < geometry.frame.top, slide.id);
      assert.ok(geometry.frame.bottom <= 1890, slide.id);
      assert.ok(geometry.frame.left > 0 && geometry.frame.right < dimensions.width, slide.id);
      const file = out + '/' + slide.id + '.png';
      await page.screenshot({ path: file });
      execFileSync('magick', [file, '-alpha', 'off', 'PNG24:' + file]);
      execFileSync('magick', [file, '-resize', '480x', '-quality', '87', thumbs + '/' + slide.id + '.jpg']);
      manifest.push({
        file,
        ...dimensions,
        type: 'PNG RGB sin transparencia',
        title: slide.title.join(' '),
        capture: 'docs/media/screenshots/' + slide.id + '.png',
        geometry
      });
    }

    await page.setViewportSize({ width: 1680, height: 640 });
    await prepare(page, '_dev/marketing/promo.html?banner');
    await page.screenshot({ path: 'docs/media/readme-banner.jpg', type: 'jpeg', quality: 91 });
    await page.setViewportSize({ width: 1440, height: 1440 });
    await prepare(page, '_dev/marketing/contact.html');
    await page.screenshot({ path: 'docs/media/capturas-resumen.jpg', type: 'jpeg', quality: 92, fullPage: true });

    fs.writeFileSync('_dev/marketing/exports.json', JSON.stringify({
      gameVersion: capture.gameVersion,
      date: capture.date,
      language: 'es-ES',
      manifest
    }, null, 2) + '\n');
    console.log('Siete PNG verticales, siete miniaturas, portada y vista de conjunto. Se verificaron los titulares y el encuadre.');
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
