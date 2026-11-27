import {defineConfig,type Plugin} from 'vite';
import {readFileSync} from 'node:fs';
import {createFeeds} from './src/feeds';
function calendarFeeds():Plugin{
 const load=()=>createFeeds(readFileSync('public/data/jadwal-piket-desember-2026.csv','utf8'));
 return {name:'public-calendar-feeds',
  generateBundle(){for(const [fileName,source] of Object.entries(load()))this.emitFile({type:'asset',fileName,source});},
  configureServer(server){server.middlewares.use((req,res,next)=>{
   const path=(req.url??'').split('?')[0].replace(/^\//,'');if(!path.startsWith('calendars/'))return next();
   const content=load()[path];if(!content){res.statusCode=404;res.end('Kalender tidak ditemukan');return;}
   res.setHeader('Content-Type','text/calendar; charset=utf-8');res.setHeader('Cache-Control','no-cache');res.end(content);
  });}
 };
}
export default defineConfig({base:'./',plugins:[calendarFeeds()]});
