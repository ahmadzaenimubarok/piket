import type { Assignment } from './data';
export const members=(rows:Assignment[])=>[...new Set(rows.map(r=>r.member))].sort();
export const months=(rows:Assignment[])=>[...new Set(rows.map(r=>r.date.slice(0,7)))].sort();
export const select=(rows:Assignment[],member='',month='')=>rows.filter(r=>(!member||r.member===member)&&(!month||r.date.startsWith(month+'-')));
export function summary(rows:Assignment[],member:string,month:string){
 const all=select(rows,'',month); const filtered=select(rows,member,month);
 const active=new Set(all.map(r=>r.date)).size;
 return {rice:filtered.filter(r=>r.task==='masak_nasi').length,side:filtered.filter(r=>r.task==='masak_lauk').length,tank:filtered.filter(r=>r.task==='cek_tandon').length,total:filtered.length,free:member?active-new Set(filtered.map(r=>r.date)).size:0,active};
}
export const nextDuty=(rows:Assignment[],member:string,today:string)=>select(rows,member).filter(r=>r.date>=today).sort((a,b)=>a.date.localeCompare(b.date))[0];
export function jakartaToday(now=new Date()):string {
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 return ['year','month','day'].map(key=>parts.find(p=>p.type===key)!.value).join('-');
}
export function shiftMonth(month:string,delta:number):string {
 const [y,m]=month.split('-').map(Number); const date=new Date(Date.UTC(y,m-1+delta,1));
 return date.toISOString().slice(0,7);
}
export function monthDays(month:string):string[]{
 const [y,m]=month.split('-').map(Number); const n=new Date(Date.UTC(y,m,0)).getUTCDate();
 return Array.from({length:n},(_,i)=>`${month}-${String(i+1).padStart(2,'0')}`);
}
export function initialState(rows:Assignment[],search:string,saved:string|null,today:string){
 const params=new URLSearchParams(search); const available=members(rows); const ranges=months(rows);
 const query=params.get('member');
 const member=params.has('member')?(available.find(m=>m.toLowerCase()===query?.toLowerCase())??''):(available.includes(saved??'')?saved!:'');
 const explicit=params.get('month')??'';
 const current=today.slice(0,7);
 const valid=/^\d{4}-(0[1-9]|1[0-2])$/.test(explicit)&&Number(explicit.slice(0,4))>=1900&&Number(explicit.slice(0,4))<=9998;
 return {member,month:valid?explicit:ranges.includes(current)?current:ranges.at(-1)??current,fallback:!valid&&!ranges.includes(current)};
}
export const formatDate=(date:string,options:Intl.DateTimeFormatOptions={day:'numeric',month:'long',year:'numeric'})=>new Intl.DateTimeFormat('id-ID',{...options,timeZone:'Asia/Jakarta'}).format(new Date(`${date}T05:00:00Z`));
export const monthLabel=(month:string)=>formatDate(month+'-01',{month:'long',year:'numeric'});
