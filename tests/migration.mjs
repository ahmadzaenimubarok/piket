import assert from 'node:assert/strict';
const root='https://piket.ahmadzaenimubarok.my.id/';
for(const old of ['https://konten.ahmadzaenimubarok.my.id/piket-calendar','https://konten.ahmadzaenimubarok.my.id/piket-calendar/']){
 const r=await fetch(old+'?member=kezia&month=2026-12',{redirect:'manual'});assert.equal(r.status,301);assert.equal(r.headers.get('location'),root+'?member=kezia&month=2026-12');
}
const http=await fetch(root.replace('https:','http:'),{redirect:'manual'});assert.equal(http.status,301);assert.equal(http.headers.get('location'),root);
const homepage=await fetch(root);assert.equal(homepage.status,200);assert.ok((await homepage.text()).includes('Piket Calendar'));
for(const member of ['ahmad','natan','arfan','kezia']){
 const old=await fetch(`https://konten.ahmadzaenimubarok.my.id/piket-calendar/calendars/piket-${member}.ics`);const current=await fetch(root+`calendars/piket-${member}.ics`);
 assert.equal(old.status,200);assert.equal(current.status,200);assert.ok(current.headers.get('content-type').startsWith('text/calendar'));
 const uids=t=>t.match(/^UID:.+$/gm).sort();assert.deepEqual(uids(await old.text()),uids(await current.text()));
}
assert.equal((await fetch(root+'calendars/missing.ics')).status,404);
console.log('PASS HTTPS root, HTTP redirect, legacy query redirects, four old/new feeds with stable UIDs, missing feed 404');
