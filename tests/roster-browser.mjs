import {chromium, expect} from '@playwright/test';
const base=process.env.TEST_URL||'http://127.0.0.1:4173/';
const b=await chromium.launch({args:['--no-sandbox']});
try {
 const page=await b.newPage({viewport:{width:390,height:844}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'?member=semua&month=2026-12');
 const detail=page.locator('#day-detail');
 const open=day=>page.locator(`[data-date="2026-12-${day}"]`).click();
 const row=label=>detail.locator('.detail-row').filter({has:page.getByText(label,{exact:true})}).locator('p');
 await open(23);
 await expect(row('Masak nasi')).toHaveText('Ahmad');
 await expect(row('Masak lauk')).toHaveText('Ahmad & Arfan');
 await expect(row('Cek tandon')).toHaveText('Cahyo');
 await open(27);
 await expect(detail.locator('.detail-row')).toHaveCount(1);
 await expect(row('Cek tandon')).toHaveText('Cahyo');
 await open(21);
 await expect(row('Masak nasi')).toHaveText('Natan');
 await expect(page.locator('#counts')).toContainText('112 tugas');
 await page.locator('[data-member="Ahmad"]').click();
 await expect(page.locator('#counts')).toContainText('8 nasi · 20 lauk · 6 cek tandon · 34 tugas');
 if(errors.length)throw new Error(errors.join('\n'));
 console.log('PASS: revised cooking day, Sunday tank-only, preserved historical assignment and Ahmad recap');
} finally {await b.close();}
