'use strict';
// First-party aggregate counters. No visitor IDs, IPs, cookies, full URLs or raw referrers.
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {randomBytes}=require('node:crypto');
const DAY=86400000,HISTORY=90;
const pages=['Work','About me','Brand collection'];
const sources=['Direct / unknown','Search','Social','Portfolio platform','Email / campaign','Other referral','Internal'];
const devices=['Mobile','Desktop','Tablet'];
const actions=['Project preview','Full work','Live website','Project enquiry','Strategy call','WhatsApp','Request CV'];
const blank=keys=>Object.fromEntries(keys.map(k=>[k,0]));
const dayKey=now=>new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Lagos',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(now));
function emptyDay(){return {pageViews:0,entrances:0,pages:blank(pages),sources:blank(sources.filter(s=>s!=='Internal')),devices:blank(devices),actions:blank(actions)}}
function createAnalytics({file='',now=()=>Date.now()}={}){
  let base={startedAt:new Date(now()).toISOString(),updatedAt:null,days:{}},disk=!!file;
  if(file)try{
    const old=JSON.parse(fs.readFileSync(file,'utf8'));
    if(old&&typeof old.startedAt==='string'&&old.days&&typeof old.days==='object')base=old;
  }catch(e){if(e.code!=='ENOENT')disk=false}
  const prune=()=>{
    const first=dayKey(now()-(HISTORY-1)*DAY);
    for(const key of Object.keys(base.days))if(key<first)delete base.days[key];
  };
  const save=()=>{
    if(!disk)return;
    const tmp=file+'.'+randomBytes(8).toString('hex')+'.tmp';
    try{fs.mkdirSync(path.dirname(file),{recursive:true,mode:0o700});fs.writeFileSync(tmp,JSON.stringify(base),{flag:'wx',mode:0o600});fs.renameSync(tmp,file)}
    catch{disk=false;try{fs.unlinkSync(tmp)}catch{}}
  };
  // Strict finite categories bound implementation and prevent arbitrary user data from being stored.
  function record(event){
    if(!event||!pages.includes(event.page))return false;
    if(event.type==='view'){
      if(!sources.includes(event.source)||!devices.includes(event.device))return false;
    }else if(event.type!=='action'||!actions.includes(event.action))return false;
    prune();const key=dayKey(now());const d=base.days[key]??=emptyDay();
    for(const page of pages)if(!Number.isFinite(d.pages[page]))d.pages[page]=0;
    if(event.type==='view'){
      d.pageViews++;d.pages[event.page]++;d.devices[event.device]++;
      if(event.source!=='Internal'){d.entrances++;d.sources[event.source]++}
    }else d.actions[event.action]++;
    base.updatedAt=new Date(now()).toISOString();save();return true;
  }
  function report(){
    prune();const days=[];
    for(let i=HISTORY-1;i>=0;i--){const date=dayKey(now()-i*DAY);const stored=base.days[date]||emptyDay();days.push({date,...stored,pages:{...blank(pages),...stored.pages}})}
    return {startedAt:base.startedAt,updatedAt:base.updatedAt,days,storage:disk?'local':'memory',timezone:'Africa/Lagos'};
  }
  return {record,report}
}
const existingVolume=process.env.PORTFOLIO_DATA_DIR||process.env.RAILWAY_VOLUME_MOUNT_PATH;
const file=process.env.PORTFOLIO_ANALYTICS_FILE||(existingVolume?path.join(existingVolume,'visitor-analytics-v1.json'):process.env.NODE_ENV==='test'?'':path.join(os.tmpdir(),'adeyemi-visitor-analytics-v1.json'));
const analytics=createAnalytics({file});
// Bounded public ingress. No raw address is inspected or retained by this feature.
let minute=0,received=0;
function end(res,code){res.writeHead(code,{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end()}
async function handle(req,res,owner=false){
  if(req.method!=='POST')return end(res,405);
  if(req.headers['x-portfolio-analytics']!=='1'||req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin')return end(res,403);
  if(req.headers.origin){try{if(new URL(req.headers.origin).host!==req.headers.host)return end(res,403)}catch{return end(res,403)}}
  if(owner||req.headers.dnt==='1'||req.headers['sec-gpc']==='1'||/bot|crawler|spider|headless|preview/i.test(String(req.headers['user-agent']||'')))return end(res,204);
  const t=Math.floor(Date.now()/60000);if(t!==minute){minute=t;received=0}
  if(++received>1200)return end(res,429);
  if(!String(req.headers['content-type']||'').startsWith('application/json'))return end(res,415);
  if(Number(req.headers['content-length'])>512)return end(res,413);
  let raw='';
  try{for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>512)return end(res,413)}
    return end(res,analytics.record(JSON.parse(raw))?204:400);
  }catch{return end(res,400)}
}
module.exports={createAnalytics,handle,report:analytics.report};
