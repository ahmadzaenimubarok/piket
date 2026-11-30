import {it,expect} from 'vitest';
import ICAL from 'ical.js';
import {readFileSync} from 'node:fs';
import {parseSchedule} from '../src/data';
import {exportICS} from '../src/ics';
const rows=parseSchedule(readFileSync('public/data/jadwal-piket-desember-2026.csv','utf8')).rows;
it.each([['Ahmad',30],['Natan',30],['Arfan',30],['Kezia',11],['Cahyo',6],['Dinda',5]])('parser iCalendar independen membaca %s tanpa error',(name,count)=>{
 const calendar=new ICAL.Component(ICAL.parse(exportICS(rows,name as string).content));
 const events=calendar.getAllSubcomponents('vevent');expect(events).toHaveLength(count as number);
 for(const component of events){
  const event=new ICAL.Event(component);expect(event.startDate.isDate).toBe(true);expect(event.endDate.isDate).toBe(true);expect(event.duration.toSeconds()).toBe(86400);expect(event.description).toContain(`Anggota: ${name}`);
  const alarm=component.getFirstSubcomponent('valarm')!;expect(alarm.getFirstPropertyValue('action')).toBe('DISPLAY');expect((alarm.getFirstPropertyValue('trigger') as ICAL.Duration).toSeconds()).toBe(-21600);
 }
});
it('design token text pairs meet AA and focus/control meet 3:1',()=>{
 const css=readFileSync('src/styles.css','utf8');const vars=Object.fromEntries([...css.matchAll(/--([a-z-]+):(#(?:[0-9a-f]{6}|[0-9a-f]{3}))(?=[;}])/g)].map(m=>[m[1],m[2]]));
 function luminance(hex:string){if(hex.length===4)hex='#'+[...hex.slice(1)].map(c=>c+c).join('');const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722}
 function ratio(a:string,b:string){const x=luminance(a),y=luminance(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
 for(const [fg,bg] of [['text','background'],['muted','background'],['text','surface'],['muted','surface'],['surface','primary'],['surface','primary-hover'],['primary','primary-soft'],['task-rice','rice-soft'],['task-side','side-soft'],['error','error-soft']])expect(ratio(vars[fg],vars[bg]),`${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
 for(const fg of ['control-border','focus'])expect(ratio(vars[fg],vars.surface)).toBeGreaterThanOrEqual(3);
});
