import {it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {parseSchedule} from '../src/data';
const csv=readFileSync('public/data/jadwal-piket-desember-2026.csv','utf8');
const day=csv.trim().split('\n').slice(0,4).join('\n');
it.each([
 ['header',day.replace('assignment_id','id')],
 ['duplicate header',day.replace('assignment_id,date','date,date')],
 ['invalid date',day.replaceAll('2026-12-01','2026-02-30')],
 ['Sunday',day.replaceAll('2026-12-01','2026-12-06')],
 ['unknown member',day.replace(',Ahmad,',',X,')],
 ['empty member',day.replace(',Ahmad,',', ,')],
 ['invalid role',day.replace('masak_nasi\n','masak_sayur\n')],
 ['Kezia lauk',day.replace(',Natan,',',Kezia,')],
 ['duplicate id',day+'\n'+day.split('\n')[1]],
 ['same member and duty',day.replace(',Natan,',',Arfan,')],
 ['incomplete day',day.split('\n').slice(0,3).join('\n')],
 ['wrong task count',day.replace(',Ahmad,masak_nasi',',Ahmad,masak_lauk')],
 ['missing quote',day+'\n"oops'],
 ['extra field',day+'\nx,y,z,a,b'],
 ['empty file',''],
 ['header only','assignment_id,date,member,task\n']
])('rejects %s atomically with actionable row errors',(_,text)=>{
 const result=parseSchedule(text);expect(result.rows).toEqual([]);expect(result.errors.length).toBeGreaterThan(0);
 expect(result.errors.every(e=>e.row>=1&&e.message.length>10)).toBe(true);
});
it('accepts BOM, CRLF, quoted fields, canonical member case and reordered headers',()=>{
 const quoted='\uFEFFtask,member,date,assignment_id\r\n"masak_nasi"," ahmad ",2026-12-01,"id,a"\r\nmasak_lauk,NATAN,2026-12-01,id-b\r\nmasak_lauk,Arfan,2026-12-01,id-c\r\n';
 const result=parseSchedule(quoted);expect(result.errors).toEqual([]);expect(result.rows.find(r=>r.assignment_id==='id,a')?.member).toBe('Ahmad');
});
