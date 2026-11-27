import {parseSchedule} from './data';
import {members} from './selectors';
import {exportICS} from './ics';
/** Build-time only: publish full public per-member schedules, never localStorage data. */
export function createFeeds(csv:string):Record<string,string>{
 const parsed=parseSchedule(csv);if(parsed.errors.length)throw new Error(parsed.errors.map(e=>`Baris ${e.row}: ${e.message}`).join(' '));
 return Object.fromEntries(members(parsed.rows).map(member=>[`calendars/piket-${member.toLowerCase()}.ics`,exportICS(parsed.rows,member).content]));
}
