import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { parseSchedule } from '../src/data';
const csv = readFileSync('public/data/jadwal-piket-desember-2026.csv','utf8');
describe('CSV sumber', () => {
 it('memuat pembagian yang disetujui tanpa perubahan', () => {
  const result = parseSchedule(csv);
  result.rows=result.rows.filter(r=>r.task!=='cek_tandon');
  expect(result.errors).toEqual([]);
  expect(result.rows).toHaveLength(81);
  expect(new Set(result.rows.map(r=>r.date)).size).toBe(27);
  for (const [member,rice,lauk] of [['Ahmad',8,20],['Natan',5,12],['Arfan',7,22]] as const) {
   expect(result.rows.filter(r=>r.member===member&&r.task==='masak_nasi')).toHaveLength(rice);
   expect(result.rows.filter(r=>r.member===member&&r.task==='masak_lauk')).toHaveLength(lauk);
  }
  expect(result.rows.filter(r=>r.member==='Kezia')).toHaveLength(7);
  expect(result.rows.filter(r=>r.date==='2026-12-25')).toHaveLength(3);
  for(const day of ['06','13','20','27']) expect(result.rows.filter(r=>r.date===`2026-12-${day}`)).toHaveLength(0);
  for(const [day,member] of [['01','Ahmad'],['04','Kezia'],['31','Arfan']]) expect(result.rows.find(r=>r.date===`2026-12-${day}`&&r.task==='masak_nasi')?.member).toBe(member);
 });
});
