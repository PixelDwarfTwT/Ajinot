import assert from 'node:assert/strict';
import test from 'node:test';
import { chromium } from 'playwright';
import { createServer } from 'vite';

test('Design page and detail dialog remain scrollable on desktop and mobile', async () => {
  const vite = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
  let browser;

  try {
    await vite.listen();
    const address = vite.httpServer.address();
    browser = await chromium.launch({ headless: true });
    for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
      const page = await browser.newPage({ viewport });
      const pageErrors = [];
      page.on('pageerror', (error) => pageErrors.push(error.message));
      await page.goto(`http://127.0.0.1:${address.port}/artwork/design`);
      await page.getByRole('heading', { name: 'Design studies' }).waitFor();

      const bodyOverflow = await page.locator('body').evaluate((body) => body.style.overflow);
      assert.notEqual(bodyOverflow, 'hidden', `the closed design dialog must not lock scrolling at ${viewport.width}px`);
      await page.locator('.design-card').first().click();
      const dialog = page.getByRole('dialog');
      await dialog.waitFor();
      const designPopupLayout = await dialog.evaluate((element) => {
        const image = element.querySelector('.design-modal-image');
        const copy = element.querySelector('.design-modal-copy');
        return {
          direction: getComputedStyle(element).flexDirection,
          imageHeight: image.getBoundingClientRect().height,
          imageBottom: image.getBoundingClientRect().bottom,
          copyTop: copy.getBoundingClientRect().top,
          viewportHeight: window.innerHeight,
        };
      });
      assert.equal(designPopupLayout.direction, 'column', `design details must sit below the image at ${viewport.width}px`);
      assert.ok(designPopupLayout.copyTop >= designPopupLayout.imageBottom - 1, `design details must appear at the bottom at ${viewport.width}px`);
      assert.ok(designPopupLayout.imageHeight >= designPopupLayout.viewportHeight * 0.75, `design image must fill most of the viewport at ${viewport.width}px`);
      const modalOverflowY = await dialog.evaluate((element) => getComputedStyle(element).overflowY);
      assert.equal(modalOverflowY, 'auto', `the open design dialog must scroll vertically at ${viewport.width}px`);
      await dialog.locator('.design-modal-copy').evaluate((element) => { element.style.minHeight = '1000px'; });
      const dialogCanScroll = await dialog.evaluate((element) => {
        element.scrollTop = element.scrollHeight;
        return element.scrollTop > 0;
      });
      assert.equal(dialogCanScroll, true, `the dialog must allow scrolling long content at ${viewport.width}px`);
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'hidden' });
      const restoredOverflow = await page.locator('body').evaluate((body) => body.style.overflow);
      assert.notEqual(restoredOverflow, 'hidden', `closing the dialog must restore document scrolling at ${viewport.width}px`);

      const designImage = page.locator('.design-card img').first();
      await designImage.scrollIntoViewIfNeeded();
      const designImageLoaded = await designImage.evaluate((image) => image.decode().then(() => true).catch(() => false));
      assert.equal(designImageLoaded, true, `the first design image must load at ${viewport.width}px`);

      await page.goto(`http://127.0.0.1:${address.port}/artwork/fotografi`);
      await page.locator('.collection-card').first().waitFor();
      const collectionPath = await page.locator('.collection-card').first().getAttribute('href');
      assert.ok(collectionPath, 'photography collection must have a direct route');
      await page.goto(`http://127.0.0.1:${address.port}${collectionPath}`);
      await page.locator('main').waitFor();
      const photoImage = page.locator('.photo-frame img').first();
      await photoImage.scrollIntoViewIfNeeded();
      const photoImageLoaded = await photoImage.evaluate((image) => image.decode().then(() => true).catch(() => false));
      assert.equal(photoImageLoaded, true, `the first portfolio photo must load at ${viewport.width}px`);
      await page.locator('.photo-frame').first().click();
      const lightboxImage = page.locator('.lightbox-figure img');
      await lightboxImage.waitFor();
      const lightboxSize = await lightboxImage.evaluate((image) => ({
        width: image.getBoundingClientRect().width,
        height: image.getBoundingClientRect().height,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
      }));
      assert.ok(lightboxSize.width <= lightboxSize.viewportWidth * 0.85 + 1, `photo lightbox must stay within 85% of viewport width at ${viewport.width}px`);
      assert.ok(lightboxSize.height <= lightboxSize.viewportHeight * 0.85 + 1, `photo lightbox must stay within 85% of viewport height at ${viewport.width}px`);
      assert.ok(Math.max(lightboxSize.width / lightboxSize.viewportWidth, lightboxSize.height / lightboxSize.viewportHeight) >= 0.7, `photo lightbox must use most of the available viewport at ${viewport.width}px`);
      await page.keyboard.press('Escape');

      for (const path of ['/', '/about', '/experience', '/artwork', '/artwork/fotografi', '/artwork/design', '/contact', '/admin']) {
        await page.goto(`http://127.0.0.1:${address.port}${path}`);
        await page.locator('main').waitFor();
        assert.deepEqual(pageErrors, [], `route ${path} must not throw a browser error at ${viewport.width}px`);
      }
      await page.locator('.admin-login-wrap').waitFor();
      assert.equal(await page.locator('.admin-tabs').count(), 0, 'unauthenticated visitors must not see admin editing controls');
      await page.close();
    }
  } finally {
    await browser?.close();
    await vite.close();
  }
});
