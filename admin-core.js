'use strict';
const fs = require('node:fs');
const analytics = require('./analytics');
const path = require('node:path');
const os = require('node:os');
const {createGitHubStore,readPublicFile,CONTENT_FILE,MEDIA_DIR,MAX_MEDIA_BYTES}=require('./github-store');
const crypto = require('node:crypto');
const {projects: original, projectImage, projectHref, escapeHTML: esc} = require('./projects');
const base = original.map((p,i)=>({
  id:'p'+(i+1),name:p.name,description:p.description,type:p.type,
  category:p.category||'UI/UX Design',link:p.link?'https://www.behance.net/gallery/'+p.link:'',website:p.website||'',
  image:projectImage(p,i),width:p.width,height:p.height,hidden:false,order:p.displayOrder??i+1
})).sort((a,b)=>a.order-b.order);
const profileDefaults = {
  lead:'a Product Designer',leadTail:' who makes complex digital experiences feel clear.',
  intro1:'I work on mobile apps, websites, dashboards and design systems, turning ideas and complicated requirements into useful, intuitive digital products.',
  intro2:'My work sits between people, design and technology. I explore what people need, think through the problem, and bring it to life with thoughtful visuals and functional experiences.',
  bio:'I’m Adeyemi Emmanuel Ayomide (adeyemiuidesigner), a product designer, app and website developer, and graphic designer. I turn complex ideas into clear, useful digital experiences.',
  years:'02+',projects:'10+',industries:'05+',products:'06+',available:true,
  portrait:'assets/portrait.webp',avatar:'assets/avatar-motion/avatar-character.webp'
};
const pricingDefaults = [
  {name:'App Store shots',description:'Store-ready screenshots that show off your app and its best features.',rate:'$100',timeline:'Estimated delivery: 3 days'},
  {name:'Websites',description:'A thoughtful landing page or website that communicates your brand clearly.',rate:"Let's talk",timeline:'Timeline depends on project scope'},
  {name:'App design',description:'Complete UI/UX design for a new digital product or important feature.',rate:"Let's talk",timeline:'Timeline depends on project scope'}
];
// Default to GitHub. A legacy volume mode remains available for local testing.
const gitMode=process.env.PORTFOLIO_STORAGE==='github'||!process.env.PORTFOLIO_DATA_DIR&&!process.env.RAILWAY_VOLUME_MOUNT_PATH;
const dataDir=gitMode?'':process.env.PORTFOLIO_DATA_DIR||process.env.RAILWAY_VOLUME_MOUNT_PATH||'';
const db=gitMode?path.join(__dirname,CONTENT_FILE):dataDir&&path.join(dataDir,'portfolio.json');
const credentials=dataDir&&path.join(dataDir,'admin-credentials.json');
const publishedMediaDir=gitMode?path.join(__dirname,MEDIA_DIR):dataDir&&path.join(dataDir,'uploads');
const gitToken=gitMode?process.env.PORTFOLIO_GITHUB_TOKEN||'':'';
let gitStore=null,uploadDir='';
const setupToken=gitMode?'':process.env.ADMIN_SETUP_TOKEN||'';
const secure=process.env.NODE_ENV==='production'||!!process.env.RAILWAY_ENVIRONMENT;
let ready=false;
if(gitMode){
  try{
    uploadDir=fs.mkdtempSync(path.join(os.tmpdir(),'portfolio-pending-'));
    if(gitToken)gitStore=makeStore(gitToken);
    ready=true;
  }catch{console.error('GitHub portfolio connection could not be initialized.')}
}else if(dataDir){
  try{uploadDir=publishedMediaDir;fs.mkdirSync(uploadDir,{recursive:true,mode:0o700});fs.accessSync(dataDir,fs.constants.W_OK);ready=true}
  catch(e){console.error('Portfolio admin storage is unavailable:',e.code)}
}
function makeStore(token){
  // Test endpoint injection is impossible in production.
  const apiBase=process.env.NODE_ENV==='test'&&process.env.PORTFOLIO_TEST_GITHUB_API?process.env.PORTFOLIO_TEST_GITHUB_API:undefined;
  return createGitHubStore({token,...(apiBase?{apiBase}:{})});
}
const testimonialDefaults = [
  {
    "name": "Kfir Bar-Levav",
    "role": "Co-founder, Woojer",
    "quote": "I just went through the new UI screens—truly kol hakavod (well done) Emmanuel . The flow is super intuitive, clean, and hits the exact feeling we want users to experience. You nailed the details without overcomplicating things. Keep up the great work, really appreciate what you're bringing to the team."
  },
  {
    "name": "Samuel Akintunde",
    "role": "Founder, ALIX Ventures Limited",
    "quote": "Working with Adeyemi Emmanuel (Adeyemi UI/UX Designer) on the Alix website was a valuable experience. He demonstrated a good understanding of our brand vision and translated our business concept into a clean, modern and professionally structured digital experience.\n\nOne thing I particularly appreciate about his work is how the design communicates what Alix represents while making the platform’s services and purpose easier for potential customers to understand. The layout, navigation structure, service presentation and call-to-action placements all contribute to giving the website a more organised and user-friendly feel.\n\nI genuinely appreciate his work and dedication, and I’d gladly recommend him!"
  }
];
function defaults(){return {version:0,projects:structuredClone(base),profile:structuredClone(profileDefaults),pricing:structuredClone(pricingDefaults),testimonials:structuredClone(testimonialDefaults)}}
function withNewBaseProjects(snapshot){
  if(!Array.isArray(snapshot.projects))return snapshot;
  const seen=new Set(snapshot.projects.map(p=>p.id));const missing=base.filter(p=>!seen.has(p.id));
  if(!missing.length)return snapshot;
  let order=Math.max(0,...snapshot.projects.map(p=>Number(p.order)||0));
  return {...snapshot,projects:[...snapshot.projects,...missing.map(p=>({...structuredClone(p),order:++order}))]};
}
let state=defaults();
if(db&&fs.existsSync(db)){
  try{state=withNewBaseProjects(JSON.parse(fs.readFileSync(db,'utf8')));if(!Array.isArray(state.projects)||!state.profile||!Array.isArray(state.pricing)||!Array.isArray(state.testimonials))throw Error('invalid content')}
  catch(e){console.error('Portfolio content could not be read; admin disabled.');ready=false;state=defaults()}
}
let auth=null;
const configuredPassword=gitMode?process.env.PORTFOLIO_ADMIN_PASSWORD||'':'';
if(gitMode&&configuredPassword.length>=12&&configuredPassword.length<=128){
  const salt=crypto.randomBytes(16).toString('hex');auth={salt,hash:hashPassword(configuredPassword,salt)};
}else if(!gitMode&&ready&&fs.existsSync(credentials)){
  try{auth=JSON.parse(fs.readFileSync(credentials,'utf8'));if(!/^[a-f0-9]{32}$/.test(auth.salt)||!/^[a-f0-9]{128}$/.test(auth.hash))throw Error('invalid credentials')}
  catch(e){console.error('Portfolio credentials could not be read; admin disabled.');ready=false;auth=null}
}
function atomic(file,obj){
  const tmp=file+'.'+crypto.randomBytes(8).toString('hex')+'.tmp';
  try{fs.writeFileSync(tmp,JSON.stringify(obj,null,2),{flag:'wx',mode:0o600});fs.renameSync(tmp,file)}finally{try{fs.unlinkSync(tmp)}catch{}}
}
function str(v,max=300,required=true){
  if(typeof v!=='string'||v.length>max||required&&!v.trim()||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v))throw Error('Check required text fields and character limits.');
  return v.trim();
}
function url(v){
  v=str(v,1200,false);if(!v)return '';
  let u;try{u=new URL(v)}catch{throw Error('Enter a complete https:// link.')}
  if(u.protocol!=='https:'||u.username||u.password)throw Error('Only HTTPS links without credentials are allowed.');
  return u.href;
}
const uploadPattern=/^\/media\/([a-f0-9]{32}\.(?:webp|png|jpg))$/;
function image(v,allowed){
  if(allowed&&v===allowed)return v;
  const match=typeof v==='string'&&v.match(uploadPattern);
  if(!match||!mediaPath(match[1]))throw Error('Please upload a valid cover image.');
  return v;
}
function mediaPath(name){
  if(!/^[a-f0-9]{32}\.(?:webp|png|jpg)$/.test(name))return null;
  for(const directory of [publishedMediaDir,uploadDir])if(directory){const file=path.join(directory,name);if(fs.existsSync(file))return file;}
  return null;
}
function dimension(n){if(!Number.isInteger(n)||n<16||n>12000)throw Error('Invalid image dimensions.');return n}
function clean(input){
  if(!input||typeof input!=='object'||!Array.isArray(input.projects)||input.projects.length>60||input.projects.length<base.length)throw Error('Invalid project collection.');
  if(input.version!==state.version)throw Error('Someone changed the portfolio. Reload before publishing.');
  let seen=new Set();
  const projects=input.projects.map((p,index)=>{
    const existing=base.find(b=>b.id===p.id);
    if((!existing&&!/^new-[a-f0-9]{16}$/.test(p.id))||seen.has(p.id))throw Error('Invalid project ID.');
    seen.add(p.id);
    if(!['UI/UX Design','Development','Graphic Design'].includes(p.category))throw Error('Select a category.');
    return {id:p.id,name:str(p.name,90),description:str(p.description,250),type:str(p.type,90),category:p.category,link:url(p.link),website:url(p.website),image:image(p.image,existing?.image),width:dimension(p.width),height:dimension(p.height),hidden:!!p.hidden,order:index+1};
  });
  if(base.some(b=>!seen.has(b.id)))throw Error('Existing projects can be hidden, not deleted.');
  const p=input.profile||{};
  const profile={};
  for(const name of ['lead','leadTail','intro1','intro2','bio','years','projects','industries','products']){
    profile[name]=str(p[name],['years','projects','industries','products'].includes(name)?12:700);
  }
  profile.available=!!p.available;profile.portrait=image(p.portrait,profileDefaults.portrait);profile.avatar=image(p.avatar,profileDefaults.avatar);
  if(!Array.isArray(input.pricing)||input.pricing.length!==3)throw Error('Invalid pricing packages.');
  const pricing=input.pricing.map(p=>({name:str(p.name,90),description:str(p.description,300),rate:str(p.rate,60),timeline:str(p.timeline,120)}));
  if(!Array.isArray(input.testimonials)||input.testimonials.length>20)throw Error('Too many testimonials.');
  const testimonials=input.testimonials.map(t=>({name:str(t.name,90),role:str(t.role,120,false),quote:str(t.quote,3000)}));
  return {version:state.version+1,projects,profile,pricing,testimonials};
}
function liveProjects(){
  if(!state.version)return structuredClone(original);
  const items=state.projects;
  const merged=original.map((orig,i)=>{
    const p=items.find(r=>r.id==='p'+(i+1));if(!p)return orig;const b=base.find(r=>r.id===p.id);
    const changed=p.image!==b.image;
    const out={...orig,name:p.name,description:p.description,type:p.type,category:p.category,website:p.website,hidden:p.hidden,displayOrder:p.order};
    if(p.category!==b.category)delete out.additionalCategories;
    if(p.link===b.link){/* retain original Behance URLs and labels */}
    else{delete out.link;if(p.link){const match=p.link.match(/^https:\/\/www\.behance\.net\/gallery\/(.+)$/);if(match)out.link=match[1];else out.externalUrl=p.link}}
    if(changed){for(const key of ['woojer','harvest','alix','micro','purple','paytech','timskill','featuredGraphic','bincom','artworkUrl'])delete out[key];out.parts=[];out.customCover=true;out.image=p.image;out.width=p.width;out.height=p.height;out.matte='#f2f2f2';}
    return out;
  });
  for(const p of items.filter(r=>r.id.startsWith('new-'))){
    merged.push({name:p.name,description:p.description,type:p.type,category:p.category,externalUrl:p.link,website:p.website,image:p.image,width:p.width,height:p.height,matte:'#f2f2f2',parts:[],customCover:true,displayOrder:p.order,hidden:p.hidden});
  }
  return merged;
}
function renderTestimonials(){
  if(!state.testimonials.length)return '<p class="testimonial-empty">Client testimonials will be added here when available.</p>';
  const entries=state.testimonials;
  const tabs=entries.map((t,i)=>{
    const initials=t.name.trim().split(/\s+/).slice(0,2).map(w=>Array.from(w)[0]).join('').toUpperCase();
    return '<button type="button" class="testimonial-tab" id="testimonial-tab-'+i+'" role="tab" aria-controls="testimonial-panel-'+i+'" aria-selected="'+(i===0)+'" tabindex="'+(i===0?0:-1)+'"><span class="testimonial-initials" aria-hidden="true">'+esc(initials)+'</span><span>'+esc(t.name)+'</span></button>';
  }).join('');
  const panels=entries.map((t,i)=>{
    const paragraphs=t.quote.split(/\r?\n\s*\r?\n/).map(x=>'<p>'+esc(x)+'</p>').join('');
    const credit=t.role?t.name+' · '+t.role:t.name;
    return '<figure id="testimonial-panel-'+i+'" class="testimonial-panel" role="tabpanel" aria-labelledby="testimonial-tab-'+i+'" tabindex="0"><blockquote>'+paragraphs+'</blockquote><figcaption>'+esc(credit)+'</figcaption></figure>';
  }).join('');
  return '<div class="cms-testimonials"><div class="testimonial-tabs" role="tablist" aria-label="Client testimonials">'+tabs+'</div><div class="testimonial-panels">'+panels+'</div></div>';
}
function renderHTML(html){
  html=html.replace('<!-- testimonial content -->',()=>renderTestimonials());
  if(!state.version)return html;
  const p=state.profile;
  const pairs=[['a Product Designer',p.lead],[' who makes complex digital experiences feel clear.',' '+p.leadTail.trim()],...['intro1','intro2','bio'].map(k=>[profileDefaults[k],p[k]])];
  for(const [old,value] of pairs)html=html.replace(old,()=>esc(value));
  for(const [label,key] of [['Years of experience','years'],['Portfolio projects','projects'],['Industries explored','industries'],['Featured digital products','products']]){
    html=html.replace('<dt>'+label+'</dt><dd>'+profileDefaults[key]+'</dd>','<dt>'+label+'</dt><dd>'+esc(p[key])+'</dd>');
  }
  html=html.replace(/class="about-portrait" src="[^"]+"/g,()=> 'class="about-portrait" src="'+esc(p.portrait)+'"')
    .replace(/class="avatar-character" src="[^"]+"/g,()=> 'class="avatar-character" src="'+esc(p.avatar)+'"');
  if(p.portrait!==profileDefaults.portrait)html=html.replaceAll('https://adeyemiuidesigner.up.railway.app/assets/portrait.webp','https://adeyemiuidesigner.up.railway.app'+p.portrait);
  if(!p.available)html=html.replace('● AVAILABLE FOR WORK','● CURRENTLY BOOKED');
  let i=0;
  html=html.replace(/<div class="pricing-heading"><h3>[\s\S]*?<\/div>\s*<div class="pricing-rate"><strong>[\s\S]*?<\/div>/g,()=>{const t=state.pricing[i++];return '<div class="pricing-heading"><h3>'+esc(t.name)+'</h3><p>'+esc(t.description)+'</p></div><div class="pricing-rate"><strong>'+esc(t.rate)+'</strong><span>'+esc(t.timeline)+'</span></div>'});
  return html;
}
const sessions=new Map();
let failures=[];let publishing=false;
function session(req){
  const id=String(req.headers.cookie||'').match(/(?:^|;\s*)portfolio_admin=([a-f0-9]{64})(?:;|$)/)?.[1];
  if(!id)return null;
  const record=sessions.get(id);
  if(!record||record.expires<Date.now()){sessions.delete(id);return null}return id;
}
function cookie(id,age){return 'portfolio_admin='+id+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+age+(secure?'; Secure':'')}
function json(res,code,body,headers={}){
  res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow',...headers});res.end(JSON.stringify(body));
}
function checkSecret(a,b){const x=crypto.createHash('sha256').update(a).digest(),y=crypto.createHash('sha256').update(b).digest();return crypto.timingSafeEqual(x,y)}
function mayAttempt(){failures=failures.filter(t=>Date.now()-t<600000);return failures.length<15}
function hashPassword(p,salt){return crypto.scryptSync(p,salt,64).toString('hex')}
async function body(req,limit){
  const chunks=[];let n=0;
  for await (const chunk of req){n+=chunk.length;if(n>limit)throw Error('Request too large.');chunks.push(chunk)}
  return Buffer.concat(chunks);
}
function csrf(req){
  if(req.headers['x-portfolio-admin']!=='1')return false;
  const origin=req.headers.origin;
  if(origin){try{if(new URL(origin).host!==req.headers.host)return false}catch{return false}}
  return true;
}
function mimeOf(b){
  if(b.length>16&&b[0]===0xff&&b[1]===0xd8&&b[2]===0xff)return ['jpg','image/jpeg'];
  if(b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return ['png','image/png'];
  if(b.length>16&&b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP')return ['webp','image/webp'];
  return null;
}
function referenced(v){return state.profile.portrait===v||state.profile.avatar===v||state.projects.some(p=>!p.hidden&&p.image===v)}
async function handle(req,res,u){
  if(u.startsWith('/media/')){
    const m=u.match(uploadPattern);
    if(!m||!referenced(u)&&!session(req)){res.writeHead(404);res.end();return true}
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return true}
    const file=mediaPath(m[1]);
    try{if(!file)throw Error();const b=fs.readFileSync(file),mime=mimeOf(b);if(!mime)throw Error();res.writeHead(200,{'Content-Type':mime[1],'Content-Length':b.length,'Cache-Control':referenced(u)?'public,max-age=86400':'no-store','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:b)}
    catch{res.writeHead(404);res.end()}return true;
  }
  if(!u.startsWith('/admin'))return false;
  if(['/admin','/admin/','/admin/admin.js','/admin/admin.css'].includes(u)&&['GET','HEAD'].includes(req.method)){
    const name=u.endsWith('.js')?'admin.js':u.endsWith('.css')?'admin.css':'admin.html';
    const b=fs.readFileSync(path.join(__dirname,'admin-ui',name));
    res.writeHead(200,{'Content-Type':name.endsWith('.js')?'text/javascript; charset=utf-8':name.endsWith('.css')?'text/css; charset=utf-8':'text/html; charset=utf-8','Cache-Control':'no-store','X-Frame-Options':'DENY','X-Robots-Tag':'noindex, nofollow','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' blob: data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"});
    res.end(req.method==='HEAD'?undefined:b);return true;
  }
  if(u==='/admin/api/session'&&req.method==='GET'){
    json(res,200,{authenticated:!!session(req),configured:ready&&!!auth&&(!gitMode||!!gitStore),setup:!gitMode&&ready&&!auth&&setupToken.length>=24,storage:ready,mode:gitMode?'github':'volume',tokenLogin:gitMode&&ready&&!gitToken&&!configuredPassword});return true;
  }
  if(!u.startsWith('/admin/api/')){json(res,404,{error:'Not found.'});return true}
  if(!ready){json(res,503,{error:gitMode?'GitHub connection is not configured.':'Permanent storage is not configured.'});return true}
  if(req.method!=='GET'&&!csrf(req)){json(res,403,{error:'Invalid request origin.'});return true}
  try{
    if(u==='/admin/api/setup'&&req.method==='POST'){
      if(gitMode||auth||setupToken.length<24){json(res,403,{error:'Setup is unavailable.'});return true}
      if(!mayAttempt()){json(res,429,{error:'Too many attempts. Try again later.'});return true}
      const {token,password}=JSON.parse((await body(req,4096)).toString());
      if(auth){json(res,403,{error:'Setup is unavailable.'});return true}
      if(typeof token!=='string'||!checkSecret(token,setupToken)){failures.push(Date.now());json(res,401,{error:'Incorrect setup code.'});return true}
      if(typeof password!=='string'||password.length<12||password.length>128){json(res,400,{error:'Choose a password with 12–128 characters.'});return true}
      const salt=crypto.randomBytes(16).toString('hex');
      const newAuth={salt,hash:hashPassword(password,salt)};atomic(credentials,newAuth);auth=newAuth;failures=[];
      const id=crypto.randomBytes(32).toString('hex');sessions.set(id,{expires:Date.now()+43200000,store:null});
      json(res,200,{ok:true},{'Set-Cookie':cookie(id,43200)});return true;
    }
    if(u==='/admin/api/login'&&req.method==='POST'){
      if(!mayAttempt()){json(res,429,{error:'Too many attempts. Try again later.'});return true}
      const {password,token}=JSON.parse((await body(req,4096)).toString());
      let store=null;
      if(gitMode&&!gitToken&&!configuredPassword){
        try{store=makeStore(token);await store.verifyOwner()}
        catch(e){failures.push(Date.now());json(res,401,{error:'Sign in with a valid fine-grained GitHub access token for the portfolio owner.'});return true}
      }else{
        if(!auth||gitMode&&!gitStore){json(res,403,{error:'Set up the administrator account first.'});return true}
        if(typeof password!=='string'||password.length>128||!checkSecret(hashPassword(password,auth.salt),auth.hash)){failures.push(Date.now());json(res,401,{error:'Incorrect password.'});return true}
        store=gitStore;
      }
      failures=[];for(const [id,t] of sessions)if(t.expires<Date.now())sessions.delete(id);
      const id=crypto.randomBytes(32).toString('hex');sessions.set(id,{expires:Date.now()+43200000,store});json(res,200,{ok:true},{'Set-Cookie':cookie(id,43200)});return true;
    }
    const id=session(req);if(!id){json(res,401,{error:'Sign in to continue.'});return true}
    if(u==='/admin/api/logout'&&req.method==='POST'){sessions.delete(id);json(res,200,{ok:true},{'Set-Cookie':cookie('',0)});return true}
    if(u==='/admin/api/analytics'&&req.method==='GET'){json(res,200,analytics.report());return true}
    if(u==='/admin/api/content'&&req.method==='GET'){json(res,200,{...state,projects:state.projects.map(p=>{const b=base.find(x=>x.id===p.id);return b?{...p,originalImage:b.image,originalWidth:b.width,originalHeight:b.height}:p})});return true}
    if(u==='/admin/api/content'&&req.method==='PUT'){
      if(publishing){json(res,409,{error:'A portfolio update is already publishing. Please wait.'});return true}
      publishing=true;
      try{
        const input=JSON.parse((await body(req,300000)).toString());const next=clean(input);
        let commit=null;
        if(gitMode){
          const media=[];
          const names=new Set([next.profile.portrait,next.profile.avatar,...next.projects.map(p=>p.image)].map(v=>v.match(uploadPattern)?.[1]).filter(Boolean));
          let size=0;
          for(const name of names){
            const file=mediaPath(name);if(!file)throw Error('An uploaded image is no longer available. Upload it again.');
            size+=fs.statSync(file).size;
            if(size>MAX_MEDIA_BYTES)throw Error('Published media exceeds the 150 MB limit.');
            if(!fs.existsSync(path.join(publishedMediaDir,name)))media.push({name,bytes:fs.readFileSync(file)});
          }
          const store=sessions.get(id)?.store;if(!store)throw Error('Sign in again before publishing.');
          commit=await store.publish({next,expectedVersion:state.version,media});
        }else{if(fs.existsSync(db))atomic(db+'.previous',state);atomic(db,next)}
        state=next;
        json(res,200,{ok:true,version:state.version,commit,storage:gitMode?'github':'volume'});return true;
      }finally{publishing=false}
    }
    if(u==='/admin/api/upload'&&req.method==='POST'){
      const bytes=await body(req,6*1024*1024);const mime=mimeOf(bytes);
      if(!mime||bytes.length<24)throw Error('Upload a JPEG, PNG or WebP under 6 MB.');
      const total=fs.readdirSync(uploadDir).reduce((sum,n)=>sum+fs.statSync(path.join(uploadDir,n)).size,0);
      if(total+bytes.length>150*1024*1024)throw Error('Media storage limit reached.');
      const name=crypto.createHash('sha256').update(bytes).digest('hex').slice(0,32)+'.'+mime[0];if(!mediaPath(name))fs.writeFileSync(path.join(uploadDir,name),bytes,{flag:'wx',mode:0o600});json(res,200,{url:'/media/'+name});return true;
    }
    json(res,404,{error:'Not found.'});return true;
  }catch(e){json(res,400,{error:e instanceof SyntaxError?'Invalid JSON.':e.message});return true}
}
// GitHub is the durable source. This recovery also works if a Railway webhook is
// delayed or a previously built container is restarted before the newest deployment.
let syncing=false;
async function syncPublic(){
  if(!gitMode||!ready||!uploadDir||publishing||syncing)return;
  // Tests can point to an isolated local fixture, and never query production content.
  if(process.env.NODE_ENV==='test'&&!process.env.PORTFOLIO_TEST_PUBLIC_RAW)return;
  syncing=true;
  const opts=process.env.NODE_ENV==='test'?{base:process.env.PORTFOLIO_TEST_PUBLIC_RAW}:{};
  try{
    const bytes=await readPublicFile(CONTENT_FILE,{...opts,max:300000,missingOk:true});
    if(!bytes)return;
    const remote=withNewBaseProjects(JSON.parse(bytes.toString('utf8')));
    if(!Number.isSafeInteger(remote.version)||remote.version<=state.version||!Array.isArray(remote.projects)||remote.projects.length>60||!remote.profile)return;
    const names=new Set([remote.profile.portrait,remote.profile.avatar,...remote.projects.map(p=>p.image)].filter(v=>typeof v==='string').map(v=>v.match(uploadPattern)?.[1]).filter(Boolean));
    let total=0;
    for(const name of names){
      let file=mediaPath(name);
      if(!file){
        const b=await readPublicFile(MEDIA_DIR+'/'+name,{...opts});
        if(!mimeOf(b)||crypto.createHash('sha256').update(b).digest('hex').slice(0,32)!==name.split('.')[0])throw Error('Media integrity check failed.');
        total+=b.length;if(total>MAX_MEDIA_BYTES)throw Error('Remote media too large.');
        file=path.join(uploadDir,name);try{fs.writeFileSync(file,b,{flag:'wx',mode:0o600})}catch(e){if(e.code!=='EEXIST')throw e}
      }else total+=fs.statSync(file).size;
      if(total>MAX_MEDIA_BYTES)throw Error('Remote media too large.');
    }
    if(!publishing&&remote.version>state.version){
      const validated=clean({...remote,version:state.version});
      state={...validated,version:remote.version};
    }
  }catch{console.warn('Stored portfolio recovery deferred; serving the last verified version.')}
  finally{syncing=false}
}
function startSync(){
  if(!gitMode||!ready||process.env.NODE_ENV==='test'&&!process.env.PORTFOLIO_TEST_PUBLIC_RAW)return;
  void syncPublic();
  const timer=setInterval(()=>void syncPublic(),180000);timer.unref();
}
module.exports={handle,liveProjects,renderHTML,startSync,isAuthenticated:req=>!!session(req)};
