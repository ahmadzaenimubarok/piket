import {TASK_LABEL,type Assignment} from './data';
import {select} from './selectors';
export const escapeICS=(value:string)=>value.replace(/\\/g,'\\\\').replace(/\r\n|\n|\r/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
/** RFC 5545: 75 octets incl continuation space, never split a UTF-8 code point. */
export function foldLine(line:string):string {
 let current='';let bytes=0;const output:string[]=[];
 for(const char of line){
  const length=new TextEncoder().encode(char).length;
  if(bytes+length>75){output.push(current);current=' ';bytes=1;}
  current+=char;bytes+=length;
 }
 output.push(current);return output.join('\r\n');
}
function nextDate(date:string):string{
 const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10).replace(/-/g,'');
}
export function exportICS(rows:Assignment[],member:string,month?:string,now=new Date()){
 if(!member)throw new Error('Pilih anggota dahulu.');
 const chosen=select(rows,member,month).sort((a,b)=>a.date.localeCompare(b.date));
 if(!chosen.length)throw new Error('Tidak ada tugas untuk cakupan ini.');
 const stamp=now.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Piket Calendar//Jadwal Masak ID//ID','CALSCALE:GREGORIAN','X-WR-CALNAME:'+escapeICS(`Piket ${member}`),'X-WR-TIMEZONE:Asia/Jakarta'];
 for(const row of chosen){
  const partners=row.task==='masak_lauk'?rows.filter(r=>r.date===row.date&&r.task==='masak_lauk'&&r.member!==member).map(r=>r.member):[];
  const description=`Anggota: ${member}\n${TASK_LABEL[row.task]}${partners.length?'\nPasangan lauk: '+partners.join(', '):''}\nKonteks: Asia/Jakarta. All-day mengikuti zona kalender penerima. Cek reminder H-1 18:00; alarm dapat diabaikan provider.`;
  lines.push('BEGIN:VEVENT',`UID:${encodeURIComponent(row.assignment_id)}@piket-calendar.local`,`DTSTAMP:${stamp}`,`DTSTART;VALUE=DATE:${row.date.replace(/-/g,'')}`,`DTEND;VALUE=DATE:${nextDate(row.date)}`,'SUMMARY:'+escapeICS(TASK_LABEL[row.task]),'DESCRIPTION:'+escapeICS(description),'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:-PT6H','DESCRIPTION:'+escapeICS(`Besok: ${TASK_LABEL[row.task]} — ${member}`),'END:VALARM','END:VEVENT');
 }
 lines.push('END:VCALENDAR');
 return {content:lines.map(foldLine).join('\r\n')+'\r\n',filename:`piket-${member.toLowerCase()}-${chosen[0].date}_${chosen.at(-1)!.date}.ics`,count:chosen.length};
}
export function download(content:string,filename:string,type:string){
 const url=URL.createObjectURL(new Blob([content],{type}));
 const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();
 // Deferred revoke lets the browser hand off the download before releasing the blob.
 window.setTimeout(()=>URL.revokeObjectURL(url),30000);
}
