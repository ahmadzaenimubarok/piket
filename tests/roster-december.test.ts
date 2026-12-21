import {it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {parseSchedule} from '../src/data';
const file='public/data/jadwal-piket-desember-2026.csv';
const cutoff='2026-12-22';
it('accepts rice and lauk for the same member while keeping both distinct lauk slots',()=>{
 const text='assignment_id,date,member,task\na,2026-12-23,Ahmad,masak_nasi\nb,2026-12-23,Ahmad,masak_lauk\nc,2026-12-23,Arfan,masak_lauk\nd,2026-12-23,Cahyo,cek_tandon';
 const parsed=parseSchedule(text);expect(parsed.errors).toEqual([]);expect(parsed.rows).toHaveLength(4);
});
it('publishes exactly the approved rotation after December 21 without rewriting past events or unchanged IDs',()=>{
 const old=parseSchedule(execFileSync('git',['show',`c9b3534:${file}`],{encoding:'utf8'})).rows;
 const parsed=parseSchedule(readFileSync(file,'utf8'));expect(parsed.errors).toEqual([]);
 expect(parsed.rows.filter(r=>r.date<cutoff)).toEqual(old.filter(r=>r.date<cutoff));
 const rice=['Kezia','Ahmad','Arfan','Kezia','Ahmad',null,'Arfan','Kezia','Ahmad','Arfan'];
 const tank=['Dinda','Cahyo','Ahmad','Arfan','Dinda','Cahyo','Ahmad','Arfan','Dinda','Cahyo'];
 const next=parsed.rows.filter(r=>r.date>=cutoff);
 expect(next).toHaveLength(37);
 for(let i=0;i<10;i++){
  const rows=next.filter(r=>r.date===`2026-12-${i+22}`);
  expect(rows.filter(r=>r.task==='masak_nasi').map(r=>r.member)).toEqual(rice[i]?[rice[i]]:[]);
  expect(rows.filter(r=>r.task==='masak_lauk').map(r=>r.member)).toEqual(rice[i]?['Ahmad','Arfan']:[]);
  expect(rows.filter(r=>r.task==='cek_tandon').map(r=>r.member)).toEqual([tank[i]]);
 }
 for(const row of next){
  const prior=old.find(r=>r.date===row.date&&r.member===row.member&&r.task===row.task);
  if(prior)expect(row.assignment_id).toBe(prior.assignment_id);
 }
});
