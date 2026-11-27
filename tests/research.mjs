import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
const browser = await chromium.launch({ executablePath: '/home/ubuntu/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell', args: ['--no-sandbox'] });
const targets = [['cal','https://cal.com/rick'],['timetree','https://timetreeapp.com/intl/en/'],['proton','https://proton.me/calendar']];
const results = await Promise.all(targets.map(async ([name,url]) => {
 const page = await browser.newPage({viewport:{width:1360,height:960}});
 try {
  const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
  await page.waitForTimeout(3500);
  await page.screenshot({path:`docs/${name}-desktop.png`});
  const desktop=await page.evaluate(()=>({title:document.title,text:document.body.innerText.slice(0,4500),elements:[...document.querySelectorAll('body,h1,h2,button,a,main')].filter(e=>e.getBoundingClientRect().width>0).slice(0,30).map(e=>{const s=getComputedStyle(e);return{tag:e.tagName,text:e.textContent?.trim().slice(0,60),font:s.fontFamily,size:s.fontSize,line:s.lineHeight,weight:s.fontWeight,color:s.color,bg:s.backgroundColor,padding:s.padding,radius:s.borderRadius,gap:s.gap}})}));
  await page.setViewportSize({width:390,height:844});
  await page.waitForTimeout(700);
  await page.screenshot({path:`docs/${name}-mobile.png`});
  return {name,url,finalUrl:page.url(),status:response.status(),accessed:new Date().toISOString(),desktop,mobile:await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}))};
 }catch(e){return{name,url,error:String(e)}}finally{await page.close()}
}));
await fs.writeFile('docs/research-measurements.json',JSON.stringify(results,null,2));
console.log(JSON.stringify(results,null,2));
await browser.close();
