import {it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {parseSchedule,type Assignment} from '../src/data';
import {exportICS,escapeICS,foldLine} from '../src/ics';
const rows=parseSchedule(readFileSync('public/data/jadwal-piket-desember-2026.csv','utf8')).rows;
it.each([['Ahmad',25],['Natan',25],['Arfan',25],['Kezia',6]])('ekspor %s satu ICS lengkap (%i event), UID stabil dan alarm jujur',(member,count)=>{
 const result=exportICS(rows,member as string,undefined,new Date('2026-11-27T01:00:00Z'));
 const text=result.content;
 expect(text.match(/BEGIN:VEVENT/g)).toHaveLength(count as number);
 expect(text).toContain('VERSION:2.0\r\n');
 expect(text).toContain('DTSTAMP:20261127T010000Z');
 expect(text).toContain('X-WR-TIMEZONE:Asia/Jakarta');
 expect(text).toContain('TRIGGER:-PT6H');
 expect(text).toContain('ACTION:DISPLAY');
 expect(text).not.toMatch(/(?<!\r)\n/);
 const unfolded=text.replace(/\r\n /g,'');
 expect(unfolded.match(new RegExp('DESCRIPTION:Anggota: '+member,'g'))).toHaveLength(count as number);
 expect(result.filename).toBe(`piket-${(member as string).toLowerCase()}-2026-12-01_2026-12-${member==='Kezia'?'28':'31'}.ics`.replace('2026-12-01','2026-12-'+(member==='Kezia'?'04':'01')));
 expect(text.match(/UID:.+/g)).toEqual(exportICS(rows,member as string).content.match(/UID:.+/g));
 if(member!=='Kezia') expect(text).toContain('DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101');
 for(const line of text.split('\r\n'))expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75);
});
it('tidak mengekspor semua tim dan mendukung seluruh rentang lintas bulan',()=>{
 expect(()=>exportICS(rows,'')).toThrow();
 const extra:Assignment[] = rows.slice(0,3).map(r=>({...r,date:'2027-01-01',assignment_id:r.assignment_id+'-jan'}));
 expect(exportICS([...rows,...extra],'Ahmad').content.match(/BEGIN:VEVENT/g)).toHaveLength(26);
 expect(exportICS([...rows,...extra],'Ahmad','2026-12').content.match(/BEGIN:VEVENT/g)).toHaveLength(25);
 expect(()=>exportICS(rows,'Kezia','2027-01')).toThrow();
});
it('escaping dan folding UTF-8 tidak merusak multibyte',()=>{
 expect(escapeICS('a\\b;c,d\ne')).toBe('a\\\\b\\;c\\,d\\ne');
 const source='DESCRIPTION:'+ 'é🦆'.repeat(50);
 const folded=foldLine(source);
 expect(folded.replace(/\r\n /g,'')).toBe(source);
 expect(folded).not.toContain('�');
 for(const line of folded.split('\r\n'))expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75);
});
