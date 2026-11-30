import Papa from 'papaparse';
export type Task = 'masak_nasi' | 'masak_lauk' | 'cek_tandon';
export interface Assignment { assignment_id: string; date: string; member: string; task: Task }
export interface ValidationError { row: number; message: string }
export const TEAM = ['Ahmad', 'Natan', 'Arfan', 'Kezia', 'Cahyo', 'Dinda'] as const;
export const TASK_LABEL: Record<Task,string> = {masak_nasi:'Masak nasi',masak_lauk:'Masak lauk',cek_tandon:'Cek tandon'};
export function validDate(value: string): boolean {
 if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < '1900-01-01' || value > '9999-12-31') return false;
 const d = new Date(`${value}T12:00:00Z`);
 return !Number.isNaN(d.valueOf()) && d.toISOString().slice(0,10)===value;
}
export function weekday(date: string): number { return new Date(`${date}T12:00:00Z`).getUTCDay(); }
export function parseSchedule(text: string): { rows: Assignment[]; errors: ValidationError[] } {
 const errors: ValidationError[] = [];
 const parsed = Papa.parse<string[]>(text.replace(/^\uFEFF/,''), { skipEmptyLines:'greedy' });
 // Papa cursor metadata respects quoted newlines; error rows below are logical CSV records, header=1.
 for (const error of parsed.errors) errors.push({row:(error.row??0)+1,message:`CSV tidak terbaca: ${error.message}`});
 const [header,...records] = parsed.data;
 const required=['assignment_id','date','member','task'];
 if (!header || header.length!==4 || new Set(header.map(h=>h.trim())).size!==4 || !required.every(h=>header.map(x=>x.trim()).includes(h))) {
  return {rows:[],errors:[{row:1,message:'Header harus berisi tepat assignment_id,date,member,task (urutan boleh berbeda).'}]};
 }
 const names=header.map(h=>h.trim());
 const rows: Assignment[]=[];
 const ids=new Set<string>(); const pairs=new Set<string>();
 const days=new Map<string,{rows:Assignment[];lines:number[]}>();
 for (const [i,fields] of records.entries()) {
  const row=i+2; const start=errors.length;
  if(fields.length!==4){ errors.push({row,message:'Harus ada 4 kolom; periksa koma dan tanda kutip.'}); continue; }
  const value=Object.fromEntries(names.map((key,j)=>[key,fields[j].trim()]));
  const member=TEAM.find(m=>m.toLowerCase()===value.member.toLowerCase());
  if(!value.assignment_id || /[\x00-\x1F\x7F]/.test(value.assignment_id)) errors.push({row,message:'assignment_id wajib terisi tanpa karakter kontrol.'});
  if(ids.has(value.assignment_id)) errors.push({row,message:`ID duplikat: ${value.assignment_id}. Gunakan ID unik stabil.`});
  ids.add(value.assignment_id);
  if(!validDate(value.date)) errors.push({row,message:`Tanggal tidak valid: ${value.date}. Gunakan YYYY-MM-DD (1900–9999).`});
  else if(weekday(value.date)===0&&value.task!=='cek_tandon') errors.push({row,message:'Minggu harus libur, hapus penugasan ini.'});
  if(!member) errors.push({row,message:`Anggota tidak dikenal: ${value.member||'(kosong)'}. Pilih ${TEAM.join(', ')}.`});
  if(!['masak_nasi','masak_lauk','cek_tandon'].includes(value.task)) errors.push({row,message:'task harus masak_nasi, masak_lauk, atau cek_tandon.'});
  if(member==='Kezia'&&value.task==='masak_lauk') errors.push({row,message:'Kezia hanya boleh masak_nasi.'});
  const pair=`${value.date}/${member??value.member.toLowerCase()}/${value.task==='cek_tandon'?'tandon':'masak'}`;
  if(pairs.has(pair)) errors.push({row,message:'Anggota memiliki tugas yang duplikat atau lebih dari satu tugas masak pada tanggal yang sama.'});
  pairs.add(pair);
  if(errors.length===start){
   const assignment={...value,member} as Assignment;
   rows.push(assignment);
   const day=days.get(value.date)??{rows:[],lines:[]}; day.rows.push(assignment);day.lines.push(row);days.set(value.date,day);
  }
 }
 for(const [date,day] of days) {
  const cooking=day.rows.filter(r=>r.task!=='cek_tandon');
  if(day.rows.filter(r=>r.task==='cek_tandon').length>1) errors.push({row:day.lines[0],message:`${date}: maksimal satu petugas cek tandon per hari.`});
  if(cooking.length&&(cooking.length!==3 || cooking.filter(r=>r.task==='masak_nasi').length!==1 || cooking.filter(r=>r.task==='masak_lauk').length!==2 || new Set(cooking.map(r=>r.member)).size!==3))
   errors.push({row:day.lines[0],message:`${date}: hari harus lengkap dengan 1 nasi + 2 lauk, tiga anggota berbeda.`});
 }
 if(!records.length) errors.push({row:2,message:'Dataset kosong. Tambahkan satu hari lengkap (3 penugasan).'});
 return {rows:errors.length?[]:rows.sort((a,b)=>a.date.localeCompare(b.date)||a.assignment_id.localeCompare(b.assignment_id)),errors};
}
