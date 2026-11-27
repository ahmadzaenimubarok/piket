import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:'/home/ubuntu/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox']});
try{
 for(const width of [360,1360]){
  const page=await browser.newPage({viewport:{width,height:900}});await page.goto((process.env.TEST_URL||'http://localhost:4173/')+'?member=ahmad&month=2026-12');await expect(page.locator('#month-title')).toHaveText('Desember 2026');
  await expect(page.locator('.intro')).toHaveCount(0);
  await expect(page.locator('#counts')).toBeHidden();
  await expect(page.locator('#day-detail')).toBeHidden();
  assert.ok((await page.locator('.calendar-grid').boundingBox()).y<320,'Calendar should start in first viewport');
  await page.locator('[data-date="2026-12-04"]').click();await expect(page.locator('#day-detail')).toBeVisible();await expect(page.locator('#day-detail')).toContainText('Kezia');
  await page.locator('#export').click();await expect(page.locator('#download-ics')).toBeVisible();await expect(page.locator('.import-help')).toBeHidden();await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  console.log('PASS clean hierarchy',width);await page.close();
 }
}finally{await browser.close()}
