import './styles.css';
import {parseSchedule,weekday,TASK_LABEL,TEAM,type Assignment} from './data';
import {members,months,select,summary,nextDuty,jakartaToday,shiftMonth,formatDate,monthLabel,initialState} from './selectors';
import {exportICS,download} from './ics';
import {subscriptionLinks} from './subscription';
import {el,button} from './dom';
import {renderCalendar,renderAgenda} from './calendar';
const app=document.querySelector<HTMLDivElement>('#app')!;
const STORAGE={member:'piket.member.v1',override:'piket.override.v1'};
function stored(key:string):string|null{try{return localStorage.getItem(key)}catch{return null}}
function save(key:string,value:string|null):boolean{try{value===null?localStorage.removeItem(key):localStorage.setItem(key,value);return true}catch{return false}}
let rows:Assignment[]=[],publicRows:Assignment[]=[];
let member='',month='',selected='',view:'calendar'|'agenda'='calendar',override=false,today=jakartaToday(),initialFallback=false;
let draft:{csv:string;rows:Assignment[]}|null=null;
let importGeneration=0;
let detailOpen=false;
// Static scaffold only. CSV and query values are always rendered via textContent / DOM attributes.
app.innerHTML=`<p id="loading" class="load-error" role="status">Memuat jadwal piket…</p><a class="skip" href="#schedule">Langsung ke jadwal</a>
<div class="page">
<header class="header"><h1>Piket Calendar</h1><button type="button" id="share" class="quiet" aria-label="Bagikan link">Bagikan</button></header>
<main>
<p id="notice" class="notice" role="status" hidden></p>
<section class="filter-section" aria-label="Filter anggota"><div id="members" class="member-options" role="group" aria-label="Anggota"></div></section>
<section id="schedule" tabindex="-1" aria-label="Jadwal piket">
<div class="calendar-toolbar"><h2 id="month-title"></h2><div class="navigation"><button id="prev" type="button" aria-label="Bulan sebelumnya" class="icon-button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg></button><button id="next-month" type="button" aria-label="Bulan berikutnya" class="icon-button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m10 6 6 6-6 6"/></svg></button><button id="today" type="button" class="quiet">Hari ini</button></div></div>
<div class="view-row"><div class="view-switch" role="group" aria-label="Tampilan jadwal"><button id="calendar-view" type="button" aria-pressed="true">Kalender</button><button id="agenda-view" type="button" aria-pressed="false">Agenda</button></div><p id="month-note" class="small muted"></p></div>
<div class="today-strip" id="today-status"></div>
<div class="schedule-layout"><div><div id="calendar"></div><p id="month-empty" class="empty" hidden>Belum ada jadwal bulan ini.</p></div><aside id="day-detail" aria-label="Detail hari" tabindex="-1" hidden></aside></div>
</section>
<div class="export-bar"><a class="primary" id="google-shortcut" href="#" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3v4m10-4v4M4 10h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1m7 7v5m-2.5-2.5h5"/></svg><span id="google-label">Tambahkan ke Google Calendar</span></a><button type="button" class="quiet export-fallback" id="export" aria-label="Unduh semua jadwal sebagai ICS">Unduh ICS</button></div>
<p class="small muted">Sudah berlangganan? Tidak perlu tambah lagi. Jadwal mengikuti pembaruan kalender; jangan impor ICS yang sama berulang.</p>
<div class="secondary-tools"><details class="recap"><summary>Rekap jadwal</summary><div class="recap-body"><p id="scope" class="scope"></p><p id="counts" class="muted small"></p><p id="next" class="small next"></p><p class="small muted">Minggu libur masak; cek tandon tetap berjalan. Waktu mengikuti WIB.</p></div></details>
<details class="data-tools"><summary>Kelola data</summary><div class="tools-body"><p>Impor hanya berlaku di browser ini. Untuk memperbarui jadwal publik, ganti CSV di hosting.</p><div class="tools-actions"><label class="file-label" for="csv-file">Import CSV</label><input id="csv-file" type="file" accept=".csv,text/csv"><a class="quiet" href="./data/template-jadwal.csv" download>Unduh template CSV</a><button type="button" class="quiet" id="reset" hidden>Reset ke jadwal publik</button></div><p class="small muted">UTF-8, maksimal 2 MB. Nomor baris mengacu ke record CSV, header = 1.</p><div id="import-preview" aria-live="polite"></div></div></details></div>
</main></div>
<dialog id="export-dialog" aria-labelledby="export-title"><div class="dialog-top"><h2 id="export-title">Tambahkan ke kalender</h2><button type="button" id="close-export" class="icon-button" aria-label="Tutup ekspor"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div><div id="export-content"></div></dialog>
<dialog id="share-dialog" aria-labelledby="share-title"><div class="dialog-top"><h2 id="share-title">Salin link jadwal</h2><button type="button" id="close-share" class="quiet">Tutup</button></div><p id="share-context"></p><label for="share-url">Link jadwal</label><input id="share-url" type="text" readonly></dialog>`;
const $=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
const dialog=$<HTMLDialogElement>('export-dialog');
function notice(text:string){$('notice').textContent=text;$('notice').hidden=!text;}
function updateURL(){const url=new URL(location.href);url.searchParams.set('member',member.toLowerCase()||'semua');url.searchParams.set('month',month);history.replaceState(null,'',url);}
function changeMember(value:string){member=value;save(STORAGE.member,member);updateURL();render();}
function buildMembers(){
 $('members').replaceChildren();
 for(const value of ['',...members(rows)]){const b=button(value||'Semua',()=>changeMember(value));b.dataset.member=value;$('members').append(b);}
}
function setMonth(value:string){detailOpen=false;month=value;selected=month===today.slice(0,7)?today:month+'-01';initialFallback=false;updateURL();render();}
function chooseDate(date:string){detailOpen=true;selected=date;renderSchedule();renderDetail();$('calendar').querySelector<HTMLButtonElement>(`[data-date="${date}"]`)?.focus({preventScroll:true});}
function renderDetail(){
 const host=$('day-detail');host.hidden=!detailOpen;host.replaceChildren();
 host.append(el('h3',formatDate(selected,{weekday:'long',day:'numeric',month:'long'})));
 const close=button('Tutup',()=>{detailOpen=false;host.hidden=true;$('calendar').querySelector<HTMLButtonElement>(`[data-date="${selected}"]`)?.focus({preventScroll:true});},'quiet close-detail');host.append(close);
 const day=rows.filter(r=>r.date===selected);
 if(!day.length){host.append(el('p',weekday(selected)===0?'Minggu libur. Tidak ada tugas masak.':'Belum ada data untuk tanggal ini. Jangan diasumsikan sebagai hari libur.','detail-empty'));return;}
 for(const task of ['masak_nasi','masak_lauk','cek_tandon'] as const){
  if(!day.some(r=>r.task===task))continue;
  const block=el('div',undefined,'detail-row');block.append(el('span',TASK_LABEL[task],`task ${task==='masak_nasi'?'rice':task==='cek_tandon'?'tank':'side'}`));
  const names=day.filter(r=>r.task===task).map(r=>r.member+(member===r.member?' (dipilih)':''));
  block.append(el('p',names.join(' & ')));host.append(block);
 }
 const free=TEAM.filter(m=>!day.some(r=>r.member===m));
 if(free.length)host.append(el('p',`Bebas piket: ${free.join(', ')}.`,'small muted'));
 if(member&&!day.some(r=>r.member===member))host.append(el('p',`${member} bebas piket hari ini.`,'detail-own'));
}
function renderSchedule(){
 if(view==='calendar')renderCalendar($('calendar'),rows,month,member,today,detailOpen?selected:'',chooseDate);
 else renderAgenda($('calendar'),rows,month,member,date=>{detailOpen=true;selected=date;renderDetail();$('day-detail').focus();});
 $('calendar-view').setAttribute('aria-pressed',String(view==='calendar'));
 $('agenda-view').setAttribute('aria-pressed',String(view==='agenda'));
 $('month-empty').hidden=select(rows,'',month).length>0||view==='agenda';
}
function render(){
 for(const b of $('members').querySelectorAll<HTMLButtonElement>('button'))b.setAttribute('aria-pressed',String(b.dataset.member===member));
 $('month-title').textContent=monthLabel(month);
 $('month-note').textContent=override?'Preview lokal':initialFallback?'Bulan terbaru tersedia':'';
 const s=summary(rows,member,month);
 $('scope').textContent=member?`Jadwal ${member}`:'Jadwal seluruh anggota';
 $('counts').textContent=`${monthLabel(month)} · ${s.rice} nasi · ${s.side} lauk · ${s.tank} cek tandon · ${s.total} tugas${member?` · ${s.free} hari bebas piket`:''}`;
 const duty=nextDuty(rows,member,today);
 $('next').textContent=duty?`Piket berikutnya: ${formatDate(duty.date,{weekday:'short',day:'numeric',month:'short'})}${member?' · '+TASK_LABEL[duty.task].toLowerCase():''}.`:'Belum ada jadwal berikutnya dalam dataset.';
 const current=rows.filter(r=>r.date===today);
 $('today-status').hidden=!current.length;
 $('today-status').replaceChildren(el('strong','Hari ini'),el('span',formatDate(today,{weekday:'long',day:'numeric',month:'long'})),el('span',current.length?current.map(r=>`${r.task==='masak_nasi'?'Nasi':r.task==='cek_tandon'?'Tandon':'Lauk'}: ${r.member}`).join(' · '):weekday(today)===0?'Minggu libur':'Belum ada data','today-assignees'));
 const shortcut=$<HTMLAnchorElement>('google-shortcut');shortcut.href=member&&!override?subscriptionLinks(member,document.baseURI).google:'#';
 $('google-label').textContent=override?'Tambahkan ke kalender':'Tambahkan ke Google Calendar';
 $('reset').hidden=!override;
 $<HTMLButtonElement>('prev').disabled=month==='1900-01';
 $<HTMLButtonElement>('next-month').disabled=month==='9998-12';
 renderSchedule();renderDetail();
}
function showExport(){renderExport();dialog.showModal();}
function renderExport(){
 const host=$('export-content');host.replaceChildren();
 if(!member){
  host.append(el('p','Pilih anggota dahulu. Satu file hanya berisi tugas anggota yang dipilih.'));
  const label=el('label','Nama anggota');label.htmlFor='export-member';
  const picker=el('select');picker.id='export-member';
  const empty=el('option','Pilih nama');empty.value='';picker.append(empty);
  for(const name of members(rows)){const o=el('option',name);o.value=name;picker.append(o);}
  picker.addEventListener('change',()=>{if(picker.value){changeMember(picker.value);renderExport();($('google-calendar')??$('download-ics'))?.focus();}});
  host.append(label,picker);return;
 }
 const all=select(rows,member);const local=select(rows,member,month);
 const multi=months(rows).length>1;
 host.append(el('p',`${member} · ${all.length} tugas · ${all.length?formatDate(all[0].date)+' – '+formatDate(all.at(-1)!.date):'Tidak ada tugas'}`,'export-summary'));
 if(!override){
  const links=subscriptionLinks(member,document.baseURI);const google=el('a','Buka Google Calendar','primary full');google.id='google-calendar';google.href=links.google;google.target='_blank';google.rel='noopener noreferrer';host.append(google);
  host.append(el('p','Jika sudah berlangganan kalender Piket namamu, tidak perlu menambahkan lagi: jadwal diperbarui otomatis setelah Google menyegarkan feed. Untuk pertama kali, konfirmasi kalender terpisah (read-only) di Google; gunakan browser desktop.','small muted export-hint'));
  const fallback=el('details',undefined,'subscription-help');fallback.append(el('summary','Tidak terbuka? Pakai URL kalender'));const label=el('label','Google Calendar desktop → Kalender lain → Dari URL');label.htmlFor='feed-url';const input=el('input');input.type='text';input.id='feed-url';input.readOnly=true;input.value=links.feed;fallback.append(label,input);host.append(fallback);
 }
 if(override)host.append(el('p','Dataset lokal hanya tersedia di browser ini. Gunakan unduh ICS; Google tidak dapat membaca data lokal.','notice'));
 const done=el('p','','small');done.id='download-status';done.setAttribute('role','status');
 function trigger(scope?:string){try{const result=exportICS(rows,member,scope);download(result.content,result.filename,'text/calendar;charset=utf-8');done.textContent=`File ${result.filename} disiapkan (${result.count} event). Jadwal belum otomatis tersimpan: impor file tersebut ke kalender tujuan.`;}catch(e){done.textContent=String(e)}}
 const primary=button('Unduh ICS · '+all.length+' tugas',()=>trigger(),(override?'primary':'quiet')+' full');primary.id='download-ics';primary.disabled=!all.length;host.append(primary);
 if(multi){const secondary=button(`Bulan ini saja · ${monthLabel(month)} · ${local.length} tugas`,()=>trigger(month),'quiet full');secondary.disabled=!local.length;host.append(secondary);}
 host.append(done);
 const guide=el('details',undefined,'calendar-guide');guide.append(el('summary','Cara impor & pengingat'));
 const help=el('div',undefined,'import-help');
 help.append(el('h3','Setelah file diunduh'));
 const list=el('ol');
 for(const text of ['Google Calendar: gunakan komputer/desktop, buka Setelan → Impor & ekspor → pilih file ICS → pilih kalender tujuan → Impor. Login Google mungkin diperlukan.','Apple Calendar atau Outlook: buka/impor file ICS melalui fitur impor yang tersedia di perangkatmu. Dukungan berbeda menurut aplikasi.','Sebaiknya buat kalender khusus “Piket”, agar jadwal lama mudah diganti. Impor ulang dapat menyebabkan duplikasi; UID stabil tidak menjamin deduplikasi semua provider.'])list.append(el('li',text));
 help.append(list);
 const source=el('a','Panduan resmi impor Google Calendar');source.href='https://support.google.com/calendar/answer/37118';source.target='_blank';source.rel='noopener noreferrer';help.append(source);
 help.append(el('h3','Cek pengingat di kalender tujuan'));
 help.append(el('p','Konteks jadwal Asia/Jakarta (WIB). All-day mengikuti zona waktu kalender penerima. File menyertakan alarm -6 jam dari awal hari untuk target H-1 pukul 18.00, tetapi provider dapat mengabaikannya. Atur/cek reminder all-day H-1 18.00 pada kalender tujuan. Aplikasi ini tidak mengirim pengingat.'));
 guide.append(help);host.append(el('p','Impor ke kalender setelah diunduh. Cek pengingat H-1 pukul 18.00; dukungan alarm berbeda tiap aplikasi.','small muted export-hint'),guide);
}
async function share(){
 updateURL();const link=location.href;
 const warning=override?' Dataset lokal tidak ikut dibagikan; penerima melihat dataset publik.':'';
 try{if(!navigator.clipboard)throw Error('clipboard');await navigator.clipboard.writeText(link);notice('Link anggota dan bulan berhasil disalin.'+warning);}
 catch{const d=$<HTMLDialogElement>('share-dialog');$('share-context').textContent='Salin manual bila clipboard tidak tersedia.'+warning;$<HTMLInputElement>('share-url').value=link;d.showModal();$<HTMLInputElement>('share-url').select();}
}
async function previewFile(){
 const file=$<HTMLInputElement>('csv-file').files?.[0];if(!file)return;
 const generation=++importGeneration;draft=null;const host=$('import-preview');host.replaceChildren(el('p','Memeriksa CSV…')); 
 if(file.size>2*1024*1024){host.replaceChildren(el('p','File terlalu besar. Batas impor 2 MB.','error'));return;}
 try{
  const csv=await file.text();if(generation!==importGeneration)return;
  const result=parseSchedule(csv);host.replaceChildren();
  if(result.errors.length){const p=el('p',`${result.errors.length} masalah ditemukan. Dataset lama tetap digunakan.`,'error');p.setAttribute('role','alert');host.append(p);const ul=el('ul',undefined,'validation-errors');for(const error of result.errors)ul.append(el('li',`Baris ${error.row}: ${error.message}`));host.append(ul);return;}
  draft={csv,rows:result.rows};
  host.append(el('h3','Preview CSV valid'),el('p',`${result.rows.length} tugas · ${new Set(result.rows.map(r=>r.date)).size} hari aktif · ${result.rows[0].date} – ${result.rows.at(-1)!.date}`));
  const preview=el('ul');for(const name of members(result.rows))preview.append(el('li',`${name}: ${select(result.rows,name).length} tugas`));host.append(preview);
  const label=el('label',undefined,'checkbox-label');const checkbox=el('input');checkbox.type='checkbox';checkbox.id='persist-override';label.append(checkbox,document.createTextNode('Ingat dataset lokal di browser ini'));host.append(label);
  host.append(button('Terapkan dataset lokal',()=>{
   if(!draft)return;rows=draft.rows;override=true;
   const persisted=checkbox.checked?save(STORAGE.override,draft.csv):save(STORAGE.override,null);
   if(!members(rows).includes(member))member='';
   if(!months(rows).includes(month))month=months(rows).at(-1)!;
   selected=month+'-01';initialFallback=false;buildMembers();updateURL();render();
   host.replaceChildren(el('p','Dataset lokal diterapkan. Jadwal anggota lain tidak berubah.'));
   if(!persisted)notice('Dataset aktif untuk sesi ini, tetapi penyimpanan browser tidak tersedia.');else notice('Dataset lokal aktif. Reset untuk kembali ke jadwal publik.');
   draft=null;
  },'quiet'));
 }catch{if(generation===importGeneration)host.replaceChildren(el('p','File gagal dibaca. Pilih ulang file CSV. Dataset lama tetap digunakan.','error'));}
}
$('google-shortcut').addEventListener('click',event=>{if(!member||override){event.preventDefault();showExport();}});
$('export').addEventListener('click',showExport);$('close-export').addEventListener('click',()=>dialog.close());
$('close-share').addEventListener('click',()=>$<HTMLDialogElement>('share-dialog').close());
$('share').addEventListener('click',share);
$('prev').addEventListener('click',()=>setMonth(shiftMonth(month,-1)));
$('next-month').addEventListener('click',()=>setMonth(shiftMonth(month,1)));
$('today').addEventListener('click',()=>{today=jakartaToday();setMonth(today.slice(0,7));selected=today;detailOpen=true;render();});
$('calendar-view').addEventListener('click',()=>{view='calendar';renderSchedule()});$('agenda-view').addEventListener('click',()=>{view='agenda';renderSchedule()});
$('csv-file').addEventListener('change',previewFile);
$('reset').addEventListener('click',()=>{
 rows=publicRows;override=false;const removed=save(STORAGE.override,null);draft=null;importGeneration++;
 const state=initialState(rows,'',member,today);member=state.member;month=state.month;initialFallback=state.fallback;selected=month+'-01';
 $<HTMLInputElement>('csv-file').value='';$('import-preview').replaceChildren();buildMembers();updateURL();render();notice(removed?'Kembali ke jadwal publik.':'Jadwal publik aktif, tetapi hapus penyimpanan situs di browser untuk mereset data tersimpan.');
});
window.addEventListener('popstate',()=>{if(rows.length){const s=initialState(rows,location.search,null,today);member=s.member;month=s.month;selected=month+'-01';initialFallback=s.fallback;render();}});
// Refresh the WIB date after midnight or when returning to a backgrounded tab.
function refreshToday(){const current=jakartaToday();if(current!==today&&rows.length){today=current;render();}}
window.setInterval(refreshToday,60000);document.addEventListener('visibilitychange',refreshToday);
async function init(){
 try{
  const response=await fetch(new URL('./data/jadwal-piket-desember-2026.csv',document.baseURI),{cache:'no-cache'});
  if(!response.ok)throw Error(`HTTP ${response.status}`);
  const result=parseSchedule(await response.text());
  if(result.errors.length)throw Error(result.errors.map(e=>`Baris ${e.row}: ${e.message}`).join(' '));
  publicRows=result.rows;rows=publicRows;
  const saved=stored(STORAGE.override);if(saved){const local=parseSchedule(saved);if(!local.errors.length){rows=local.rows;override=true}else notice('Dataset lokal tersimpan tidak valid. Jadwal publik digunakan; impor ulang bila diperlukan.');}
  const state=initialState(rows,location.search,stored(STORAGE.member),today);member=state.member;month=state.month;initialFallback=state.fallback;selected=month===today.slice(0,7)?today:month+'-01';
  buildMembers();render();app.classList.add('ready');
 }catch(e){
  const error=el('div',undefined,'load-error');error.setAttribute('role','alert');error.append(el('h1','Jadwal belum bisa dimuat'),el('p',String(e)),button('Coba lagi',()=>location.reload(),'quiet'));app.replaceChildren(error);
 }
}
void init();
