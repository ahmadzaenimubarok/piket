import {chromium,expect,devices} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://localhost:4173/';
import {existsSync} from 'node:fs';
const hostBrowser='/home/ubuntu/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const executablePath=process.env.CHROMIUM_PATH||(existsSync(hostBrowser)?hostBrowser:chromium.executablePath());
const browser=await chromium.launch({executablePath,args:['--no-sandbox']});
await fs.mkdir('qa-artifacts',{recursive:true});
const csv=await fs.readFile('public/data/jadwal-piket-desember-2026.csv','utf8');
const results=[];const pageErrors=[];
async function check(name,fn){await fn();results.push({name,status:'pass'});console.log('PASS',name)}
async function ready(page,query=''){await page.goto(base+query);await expect(page.locator('#month-title')).not.toBeEmpty();}
const context=await browser.newContext({viewport:{width:1360,height:960}});const page=await context.newPage();page.on('pageerror',e=>pageErrors.push(String(e)));
try{
 await check('default December latest month, all members, 31 day cells',async()=>{await ready(page);await expect(page.locator('#month-title')).toHaveText('Desember 2026');await expect(page.locator('#month-note')).toContainText('Bulan terbaru');await expect(page.locator('[data-member=""]')).toHaveAttribute('aria-pressed','true');await expect(page.locator('.day')).toHaveCount(31);await expect(page.locator('#counts')).toContainText('81 tugas');});
 await check('each filter/calendar/agenda/export matches source',async()=>{
  for(const [member,n,rice,side] of [['Ahmad',25,7,18],['Natan',25,7,18],['Arfan',25,7,18],['Kezia',6,6,0]]){
   await page.getByRole('button',{name:member,exact:true}).click();
   await expect(page.locator('#counts')).toContainText(`${rice} nasi · ${side} lauk · ${n} tugas`);
   await expect(page.locator('.day .rice')).toHaveCount(rice);await expect(page.locator('.day .side')).toHaveCount(side);
   await page.getByRole('button',{name:'Agenda',exact:true}).click();await expect(page.locator('.agenda li')).toHaveCount(n);
   await page.getByRole('button',{name:'Kalender',exact:true}).click();
   await page.locator('#export').click();await expect(page.getByRole('dialog')).toContainText(`${member} · ${n} tugas`);
   const downloaded=page.waitForEvent('download');await page.locator('#download-ics').click();const file=await downloaded;
   const text=await fs.readFile(await file.path(),'utf8');assert.equal((text.match(/BEGIN:VEVENT/g)||[]).length,n);
   const unfolded=text.replace(/\r\n /g,'');assert.equal((unfolded.match(new RegExp('DESCRIPTION:Anggota: '+member,'g'))||[]).length,n);
   assert.ok(file.suggestedFilename().startsWith('piket-'+member.toLowerCase()+'-'));
   await expect(page.locator('#download-status')).toContainText('belum otomatis');
   await page.keyboard.press('Escape');await expect(page.locator('#export')).toBeFocused();
  }
 });
 await check('Semua prompts for member, never exports team',async()=>{await page.getByRole('button',{name:'Semua',exact:true}).click();await page.locator('#export').click();await expect(page.locator('#export-content')).toContainText('Pilih anggota dahulu');await expect(page.locator('#download-ics')).toHaveCount(0);await page.keyboard.press('Escape');});
 await check('selected day includes context and keyboard focus survives render',async()=>{await page.getByRole('button',{name:'Ahmad',exact:true}).click();await page.locator('[data-date="2026-12-04"]').focus();await page.keyboard.press('Enter');await expect(page.locator('#day-detail')).toContainText('Kezia');await expect(page.locator('#day-detail')).toContainText('Ahmad bebas');await expect(page.locator('[data-date="2026-12-04"]')).toBeFocused();});
 await check('URL explicit > saved member, month/year and Today/no mutation',async()=>{await ready(page,'?member=kezia&month=2026-12');await expect(page.locator('[data-member="Kezia"]')).toHaveAttribute('aria-pressed','true');await page.locator('#next-month').click();await expect(page.locator('#month-title')).toHaveText('Januari 2027');await expect(page.locator('#month-empty')).toBeVisible();await page.locator('#prev').click();await expect(page.locator('#month-title')).toHaveText('Desember 2026');await page.locator('#today').click();await expect(page.locator('#month-title')).toHaveText('November 2026');await expect(page.locator('.today')).toHaveCount(1);await expect(page.locator('#reset')).toBeHidden();await ready(page,'?member=semua&month=2026-12');await expect(page.locator('[data-member=""]')).toHaveAttribute('aria-pressed','true');});
 await check('invalid import leaves dataset intact; valid preview not applied until confirm',async()=>{
  await page.locator('.data-tools > summary').click();
  await page.locator('#csv-file').setInputFiles({name:'bad.csv',mimeType:'text/csv',buffer:Buffer.from(csv.replace('2026-12-01,Ahmad','2026-02-30,Ahmad'))});
  await expect(page.locator('#import-preview')).toContainText('Dataset lama tetap');await expect(page.locator('#counts')).toContainText('81 tugas');
  const extra=csv.trim().split('\n').slice(1,4).map(s=>s.replaceAll('2026-12-01','2027-01-01')).join('\n');
  const multi=csv.trim()+'\n'+extra+'\n';
  await page.locator('#csv-file').setInputFiles({name:'multi.csv',mimeType:'text/csv',buffer:Buffer.from(multi)});
  await expect(page.locator('#import-preview')).toContainText('84 tugas');await expect(page.locator('#counts')).toContainText('81 tugas');
  await page.locator('#persist-override').check();await page.getByRole('button',{name:'Terapkan dataset lokal'}).click();await expect(page.locator('#reset')).toBeVisible();
 });
 await check('multi-month mass export ALL vs this month and persistence',async()=>{
  await page.getByRole('button',{name:'Ahmad',exact:true}).click();await page.locator('#export').click();await expect(page.locator('#export-content')).toContainText('26 tugas');
  let pending=page.waitForEvent('download');await page.locator('#download-ics').click();let file=await pending;let text=await fs.readFile(await file.path(),'utf8');assert.equal(text.match(/BEGIN:VEVENT/g).length,26);assert.ok(text.includes('DTSTART;VALUE=DATE:20270101'));
  pending=page.waitForEvent('download');await page.getByRole('button',{name:/Bulan ini saja/}).click();file=await pending;text=await fs.readFile(await file.path(),'utf8');assert.equal(text.match(/BEGIN:VEVENT/g).length,25);assert.ok(!text.includes('DTSTART;VALUE=DATE:20270101'));
  await page.keyboard.press('Escape');await page.reload();await expect(page.locator('#reset')).toHaveJSProperty('hidden',false);await expect(page.locator('#month-note')).toContainText('Preview lokal');
 });
 await check('clipboard fallback + local dataset warning, reset persists',async()=>{
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined,configurable:true}));await page.locator('#share').click();await expect(page.locator('#share-dialog')).toBeVisible();await expect(page.locator('#share-context')).toContainText('penerima melihat dataset publik');const link=await page.locator('#share-url').inputValue();assert.ok(link.includes('member=ahmad')&&link.includes('month=2026-12'));await page.keyboard.press('Escape');
  await page.locator('.data-tools > summary').click();await page.locator('#reset').click();await expect(page.locator('#reset')).toBeHidden();await page.reload();await expect(page.locator('#month-note')).not.toContainText('Preview lokal');
 });
 await check('axe desktop and export dialog WCAG AA',async()=>{
  await ready(page,'?member=ahmad&month=2026-12');
  const main=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();assert.deepEqual(main.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[]);
  await page.locator('#export').click();const modal=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();assert.deepEqual(modal.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[]);await page.keyboard.press('Escape');await page.screenshot({path:'qa-artifacts/desktop.png',fullPage:true});
 });
 await check('360px, 390px Android emulation, 768px: no overflow, 44px controls, axe',async()=>{
  for(const width of [360,390,768]){
   const ctx=await browser.newContext(width===390?{...devices['Pixel 5'],viewport:{width,height:844}}:{viewport:{width,height:844}});const p=await ctx.newPage();p.on('pageerror',e=>pageErrors.push(String(e)));await ready(p,'?member=ahmad&month=2026-12');
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`overflow ${width}`);
   const small=await p.locator('button').evaluateAll(nodes=>nodes.filter(n=>{const b=n.getBoundingClientRect();return b.width>0&&(b.width<43.9||b.height<43.9)}).map(n=>({text:n.textContent,width:n.getBoundingClientRect().width,height:n.getBoundingClientRect().height})));assert.deepEqual(small,[]);
   const a=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();assert.deepEqual(a.violations.map(v=>v.id),[]);
   await p.screenshot({path:`qa-artifacts/mobile-${width}.png`,fullPage:true});await p.locator('#export').click();assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await p.keyboard.press('Escape');await ctx.close();
  }
 });
 await check('loading status shown while CSV pending',async()=>{const ctx=await browser.newContext();const p=await ctx.newPage();let release;const gate=new Promise(r=>release=r);await p.route('**/data/jadwal-piket-desember-2026.csv',async r=>{await gate;await r.continue()});await p.goto(base);await expect(p.getByRole('status')).toContainText('Memuat jadwal');release();await expect(p.locator('#month-title')).not.toBeEmpty();await ctx.close();});
 await check('fetch error and retry UI',async()=>{const ctx=await browser.newContext();const p=await ctx.newPage();await p.route('**/data/jadwal-piket-desember-2026.csv',r=>r.fulfill({status:503,body:'unavailable'}));await p.goto(base);await expect(p.getByRole('alert')).toContainText('Jadwal belum bisa dimuat');await expect(p.getByRole('button',{name:'Coba lagi'})).toBeVisible();await ctx.close();});
 await check('storage unavailable remains usable; WIB date independent of browser timezone',async()=>{const ctx=await browser.newContext({timezoneId:'America/Los_Angeles'});await ctx.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})});const p=await ctx.newPage();await ready(p,'?member=ahmad&month=2026-12');await expect(p.locator('#counts')).toContainText('25 tugas');await p.getByRole('button',{name:'Kezia',exact:true}).click();await expect(p.locator('#counts')).toContainText('6 tugas');await ctx.close();});
 assert.deepEqual(pageErrors,[]);console.log('PASS no page errors');
} catch(e){results.push({name:'failure',error:String(e)});await page.screenshot({path:'qa-artifacts/failure.png',fullPage:true});throw e}
finally{await fs.writeFile('qa-artifacts/browser-results.json',JSON.stringify({base,results,pageErrors,providerImportTested:false,realAndroidTested:false},null,2));await browser.close()}
