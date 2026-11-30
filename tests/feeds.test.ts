import {it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import ICAL from 'ical.js';
import {createFeeds} from '../src/feeds';
const csv=readFileSync('public/data/jadwal-piket-desember-2026.csv','utf8');
it.each([['ahmad',31],['natan',31],['arfan',31],['kezia',6],['cahyo',7],['dinda',6]])('publishes all assignments for %s only', (member,count)=>{
 const feeds=createFeeds(csv);const content=feeds[`calendars/piket-${member}.ics`];
 const events=new ICAL.Component(ICAL.parse(content)).getAllSubcomponents('vevent');expect(events).toHaveLength(count as number);
 for(const e of events)expect(String(e.getFirstPropertyValue('description')).toLowerCase()).toContain(`anggota: ${member}`);
});
it('rejects invalid public seed before publishing feeds',()=>expect(()=>createFeeds('invalid')).toThrow());
