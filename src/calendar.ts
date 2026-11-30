import {weekday,TASK_LABEL,type Assignment} from './data';
import {monthDays,select,formatDate} from './selectors';
import {el,button} from './dom';
export function renderCalendar(host:HTMLElement,rows:Assignment[],month:string,member:string,today:string,selected:string,onSelect:(date:string)=>void){
 host.replaceChildren();const grid=el('div',undefined,'calendar-grid');grid.setAttribute('aria-label','Kalender bulanan, minggu mulai Senin');
 for(const day of ['Sen','Sel','Rab','Kam','Jum','Sab','Min'])grid.append(el('div',day,'weekday'));
 const offset=(weekday(month+'-01')+6)%7;
 for(let i=0;i<offset;i++)grid.append(el('div',undefined,'outside'));
 for(const date of monthDays(month)){
  const assignments=rows.filter(r=>r.date===date);const filtered=select(assignments,member);const sunday=weekday(date)===0;
  const cell=button('',()=>onSelect(date),'day');cell.dataset.date=date;
  cell.classList.toggle('selected',date===selected);cell.classList.toggle('sunday',sunday);cell.classList.toggle('today',date===today);
  cell.setAttribute('aria-pressed',String(date===selected));
  const context=!assignments.length?(sunday?'Libur masak':'Belum ada data'):!filtered.length?'Bebas piket':filtered.map(r=>`${TASK_LABEL[r.task]}: ${r.member}`).join(', ');
  cell.setAttribute('aria-label',`${formatDate(date,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}${date===today?', hari ini':''}. ${context}`);
  const number=el('span',String(Number(date.slice(-2))),'day-number');cell.append(number);
  if(sunday&&!assignments.length)cell.append(el('span','Libur','day-note'));
  else if(!assignments.length)cell.append(el('span','—','day-note'));
  else if(!filtered.length)cell.append(el('span','Bebas','day-note'));
  else for(const [task,label] of [['masak_nasi','Nasi'],['masak_lauk','Lauk'],['cek_tandon','Tandon']] as const){
   const tasks=filtered.filter(r=>r.task===task);if(!tasks.length)continue;
   const badge=el('span',undefined,`task ${task==='masak_nasi'?'rice':task==='cek_tandon'?'tank':'side'}`);
   badge.append(el('span',label,'task-kind'),el('span',tasks.map(r=>r.member).join(', '),'task-names'));
   cell.append(badge);
  }
  grid.append(cell);
 }
 const trailing=(7-(offset+monthDays(month).length)%7)%7;for(let i=0;i<trailing;i++)grid.append(el('div',undefined,'outside'));
 host.append(grid);
}
export function renderAgenda(host:HTMLElement,rows:Assignment[],month:string,member:string,onSelect:(date:string)=>void){
 host.replaceChildren();const chosen=select(rows,member,month);const dates=[...new Set(chosen.map(r=>r.date))];
 if(!dates.length){host.append(el('p',`Tidak ada jadwal ${member||'tim'} pada bulan ini. Coba bulan atau anggota lain.`,'empty'));return;}
 const list=el('ul',undefined,'agenda');
 for(const date of dates){
  const li=el('li');const b=button('',()=>onSelect(date),'agenda-day');
  b.append(el('span',formatDate(date,{weekday:'short',day:'numeric',month:'short'}),'agenda-date'));
  const tasks=el('span',undefined,'agenda-tasks');
  for(const row of chosen.filter(r=>r.date===date))tasks.append(el('span',`${TASK_LABEL[row.task]} · ${row.member}`,`task ${row.task==='masak_nasi'?'rice':row.task==='cek_tandon'?'tank':'side'}`));
  b.append(tasks);li.append(b);list.append(li);
 }
 host.append(list);
}
