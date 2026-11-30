import {chromium,expect} from '@playwright/test';
import ICAL from 'ical.js';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const base=process.env.TEST_URL||'http://localhost:4173/';
const b=await chromium.launch({executablePath:'/home/ubuntu/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox']});
const outcomes=[];const ctx=await b.newContext();const p=await ctx.newPage();
try{
 await p.goto(base+'?member=ahmad&month=2026-12');await expect(p.locator('#google-shortcut')).toBeVisible();
 const href=await p.locator('#google-shortcut').getAttribute('href');const dest=new URL(href);assert.equal(dest.hostname,'calendar.google.com');assert.equal(dest.searchParams.get('cid'),new URL('calendars/piket-ahmad.ics',base).href.replace(/^https?:/,'webcal:'));
 // Intercept only proves outbound navigation, not an authenticated subscription.
 await ctx.route('https://calendar.google.com/**',r=>r.fulfill({contentType:'text/plain',body:'Navigation intercepted for QA. This is not a real subscription.'}));
 const opened=ctx.waitForEvent('page');await p.locator('#google-shortcut').click();const popup=await opened;await popup.waitForLoadState();assert.equal(new URL(popup.url()).hostname,'calendar.google.com');await popup.close();outcomes.push('Primary action opens Google subscription URL without a download');
 for(const [name,count] of [['ahmad',30],['natan',30],['arfan',30],['kezia',11],['cahyo',6],['dinda',5]]){
  const response=await ctx.request.get(new URL(`calendars/piket-${name}.ics`,base).href);assert.equal(response.status(),200);assert.ok(response.headers()['content-type'].startsWith('text/calendar'));
  const events=new ICAL.Component(ICAL.parse(await response.text())).getAllSubcomponents('vevent');assert.equal(events.length,count);for(const e of events)assert.ok(String(e.getFirstPropertyValue('description')).toLowerCase().includes('anggota: '+name));
 }outcomes.push('Six public feed URLs readable without login, exact counts and member isolation');
 await p.goto(base+'?member=semua&month=2026-12');await p.locator('#google-shortcut').click();await expect(p.locator('#export-member')).toBeVisible();await p.locator('#export-member').selectOption('Kezia');await expect(p.locator('#google-calendar')).toHaveAttribute('href',/piket-kezia/);await p.keyboard.press('Escape');outcomes.push('All requires a member, no team subscription');
 await p.locator('.data-tools > summary').click();await p.locator('#csv-file').setInputFiles({name:'local.csv',mimeType:'text/csv',buffer:await fs.readFile('public/data/jadwal-piket-desember-2026.csv')});await p.getByRole('button',{name:'Terapkan dataset lokal'}).click();await p.locator('#google-shortcut').click();await expect(p.locator('#google-calendar')).toHaveCount(0);await expect(p.locator('#export-content')).toContainText('lokal');await expect(p.locator('#download-ics')).toBeVisible();outcomes.push('Local override never silently links to public subscription');
 console.log(outcomes.map(v=>'PASS '+v).join('\n'));
}finally{await fs.writeFile('qa-artifacts/subscription-results.json',JSON.stringify({base,outcomes,authenticatedGoogleSubscriptionTested:false},null,2));await b.close()}
