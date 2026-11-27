import {it,expect} from 'vitest';
import {subscriptionLinks} from '../src/subscription';
it('builds Google subscription redirect for full public member feed, not one event or blob',()=>{
 const links=subscriptionLinks('Ahmad','https://example.com/piket-calendar/?member=ahmad&month=2026-12');
 expect(links.feed).toBe('https://example.com/piket-calendar/calendars/piket-ahmad.ics');
 const google=new URL(links.google);expect(google.origin).toBe('https://calendar.google.com');expect(google.pathname).toBe('/calendar/render');
 expect(google.searchParams.get('cid')).toBe('webcal://example.com/piket-calendar/calendars/piket-ahmad.ics');
 expect(google.searchParams.has('action')).toBe(false);
 expect(()=>subscriptionLinks('','https://example.com/')).toThrow();
 expect(()=>subscriptionLinks('../all','https://example.com/')).toThrow();
});
