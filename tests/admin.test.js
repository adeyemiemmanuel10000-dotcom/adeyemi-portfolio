'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');const os=require('node:os');const path=require('node:path');
const {spawn}=require('node:child_process');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'portfolio-admin-test-'));
const port=process.env.TEST_PORT||3109;
const origin='http://127.0.0.1:'+port,token='test-setup-code-1234567890123456',password='safe-test-password-only';
let server,currentCookie='';
async function start(){
 server=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:port,PORTFOLIO_DATA_DIR:temp,ADMIN_SETUP_TOKEN:token,NODE_ENV:'test'},stdio:'inherit'});
 for(let i=0;i<50;i++){try{await fetch(origin);return}catch{await new Promise(r=>setTimeout(r,100))}}
 throw Error('Server did not start');
}
async function stop(){if(server&&!server.killed){server.kill();await new Promise(r=>server.once('exit',r))}}
async function req(route,method='GET',payload,options={}){
 const headers={...(options.auth!==false&&currentCookie?{cookie:currentCookie}:{}),...(options.csrf!==false?{'x-portfolio-admin':'1'}:{}),...options.headers};
 const r=await fetch(origin+route,{method,headers,body:payload===undefined?undefined:Buffer.isBuffer(payload)?payload:JSON.stringify(payload),redirect:'manual'});
 if(r.headers.has('set-cookie'))currentCookie=r.headers.get('set-cookie').split(';')[0];
 return r;
}
(async()=>{
 await start();
 let r=await req('/');assert.equal(r.status,200);let home=await r.text();assert(home.includes('Woojer')&&home.includes('ALIX')&&home.indexOf('ALIX')<home.indexOf('HarvestIQ'));assert(home.includes('id="count">10'));
 assert.equal((await req('/index.html?x=1')).headers.get('location'),'/?x=1');
 assert.equal((await req('/about.html')).status,200);
 assert.equal((await req('/admin-core.js')).status,404);
 assert.equal((await req('/admin-ui/admin.html')).status,404);
 r=await req('/admin');assert.equal(r.status,200);assert(r.headers.get('x-robots-tag').includes('noindex'));
 assert.equal((await req('/admin/api/content')).status,401);
 assert.equal((await req('/admin/api/analytics')).status,401);
 assert.equal((await req('/analytics.js')).status,404);
 assert.equal((await req('/analytics-client.js')).status,200);
 const traffic={auth:false,headers:{'x-portfolio-analytics':'1','content-type':'application/json','sec-fetch-site':'same-origin'}};
 assert.equal((await req('/api/visitor-event','POST',{type:'view',page:'Work',source:'Search',device:'Desktop'},traffic)).status,204);
 assert.equal((await req('/api/visitor-event','POST',{type:'view',page:'About me',source:'Internal',device:'Desktop'},traffic)).status,204);
 assert.equal((await req('/api/visitor-event','POST',{type:'action',page:'Work',action:'Project preview'},traffic)).status,204);
 assert.equal((await req('/api/visitor-event','POST',{type:'view',page:'Work',source:'Direct / unknown',device:'Mobile'},{...traffic,headers:{...traffic.headers,dnt:'1'}})).status,204);
 assert.equal((await req('/api/visitor-event','POST',{type:'view',page:'PRIVATE',source:'Search',device:'Desktop'},traffic)).status,400);
 assert.equal((await req('/api/visitor-event','POST',{type:'view',page:'Work',source:'Search',device:'Desktop'},{...traffic,headers:{...traffic.headers,origin:'https://example.com'}})).status,403);
 assert.equal((await req('/api/visitor-event','GET')).status,405);

 assert.equal((await req('/admin/api/setup','POST',{token,password},{csrf:false})).status,403);
 assert.equal((await req('/admin/api/setup','POST',{token:'wrong',password})).status,401);
 assert.equal((await req('/admin/api/setup','POST',{token,password:'short'})).status,400);
 r=await req('/admin/api/setup','POST',{token,password});assert.equal(r.status,200);assert(r.headers.get('set-cookie').includes('HttpOnly'));assert(r.headers.get('set-cookie').includes('SameSite=Strict'));
 assert.equal((await req('/admin/api/setup','POST',{token,password})).status,403);
 let stats=await (await req('/admin/api/analytics')).json();assert.equal(stats.days.length,90);let today=stats.days.at(-1);assert.equal(today.pageViews,2);assert.equal(today.entrances,1);assert.equal(today.pages['About me'],1);assert.equal(today.sources.Search,1);assert.equal(today.actions['Project preview'],1);
 assert.equal((await req('/api/visitor-event','POST',{type:'view',page:'Work',source:'Search',device:'Desktop'},{headers:traffic.headers})).status,204);
 assert.equal((await(await req('/admin/api/analytics')).json()).days.at(-1).pageViews,2); // owner sessions excluded
 r=await req('/admin/api/content');let c=await r.json();assert.equal(c.projects.length,10);assert.equal(c.projects[1].name,'ALIX');
 assert.equal((await req('/admin/api/content','PUT',c,{auth:false})).status,401);
 assert.equal((await req('/admin/api/content','PUT',c,{headers:{origin:'https://example.com'}})).status,403);
 let bad=structuredClone(c);bad.projects[0].link='javascript:alert(1)';assert.equal((await req('/admin/api/content','PUT',bad)).status,400);
 assert.equal((await req('/admin/api/upload','POST',Buffer.from('<svg></svg>'))).status,400);
 const bytes=fs.readFileSync('assets/portrait.webp');r=await req('/admin/api/upload','POST',bytes);assert.equal(r.status,200);const uploaded=(await r.json()).url;
 assert.equal((await req(uploaded,'GET',undefined,{auth:false})).status,404);
 c.projects[0].description='<script>alert(1)</script>';c.projects[0].name='Woojer & work';c.projects[1].hidden=true;
 c.projects.push({id:'new-1234567890abcdef',name:'New project',description:'Original work',type:'Web',category:'Development',link:'https://example.com/work',website:'https://example.com',image:uploaded,width:800,height:800,hidden:false});
 c.profile.bio='Testing & updated bio';c.profile.years='03+';c.profile.portrait=uploaded;c.profile.available=false;c.pricing[0].rate='$120';
 c.testimonials.push({name:'Test Client',role:'Example title',quote:'Only a local test.'});
 r=await req('/admin/api/content','PUT',c);assert.equal(r.status,200,await r.text());
 assert.equal((await req('/admin/api/content','PUT',c)).status,400); // stale edit
 assert.equal((await req(uploaded,'GET',undefined,{auth:false})).status,200);
 home=await (await req('/')).text();assert(home.includes('Woojer &amp; work'));assert(home.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));assert(!home.includes('<script>alert(1)</script>'));assert(home.includes('New project')&&home.includes('CURRENTLY BOOKED')&&home.includes('$120')&&home.includes('Test Client'));
 const about=await (await req('/about.html')).text();assert(about.includes('Testing &amp; updated bio')&&about.includes('03+')&&about.includes(uploaded));
 const js=await (await req('/projects.js')).text();assert(js.includes('new project')||js.includes('New project'));assert(!js.includes('<script>alert(1)</script>'));require('node:vm').runInNewContext(js);
 await stop();await start();currentCookie='';
 assert.equal((await req('/admin/api/content')).status,401);assert.equal((await req('/admin/api/login','POST',{password:'wrong'})).status,401);assert.equal((await req('/admin/api/login','POST',{password})).status,200);
 stats=await(await req('/admin/api/analytics')).json();assert.equal(stats.days.at(-1).pageViews,2);assert.equal(stats.days.at(-1).entrances,1);assert.equal(stats.days.at(-1).actions['Project preview'],1);
 c=await (await req('/admin/api/content')).json();assert.equal(c.projects.length,11);assert.equal(c.profile.years,'03+');assert.equal(c.version,1);
 assert.equal((await req('/admin/api/logout','POST')).status,200);assert.equal((await req('/admin/api/content')).status,401);
 console.log('PASS: default rendering, protected login/setup, CSRF, validation, private uploads, publish, escaping, persistence, logout');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await stop();fs.rmSync(temp,{recursive:true,force:true})});
