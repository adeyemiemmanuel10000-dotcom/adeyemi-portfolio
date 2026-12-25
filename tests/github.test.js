'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');const os=require('node:os');const path=require('node:path');
const http=require('node:http');const crypto=require('node:crypto');const {spawn}=require('node:child_process');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'portfolio-github-test-'));
for(const f of ['server.js','analytics.js','admin-core.js','github-store.js','projects.js','index.html','about.html','app.js'])fs.copyFileSync(f,path.join(temp,f));
fs.cpSync('admin-ui',path.join(temp,'admin-ui'),{recursive:true});
const sha=v=>crypto.createHash('sha1').update(JSON.stringify(v)).digest('hex');
const blobs=new Map(),trees=new Map(),commits=new Map();let branch,conflict=false,interrupted=false,called=[];
const initialFiles={'README.md':sha('existing source')};const initialTree=sha(initialFiles);trees.set(initialTree,initialFiles);
branch=sha({initialTree});commits.set(branch,{tree:initialTree,parents:[]});
function createMock(){
 return http.createServer(async(req,res)=>{
  let raw='';for await(const chunk of req)raw+=chunk;
  const body=raw?JSON.parse(raw):null;const u=new URL(req.url,'http://127.0.0.1');
  if(u.pathname.startsWith('/raw/')){
    const name=u.pathname.slice(5),files=trees.get(commits.get(branch).tree),bytes=blobs.get(files[name]);
    if(!bytes){res.writeHead(404);res.end();return}
    res.writeHead(200,{'Content-Type':'application/octet-stream','Content-Length':bytes.length});res.end(bytes);return;
  }
  const route=u.pathname.replace('/repos/adeyemiemmanuel10000-dotcom/adeyemi-portfolio','');
  called.push([req.method,route]);
  const owner=req.headers.authorization==='Bearer github_pat_test_only_not_real';
  if(route==='/user')return out(200,owner?{id:294165078,login:'adeyemiemmanuel10000-dotcom'}:{id:99,login:'other-user'});
  assert(owner);
  function out(code,obj){res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(obj))}
  if(route==='/git/ref/heads/main')return out(200,{object:{sha:branch}});
  if(route==='/contents/portfolio-content.json'){
    const c=commits.get(u.searchParams.get('ref'));const files=trees.get(c?.tree);const value=blobs.get(files?.['portfolio-content.json']);
    return value?out(200,{encoding:'base64',content:value.toString('base64')}):out(404,{message:'Not Found'});
  }
  if(req.method==='GET'&&route.startsWith('/git/commits/')){const c=commits.get(route.split('/').pop());return out(200,{tree:{sha:c.tree}})}
  if(route==='/git/blobs'&&req.method==='POST'){const bytes=Buffer.from(body.content,'base64');const id=sha(body.content);blobs.set(id,bytes);return out(201,{sha:id})}
  if(route==='/git/trees'&&req.method==='POST'){
    const base=trees.get(body.base_tree);assert(base);const files={...base};for(const entry of body.tree){assert(entry.path==='portfolio-content.json'||/^portfolio-media\/[a-f0-9]{32}\.(jpg|webp|png)$/.test(entry.path));files[entry.path]=entry.sha}
    const id=sha(files);trees.set(id,files);return out(201,{sha:id});
  }
  if(route==='/git/commits'&&req.method==='POST'){const id=sha(body);commits.set(id,{tree:body.tree,parents:body.parents});return out(201,{sha:id})}
  if(route==='/git/refs/heads/main'&&req.method==='PATCH'){
    assert.equal(body.force,false);if(conflict)return out(422,{message:'not a fast forward'});
    assert.equal(commits.get(body.sha).parents[0],branch);branch=body.sha;
    if(interrupted){interrupted=false;req.socket.destroy();return}
    return out(200,{object:{sha:branch}});
  }
  return out(404,{message:'unknown route'});
 });
}
let server,mock,origin,cookie='',mockPort,appPort;
async function start(withCredentials=true,publicSync=false){
 server=spawn(process.execPath,['server.js'],{cwd:temp,env:{...process.env,PORT:appPort,PORTFOLIO_STORAGE:'github',PORTFOLIO_GITHUB_TOKEN:withCredentials?'github_pat_test_only_not_real':'',PORTFOLIO_ADMIN_PASSWORD:withCredentials?'test-password-only-123':'',PORTFOLIO_TEST_GITHUB_API:'http://127.0.0.1:'+mockPort,PORTFOLIO_TEST_PUBLIC_RAW:publicSync?'http://127.0.0.1:'+mockPort+'/raw/':'',NODE_ENV:'test'},stdio:'inherit'});
 origin='http://127.0.0.1:'+appPort;
 for(let i=0;i<50;i++){try{await fetch(origin);return}catch{await new Promise(r=>setTimeout(r,100))}}
 throw Error('App did not start');
}
async function stop(){if(server&&!server.killed){server.kill();await new Promise(r=>server.once('exit',r))}}
async function req(route,method='GET',payload,options={}){
 const headers={...(options.auth!==false&&cookie?{cookie}:{}),'x-portfolio-admin':'1',...options.headers};
 const r=await fetch(origin+route,{method,headers,body:payload===undefined?undefined:Buffer.isBuffer(payload)?payload:JSON.stringify(payload)});
 if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];
 return r;
}
function deploy(){
 const files=trees.get(commits.get(branch).tree);for(const [name,id] of Object.entries(files)){if(name==='portfolio-content.json'||name.startsWith('portfolio-media/')){const target=path.join(temp,name);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,blobs.get(id));}}
}
(async()=>{
 mock=createMock();await new Promise(r=>mock.listen(0,'127.0.0.1',r));mockPort=mock.address().port;
 const reserve=http.createServer();await new Promise(r=>reserve.listen(0,'127.0.0.1',r));appPort=reserve.address().port;await new Promise(r=>reserve.close(r));
 await start();
 let session=await(await req('/admin/api/session')).json();assert.deepEqual(session,{authenticated:false,configured:true,setup:false,storage:true,mode:'github',tokenLogin:false});
 assert.equal((await req('/admin/api/content')).status,401);
 assert.equal((await req('/admin/api/setup','POST',{token:'bad',password:'test-password-only-123'})).status,403);
 assert.equal((await req('/admin/api/login','POST',{password:'incorrect'})).status,401);
 assert.equal((await req('/admin/api/login','POST',{password:'test-password-only-123'})).status,200);
 const initial=await (await req('/admin/api/content')).json();assert.equal(initial.version,0);
 const bytes=fs.readFileSync('assets/portrait.webp');
 const uploaded=await (await req('/admin/api/upload','POST',bytes)).json();assert(uploaded.url.startsWith('/media/'));
 assert.equal((await req(uploaded.url,'GET',undefined,{auth:false})).status,404);
 assert.equal(called.length,0); // draft never touches GitHub
 let next=structuredClone(initial);next.projects[0].name='Updated Project';next.projects[0].image=uploaded.url;next.profile.bio='New biography';next.pricing[0].rate='$123';
 next.testimonials.push({name:'Test Client',role:'QA',quote:'Only a local test.'});
 let bad=structuredClone(next);bad.projects[0].link='javascript:alert(1)';assert.equal((await req('/admin/api/content','PUT',bad)).status,400);assert.equal(called.length,0);
 assert.equal((await req('/admin/api/content','PUT',next,{auth:false})).status,401);assert.equal(called.length,0);
 const oldBranch=branch;conflict=true;assert.equal((await req('/admin/api/content','PUT',next)).status,400);assert.equal(branch,oldBranch);assert.equal((await(await req('/admin/api/content')).json()).version,0);
 conflict=false;interrupted=true;
 let r=await req('/admin/api/content','PUT',next);assert.equal(r.status,200,await r.clone().text());let result=await r.json();assert.equal(result.storage,'github');assert.equal(result.version,1);assert.equal(result.commit,branch);
 assert.equal((await req(uploaded.url,'GET',undefined,{auth:false})).status,200);
 const currentFiles=trees.get(commits.get(branch).tree);assert(currentFiles['README.md']);assert(currentFiles['portfolio-content.json']);assert(currentFiles['portfolio-media/'+uploaded.url.split('/').pop()]);
 const committed=blobs.get(currentFiles['portfolio-content.json']).toString();assert(!committed.includes('github_pat_test')&&!committed.includes('test-password-only')&&!committed.includes('originalImage'));
 assert((await(await req('/')).text()).includes('Updated Project'));
 await stop();await start();cookie='';
 assert.equal((await req('/admin/api/login','POST',{password:'test-password-only-123'})).status,200);
 assert.equal((await req('/admin/api/content','PUT',next)).status,400); // older deployment cannot overwrite remote version
 await stop();await start(false,true);cookie='';
 let recovered=false;
 for(let i=0;i<30;i++){const html=await(await req('/')).text();if(html.includes('Updated Project')){recovered=true;break}await new Promise(r=>setTimeout(r,100))}
 assert(recovered,'Old container must recover latest GitHub snapshot without a new deploy');
 assert.equal((await req(uploaded.url)).status,200);
 await stop();deploy();await start(false);cookie='';
 session=await(await req('/admin/api/session')).json();assert.equal(session.storage,true);assert.equal(session.configured,false);assert.equal(session.tokenLogin,true);
 const home=await(await req('/')).text();assert(home.includes('Updated Project')&&home.includes('$123')&&home.includes('Test Client'));
 assert((await(await req('/about.html')).text()).includes('New biography'));
 assert.equal((await req(uploaded.url)).status,200);assert.equal((await req('/portfolio-content.json')).status,404);assert.equal((await req('/portfolio-media/'+uploaded.url.split('/').pop())).status,404);
 assert.equal((await req('/admin/api/login','POST',{token:'github_pat_another_test_account'})).status,401);
 assert.equal((await req('/admin/api/login','POST',{token:'github_pat_test_only_not_real'})).status,200);
 const restored=await(await req('/admin/api/content')).json();assert.equal(restored.version,1);assert.equal(restored.projects[0].name,'Updated Project');
 restored.profile.bio='Token-login publish test';const tokenResult=await req('/admin/api/content','PUT',restored);assert.equal(tokenResult.status,200,await tokenResult.clone().text());assert.equal((await tokenResult.json()).version,2);
 assert.equal((await req('/admin/api/logout','POST')).status,200);
 console.log('PASS: GitHub mode login, private drafts, safe atomic commit, non-force conflict and uncertain-response recovery, stale deployment rejection, public persistence without credentials, direct GitHub snapshot recovery, re-login.');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await stop();if(mock)await new Promise(r=>mock.close(r));fs.rmSync(temp,{recursive:true,force:true})});
