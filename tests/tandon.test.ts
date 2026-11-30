import {it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseSchedule} from '../src/data';
import {exportICS} from '../src/ics';
const header='assignment_id,date,member,task\n';
it('accepts daily tandon including Sundays and a second task alongside cooking',()=>{
 const csv=header+'a,2026-12-03,Arfan,masak_nasi\nb,2026-12-03,Ahmad,masak_lauk\nc,2026-12-03,Natan,masak_lauk\nd,2026-12-03,Ahmad,cek_tandon\ne,2026-12-06,Kezia,cek_tandon\nf,2026-12-07,Cahyo,cek_tandon\ng,2026-12-08,Dinda,cek_tandon';
 const result=parseSchedule(csv);expect(result.errors).toEqual([]);expect(result.rows).toHaveLength(7);
});
it('rejects two tandon keepers or the same member/task twice',()=>{
 for(const extra of ['b,2026-12-06,Dinda,cek_tandon','b,2026-12-06,Cahyo,cek_tandon'])expect(parseSchedule(header+'a,2026-12-06,Cahyo,cek_tandon\n'+extra).errors.length).toBeGreaterThan(0);
});
it('publishes the agreed five-person rotation without changing any old cooking event UID',()=>{
 const csv=readFileSync('public/data/jadwal-piket-desember-2026.csv','utf8');
 const parsed=parseSchedule(csv);expect(parsed.errors).toEqual([]);
 const tank=parsed.rows.filter(r=>r.task==='cek_tandon');expect(tank).toHaveLength(31);
 const order=['Cahyo','Dinda','Ahmad','Natan','Arfan'];
 expect(tank.some(r=>r.member==='Kezia')).toBe(false);
 for(let i=0;i<31;i++)expect(tank.find(r=>r.date===`2026-12-${String(i+1).padStart(2,'0')}`)?.member).toBe(order[i%5]);
 const old=parseSchedule(execFileSync('git',['show','e543793:public/data/jadwal-piket-desember-2026.csv'],{encoding:'utf8'})).rows;
 expect(parsed.rows.filter(r=>r.task!=='cek_tandon')).toEqual(old);
 for(const member of ['Ahmad','Natan','Arfan','Kezia']){
  const oldUIDs=exportICS(old,member).content.match(/UID:.+/g)!;
  const newUIDs=exportICS(parsed.rows,member).content.match(/UID:.+/g)!;
  expect(new Set(newUIDs).size).toBe(newUIDs.length);
  for(const uid of oldUIDs)expect(newUIDs).toContain(uid);
 }
});
