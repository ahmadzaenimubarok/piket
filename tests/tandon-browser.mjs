import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'https://piket.ahmadzaenimubarok.my.id/';
const b=await chromium.launch({executablePath:'/home/ubuntu/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox']});
try{
 const p=await b.newPage({viewport:{width:390,height:844}});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base+'?member=ahmad&month=2026-12');
 await expect(p.locator('[data-member="Cahyo"]')).toBeVisible();await expect(p.locator('[data-member="Dinda"]')).toBeVisible();
 await expect(p.locator('[data-date="2026-12-03"]')).toContainText('Tandon');
 await p.locator('[data-date="2026-12-03"]').click();await expect(p.locator('#day-detail')).toContainText('Cek tandon');await expect(p.locator('#day-detail')).toContainText('Ahmad');
 await p.locator('[data-member="Kezia"]').click();await expect(p.locator('#calendar')).not.toContainText('Tandon');
 await p.locator('[data-member="Cahyo"]').click();await expect(p.locator('[data-date="2026-12-06"]')).toContainText('Tandon');await expect(p.locator('[data-date="2026-12-06"]')).not.toContainText('Libur');
 await p.locator('[data-date="2026-12-06"]').click();await expect(p.locator('#day-detail')).toContainText('Cahyo');await expect(p.locator('#day-detail')).not.toContainText('Masak lauk');
 await p.locator('[data-member="Ahmad"]').click();const href=await p.locator('#google-shortcut').getAttribute('href');
 assert.equal(new URL(href).searchParams.get('cid'),'webcal://piket.ahmadzaenimubarok.my.id/calendars/piket-ahmad.ics');
 await p.reload();await expect(p.locator('#google-shortcut')).toHaveAttribute('href',href);
 await p.locator('#export').click();await expect(p.locator('#export-content')).toContainText('sudah berlangganan');
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
 await p.keyboard.press('Escape');await p.screenshot({path:'qa-artifacts/tandon-mobile.png',fullPage:true});
 await p.setViewportSize({width:1440,height:1000});await p.locator('[data-member=""]').click();await p.screenshot({path:'qa-artifacts/tandon-desktop.png',fullPage:true});
 console.log('PASS: six members, dual task, Sunday tandon, stable subscription target after reload, duplicate guidance, mobile overflow, no runtime errors');
}finally{await b.close()}
