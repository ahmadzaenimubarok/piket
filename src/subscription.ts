import {TEAM} from './data';
/** Public dataset only. A browser-local override cannot be fetched by Google. */
export function subscriptionLinks(member:string,base:string){
 if(!TEAM.some(name=>name===member))throw new Error('Pilih anggota dahulu.');
 const feed=new URL(`./calendars/piket-${member.toLowerCase()}.ics`,base);
 if(!['https:','http:'].includes(feed.protocol))throw new Error('Kalender harus dipublikasikan melalui HTTP(S).');
 const google=new URL('https://calendar.google.com/calendar/render');
 google.searchParams.set('cid',feed.href.replace(/^https?:/,'webcal:'));
 return {feed:feed.href,google:google.href};
}
