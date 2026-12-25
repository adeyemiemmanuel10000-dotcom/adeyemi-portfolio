'use strict';
const $=id=>document.getElementById(id);
let data,tab='overview',editing=null,dirty=false,setup=false,tokenLogin=false,busy=false;
let projectFilter='All projects',projectQuery='';
const categories=['UI/UX Design','Development','Graphic Design'];
function node(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function add(parent,...children){parent.append(...children);return parent}
function button(text,action,cls='secondary'){const b=node('button',text,cls);b.type='button';b.addEventListener('click',action);return b}
function mark(){dirty=true;$('save-status').textContent='Unpublished changes';$('save-status').classList.add('dirty');$('publish').disabled=busy}
function status(text){$('save-status').textContent=text;$('save-status').classList.toggle('dirty',dirty)}
function error(e){status(e.message||'Something went wrong.');$('save-status').classList.add('dirty')}
async function api(url,method='GET',data){
  const options={method,credentials:'same-origin',headers:{'X-Portfolio-Admin':'1'}};
  if(data!==undefined){options.headers['Content-Type']=data instanceof Blob?'application/octet-stream':'application/json';options.body=data instanceof Blob?data:JSON.stringify(data)}
  const r=await fetch('/admin/api/'+url,options);const b=await r.json();if(!r.ok)throw Error(b.error||'Request failed.');return b;
}
async function initialize(){
  try{
    const info=await api('session');setup=info.setup;tokenLogin=info.tokenLogin;
    if(info.authenticated){await enter();return}
    $('auth').hidden=false;$('dashboard').hidden=true;
    $('auth-form').hidden=!info.storage||!info.configured&&!setup&&!tokenLogin;
    $('token-guide').hidden=!tokenLogin;
    if(!info.storage){$('auth-title').textContent=info.mode==='github'?'GitHub not connected':'Storage not connected';$('auth-description').textContent='Your portfolio is unaffected. Complete the private dashboard configuration before publishing edits.';return}
    if(!info.configured&&!setup&&!tokenLogin){$('auth-title').textContent='Setup required';$('auth-description').textContent=info.mode==='github'?'Set your private admin password in Railway service variables to activate this dashboard.':'The owner needs a secure one-time setup code before this dashboard can be activated.';return}
    $('auth-title').textContent=setup?'Create your password.':tokenLogin?'Connect your GitHub.':'Welcome back.';
    $('auth-description').textContent=setup?'Enter your one-time setup code and choose a strong private password.':tokenLogin?'Sign in using a fine-grained access token restricted to your adeyemi-portfolio repository, with Contents read/write permission. Your access token is kept in your private session only.':'Sign in to manage your portfolio.';
    $('password-label').textContent=tokenLogin?'GitHub access token':'Password';$('password').maxLength=tokenLogin?255:128;
    $('setup-field').hidden=!setup;$('setup-code').required=setup;$('password').autocomplete=tokenLogin?'off':setup?'new-password':'current-password';$('password').minLength=setup?12:1;$('auth-submit').textContent=setup?'Activate dashboard ↗':'Sign in ↗';
  }catch(e){$('auth-error').textContent=e.message}
}
$('auth-form').addEventListener('submit',async e=>{
  e.preventDefault();$('auth-submit').disabled=true;$('auth-error').textContent='';
  try{await api(setup?'setup':'login','POST',tokenLogin?{token:$('password').value}:{password:$('password').value,token:$('setup-code').value});$('password').value='';$('setup-code').value='';await enter()}
  catch(e){$('auth-error').textContent=e.message}finally{$('auth-submit').disabled=false}
});
async function enter(){data=await api('content');dirty=false;tab='overview';editing=null;projectFilter='All projects';projectQuery='';$('auth').hidden=true;$('dashboard').hidden=false;$('publish').disabled=true;status('All changes saved');render()}
function go(next){if(busy)return;tab=next;editing=null;render();window.scrollTo(0,0);$('view').focus({preventScroll:true})}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>go(b.dataset.tab));
$('logout').onclick=async()=>{if(busy)return;if(dirty&&!confirm('Discard unpublished changes and sign out?'))return;try{await api('logout','POST');dirty=false;data=null;await initialize()}catch(e){error(e)}};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
$('publish').onclick=async()=>{
  if(!dirty||busy)return;
  if(data.projects.some(p=>!p.name.trim()||!p.description.trim()||!p.type.trim()||!p.image)){error(Error('Complete all required project fields and upload a cover before publishing.'));return}
  busy=true;$('publish').disabled=true;status('Publishing changes…');
  try{const r=await api('content','PUT',data);data.version=r.version;dirty=false;status(r.storage==='github'?'Saved to GitHub · website updating':'Published just now');render()}
  catch(e){error(e)}finally{busy=false;$('publish').disabled=!dirty}
};
function page(title,desc,action){const h=node('div',undefined,'page-head'),copy=node('div');add(copy,node('h1',title),node('p',desc));add(h,copy);if(action)h.append(action);return h}
function field(title,value,change,{area=false,max=300,type='text',full=false,placeholder=''}={}){
  const label=node('label',undefined,full?'full':'');label.append(node('span',title));const input=node(area?'textarea':'input');if(!area)input.type=type;else input.rows=4;
  input.value=value??'';input.maxLength=max;input.placeholder=placeholder;input.addEventListener('input',()=>{change(input.value);mark()});return add(label,input)
}
function select(title,value,options,change){
  const label=node('label');label.append(node('span',title));const el=node('select');
  for(const name of options){const op=node('option',name);op.value=name;el.append(op)}el.value=value;el.onchange=()=>{change(el.value);mark()};return add(label,el)
}
function checkbox(title,value,change){const l=node('label',undefined,'check'),el=node('input');el.type='checkbox';el.checked=value;el.onchange=()=>{change(el.checked);mark()};return add(l,el,node('span',title))}
function artworkSrc(value){return value?'/'+value.replace(/^\//,''):''}
function coverIcon(){const icon=node('span','+', 'upload-plus');icon.setAttribute('aria-hidden','true');return icon}
function media(title,value,change,dimensions,original,{canvas=false}={}){
  const wrap=node('div',undefined,canvas?'cover-editor':'media-area');
  const img=node('img');img.alt=title;img.hidden=!value;if(value)img.src=artworkSrc(value);
  const input=node('input');input.type='file';input.accept='image/png,image/jpeg,image/webp';input.className='file-input';input.setAttribute('aria-label','Upload '+title.toLowerCase());
  const drop=node('label',undefined,canvas?'cover-drop':'small-drop');
  const empty=node('div',undefined,'upload-empty');empty.append(coverIcon(),node('strong',value?'Replace image':'Upload an image'),node('span','Drag & drop or browse files'),node('small','JPG, PNG, WEBP · max 6 MB'));
  if(canvas&&value)empty.hidden=true;
  const hover=node('span','Replace image ↗','replace-overlay');hover.hidden=!value||!canvas;
  drop.append(input,img,empty,hover);wrap.append(drop);
  const info=node('div',undefined,'media-info');
  const state=node('div',undefined,'media-state');state.append(node('strong',title),node('small',value?'Current image':'No image selected'));info.append(state);
  const controls=node('div',undefined,'media-buttons');
  controls.append(button(value?'Replace':'Browse files',()=>input.click(),'secondary'));
  if(original&&value!==original)controls.append(button('Restore original',()=>{if(busy)return;change(original);mark();render()},'secondary'));
  info.append(controls);wrap.append(info);
  async function upload(f){
    if(!f||busy)return;
    if(f.size>6*1024*1024){error(Error('Maximum image size is 6 MB.'));return}
    if(f.type&&!['image/png','image/jpeg','image/webp'].includes(f.type)){error(Error('Choose a JPG, PNG or WebP image.'));return}
    const objectUrl=URL.createObjectURL(f);const probe=new Image();probe.src=objectUrl;$('publish').disabled=true;busy=true;status('Uploading image…');drop.classList.add('uploading');
    try{await probe.decode();if(probe.naturalWidth<16||probe.naturalHeight<16||probe.naturalWidth>12000||probe.naturalHeight>12000)throw Error('Choose an image between 16 and 12,000 pixels.');
      const result=await api('upload','POST',f);change(result.url);if(dimensions)dimensions(probe.naturalWidth,probe.naturalHeight);mark();render()
    }catch(e){error(e)}finally{busy=false;$('publish').disabled=!dirty;URL.revokeObjectURL(objectUrl);input.value='';drop.classList.remove('uploading')}
  }
  input.addEventListener('change',()=>upload(input.files[0]));
  for(const name of ['dragenter','dragover'])drop.addEventListener(name,e=>{e.preventDefault();if(!busy)drop.classList.add('dragover')});
  drop.addEventListener('dragleave',e=>{if(!drop.contains(e.relatedTarget))drop.classList.remove('dragover')});
  drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('dragover');upload(e.dataTransfer?.files?.[0])});
  return wrap
}
function panel(title,content){const box=node('section',undefined,'panel');return add(box,node('h2',title),content)}
let analyticsRange=7,analyticsRequest=0;
function overview(root){
  const request=++analyticsRequest;
  const controls=node('div',undefined,'analytics-controls');
  const range=node('select');range.setAttribute('aria-label','Traffic date range');
  for(const days of [7,30,90]){const opt=node('option','Last '+days+' days');opt.value=days;range.append(opt)}
  range.value=analyticsRange;range.onchange=()=>{analyticsRange=Number(range.value);render()};
  const refresh=button('↻ Refresh',()=>render(),'secondary');
  controls.append(range,refresh);root.append(page('Visitor analytics','See how people discover and engage with your portfolio.',controls));
  const content=node('div',undefined,'analytics-content');content.append(node('p','Loading live traffic…','analytics-loading'));root.append(content);
  api('analytics').then(report=>{
    if(tab!=='overview'||request!==analyticsRequest||!content.isConnected)return;
    const collectionDate=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Lagos',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(report.startedAt));
    const days=report.days.slice(-analyticsRange).filter(d=>d.date>=collectionDate),sum=key=>days.reduce((a,d)=>a+d[key],0);
    const combine=key=>{const out={};for(const day of days)for(const [k,v] of Object.entries(day[key]))out[k]=(out[k]||0)+v;return out};
    const views=sum('pageViews'),visits=sum('entrances'),clicks=Object.values(combine('actions')).reduce((a,v)=>a+v,0);
    const last=days.at(-1),fmt=n=>Number(n).toLocaleString('en-US');
    content.replaceChildren();const strip=node('div',undefined,'analytics-strip');
    const signal=node('span','COLLECTING TRAFFIC','traffic-signal');signal.prepend(node('i'));
    strip.append(signal,node('span','Tracking since '+new Date(report.startedAt).toLocaleDateString('en-GB',{timeZone:'Africa/Lagos',day:'numeric',month:'short',year:'numeric'})+' · WAT'));
    const csv=button('Export CSV ↓',()=>{
      const keys=['date','pageViews','entrances',...Object.keys(last.pages),...Object.keys(last.sources),...Object.keys(last.devices),...Object.keys(last.actions)];
      const rows=days.map(d=>[d.date,d.pageViews,d.entrances,...Object.values(d.pages),...Object.values(d.sources),...Object.values(d.devices),...Object.values(d.actions)].join(','));
      const href=URL.createObjectURL(new Blob([keys.join(',')+'\n'+rows.join('\n')],{type:'text/csv;charset=utf-8'}));const a=node('a');a.href=href;a.download='portfolio-analytics-'+last.date+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(href),3000)
    },'secondary');strip.append(csv);content.append(strip);
    const cards=node('div',undefined,'analytics-metrics');
    for(const [label,n,caption,glyph] of [['Visits',visits,'Estimated site entrances','↗'],['Page views',views,'Total pages viewed','▤'],['Views today',last.pageViews,'Since midnight WAT','◷'],['Interactions',clicks,'Project and contact clicks','✦']]){
      const metric=node('article',undefined,'metric analytics-metric'),top=node('div',undefined,'analytics-metric-top');top.append(node('span',label),node('span',glyph,'analytics-icon'));
      metric.append(top,node('strong',fmt(n)),node('p',caption));cards.append(metric)
    }content.append(cards);
    const graph=node('section',undefined,'panel analytics-chart');
    const heading=node('div',undefined,'analytics-chart-heading');
    const left=node('div');left.append(node('h2','Traffic over time'),node('p','Page views by day · '+(days.length<analyticsRange?'since tracking began':'last '+analyticsRange+' days')));
    const key=node('span','Page views','chart-key');key.prepend(node('i'));heading.append(left,key);graph.append(heading);
    const chart=document.createElementNS('http://www.w3.org/2000/svg','svg');
    chart.setAttribute('viewBox','0 0 760 220');chart.setAttribute('role','img');chart.setAttribute('aria-label','Daily page views: '+days.map(d=>d.date+' '+d.pageViews).join(', '));chart.classList.add('traffic-chart');
    const svg=(tag,attrs,text)=>{const a=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))a.setAttribute(k,v);if(text!==undefined)a.textContent=text;chart.append(a);return a};
    const max=Math.max(4,...days.map(d=>d.pageViews)),grid=Math.ceil(max/4),scale=grid*4;
    for(let i=0;i<5;i++){const y=180-i*40;svg('line',{x1:38,x2:748,y1:y,y2:y,class:'chart-grid'});svg('text',{x:30,y:y+4,'text-anchor':'end',class:'chart-label'},fmt(i*grid))}
    const step=708/days.length,w=Math.min(46,Math.max(3,step*.62));
    days.forEach((d,i)=>{const x=40+i*step+(step-w)/2,h=d.pageViews/scale*160;const bar=svg('rect',{x,y:180-h,width:w,height:h||1,rx:Math.min(4,w/3),class:d.pageViews?'chart-bar':'chart-zero'});const tip=document.createElementNS('http://www.w3.org/2000/svg','title');tip.textContent=d.date+': '+d.pageViews+' views';bar.append(tip);
      if(i===0||i===days.length-1||i%Math.ceil(days.length/6)===0)svg('text',{x:x+w/2,y:203,'text-anchor':'middle',class:'chart-label'},d.date.slice(5).replace('-','/'))
    });graph.append(chart);if(!views)graph.append(node('p','No recorded page views in this period yet. Real visits will appear here as they happen.','analytics-empty'));content.append(graph);
    function list(title,sub,values){
      const section=node('section',undefined,'panel analytics-breakdown');section.append(node('h2',title),node('p',sub,'breakdown-note'));
      const entries=Object.entries(values).sort((a,b)=>b[1]-a[1]);const total=entries.reduce((a,x)=>a+x[1],0);
      for(const [label,value] of entries){const row=node('div',undefined,'analytics-row'),meta=node('div',undefined,'analytics-row-meta');meta.append(node('span',label),node('strong',fmt(value)));
        const bar=node('progress');bar.max=total||1;bar.value=value;bar.setAttribute('aria-label',label+' '+value+' of '+total);row.append(meta,bar);section.append(row)
      }return section
    }
    const breakdowns=node('div',undefined,'analytics-breakdowns');
    breakdowns.append(list('Popular pages','Page views by section',combine('pages')),list('Traffic sources','Where visits started',combine('sources')),list('Devices','Page views by device type',combine('devices')),list('Engagement','Clicks, not confirmed enquiries or bookings',combine('actions')));content.append(breakdowns);
    content.append(node('p','Privacy-friendly: no visitor names, cookies, IP addresses or individual visitor profiles are stored. Visits are estimated from entry page views, not unique people. This free local history is limited to 90 days and may reset on a new Railway deployment or container replacement; export CSV to keep a copy. Historical visits before tracking began are unavailable.','notice analytics-note'));
  }).catch(e=>{if(tab==='overview'&&request===analyticsRequest){content.replaceChildren(node('p','Traffic could not be loaded. '+e.message,'notice'),button('Try again',()=>render(),'secondary'))}});
}
function newProject(){
  if(busy)return;
  const id='new-'+Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>n.toString(16).padStart(2,'0')).join('');
  data.projects.push({id,name:'',description:'',type:'',category:'UI/UX Design',link:'',website:'',image:'',width:1920,height:1440,hidden:false,order:data.projects.length+1});editing=id;tab='projects';projectFilter='All projects';projectQuery='';mark();render();window.scrollTo(0,0)
}
function previewProject(p){
  const shell=$('preview-body');shell.replaceChildren();$('preview-title').textContent=p.name||'Untitled project';
  const heading=node('div',undefined,'preview-heading');heading.append(node('small',p.type||p.category),node('h3',p.name||'Untitled project'),node('p',p.description||'Add a description in Project details.'));
  shell.append(heading);if(p.image){const img=node('img');img.src=artworkSrc(p.image);img.alt=p.name||'Project cover';shell.append(img)}else shell.append(node('div','Upload an image to preview your cover.','empty'));
  shell.append(node('p','Draft cover preview · Existing custom animations are not played here.','preview-note'));
  $('draft-preview').showModal()
}
$('close-preview').onclick=()=>$('draft-preview').close();
$('draft-preview').addEventListener('click',e=>{if(e.target===$('draft-preview'))$('draft-preview').close()});
function closeEditor(){if(busy)return;editing=null;render();window.scrollTo(0,0)}
function projectEditor(p){
  const box=node('section',undefined,'editor-workspace');
  const header=node('div',undefined,'editor-header');
  const crumb=button('← All projects',closeEditor,'text-button');
  const label=node('div',undefined,'editor-head-copy');label.append(node('p','PROJECT EDITOR','eyebrow'),node('h1',p.name||'New project'));
  const actions=node('div',undefined,'editor-head-actions');actions.append(button('Preview draft',()=>previewProject(p),'secondary'),button('Done editing',closeEditor,'primary'));
  header.append(crumb,label,actions);box.append(header);
  const layout=node('div',undefined,'editor-layout');
  const canvas=node('section',undefined,'editor-canvas');
  const canvasTitle=node('div',undefined,'canvas-title');canvasTitle.append(node('span','PROJECT CANVAS','eyebrow'),node('small',p.image?p.width+' × '+p.height+' px':'No cover selected'));
  canvas.append(canvasTitle);
  const cover=media('Project cover',p.image,v=>{p.image=v;if(v===p.originalImage){p.width=p.originalWidth;p.height=p.originalHeight}},(w,h)=>{p.width=w;p.height=h},p.originalImage,{canvas:true});
  canvas.append(cover);
  const liveCopy=node('div',undefined,'canvas-copy'),liveType=node('p',p.type||p.category,'eyebrow'),liveTitle=node('h2',p.name||'Untitled project'),liveDesc=node('p',p.description||'Your project description appears here.');
  liveCopy.append(liveType,liveTitle,liveDesc);canvas.append(liveCopy);
  if(p.id.startsWith('p'))canvas.append(node('p','Original cover artwork retains its custom animation. A replacement becomes a still image.','canvas-note'));
  const inspector=node('aside',undefined,'editor-inspector');
  const section1=node('section',undefined,'inspector-section');
  section1.append(node('div','01 / ADD CONTENT','eyebrow'),node('h2','Your project cover'));
  const uploadAction=button(p.image?'Replace cover image':'Upload cover image',()=>cover.querySelector('input[type=file]').click(),'upload-action');uploadAction.prepend(coverIcon());section1.append(uploadAction,node('p','Use a high-quality image to represent the project.','inspector-hint'));
  const section2=node('section',undefined,'inspector-section');
  section2.append(node('div','02 / PROJECT DETAILS','eyebrow'),node('h2','Tell the story'));
  const grid=node('div',undefined,'inspector-fields');
  for(const [key,title,max,type,placeholder] of [['name','Project title',90,'text','ALIX'],['type','Project type',90,'text','Mobile · Marketplace'],['description','Short description',250,'text','What the project does'],['link','Case study / Behance link',1200,'url','https://www.behance.net/gallery/...'],['website','Live website link (optional)',1200,'url','https://...']]){
    grid.append(field(title,p[key],v=>{p[key]=v;if(key==='name'){liveTitle.textContent=v||'Untitled project';label.querySelector('h1').textContent=v||'New project'}if(key==='type')liveType.textContent=v||p.category;if(key==='description')liveDesc.textContent=v||'Your project description appears here.'},{max,type,placeholder,area:key==='description'}))
  }
  grid.append(select('Category',p.category,categories,v=>{p.category=v;if(!p.type)liveType.textContent=v}));section2.append(grid);
  const section3=node('section',undefined,'inspector-section');
  section3.append(node('div','03 / VISIBILITY','eyebrow'),node('h2','Publishing settings'),checkbox('Hide from public portfolio',p.hidden,v=>p.hidden=v),node('p','Done editing keeps changes in this session. Publish changes saves them to GitHub and updates your portfolio.','inspector-hint'));
  if(p.id.startsWith('new-'))section3.append(button('Remove project',()=>{if(busy)return;if(confirm('Remove this project from your draft?')){data.projects=data.projects.filter(x=>x.id!==p.id);editing=null;mark();render()}},'danger'));
  inspector.append(section1,section2,section3);layout.append(canvas,inspector);box.append(layout);return box
}
function editProject(id){if(busy)return;editing=id;render();window.scrollTo(0,0)}
function projects(root){
  const current=data.projects.find(p=>p.id===editing);if(current){root.append(projectEditor(current));return}
  const head=page('My projects','Curate your portfolio, update artwork and publish new work.',button('+ Create project',newProject,'primary'));
  const sub=node('div',undefined,'project-summary');sub.append(node('span',String(data.projects.filter(p=>!p.hidden).length).padStart(2,'0')+' visible projects','summary-count'),node('span',' · '+data.projects.filter(p=>p.hidden).length+' hidden'));head.firstChild.append(sub);root.append(head);
  const toolbar=node('div',undefined,'gallery-toolbar');
  const chips=node('div',undefined,'gallery-filters');chips.setAttribute('aria-label','Filter projects');
  for(const name of ['All projects',...categories,'Hidden']){const chip=button(name,()=>{projectFilter=name;render()},'filter-chip');chip.classList.toggle('active',projectFilter===name);chip.setAttribute('aria-pressed',String(projectFilter===name));chips.append(chip)}
  const search=node('input');search.type='search';search.placeholder='Search projects';search.setAttribute('aria-label','Search projects');search.value=projectQuery;search.className='gallery-search';toolbar.append(chips,search);root.append(toolbar);
  const grid=node('div',undefined,'project-grid');root.append(grid);
  function paint(){
    grid.replaceChildren();
    const filtered=data.projects.map((p,i)=>({p,i})).filter(({p})=>(projectFilter==='All projects'||(projectFilter==='Hidden'?p.hidden:p.category===projectFilter))&&[p.name,p.description,p.type].join(' ').toLowerCase().includes(projectQuery.toLowerCase()));
    if(!filtered.length){grid.append(node('div','No matching projects. Try another filter.','empty'));return}
    for(const {p,i} of filtered){
      const card=node('article',undefined,'project-card');
      const cover=button('',()=>editProject(p.id),'project-cover');cover.setAttribute('aria-label','Edit '+(p.name||'untitled project'));
      if(p.image){const img=node('img');img.src=artworkSrc(p.image);img.alt=p.name||'Project cover';img.loading='lazy';cover.append(img)}else{cover.append(coverIcon(),node('strong','Add cover image'))}
      const badge=node('span',p.hidden?'Hidden':'Visible',p.hidden?'visibility-badge off':'visibility-badge');cover.append(badge);
      const meta=node('div',undefined,'project-meta');meta.append(node('p',String(i+1).padStart(2,'0')+' / '+p.category,'eyebrow'),node('h3',p.name||'Untitled project'),node('p',p.type||'New project','project-type'));
      const tools=node('div',undefined,'card-actions');
      const reorder=node('div',undefined,'reorder');
      const up=button('↑',()=>move(i,-1),'icon-btn');up.disabled=i===0;up.setAttribute('aria-label','Move '+(p.name||'project')+' up');
      const down=button('↓',()=>move(i,1),'icon-btn');down.disabled=i===data.projects.length-1;down.setAttribute('aria-label','Move '+(p.name||'project')+' down');
      reorder.append(up,down);
      tools.append(reorder,button(p.hidden?'Show':'Hide',()=>{if(busy)return;p.hidden=!p.hidden;mark();render()},'text-button'),button('Edit ↗',()=>editProject(p.id),'secondary'));
      card.append(cover,meta,tools);grid.append(card)
    }
  }
  search.addEventListener('input',()=>{projectQuery=search.value;paint()});paint();
}
function move(i,dir){if(busy)return;const j=i+dir;if(j<0||j>=data.projects.length)return;[data.projects[i],data.projects[j]]=[data.projects[j],data.projects[i]];mark();render()}
function profile(root){
  root.append(page('Profile','Keep your introduction, experience and portrait consistent across pages.'));
  const p=data.profile,box=node('div',undefined,'form-grid');
  for(const [key,title] of [['lead','Role / headline'],['leadTail','Headline continuation'],['intro1','Introduction paragraph 1'],['intro2','Introduction paragraph 2'],['bio','Shared green-section biography']])box.append(field(title,p[key],v=>p[key]=v,{area:key.startsWith('intro')||key==='bio',full:key.startsWith('intro')||key==='bio',max:700}));
  box.append(checkbox('Available for work',p.available,v=>p.available=v));root.append(panel('About me',box));
  const stats=node('div',undefined,'form-grid');
  for(const [k,t] of [['years','Years of experience'],['projects','Portfolio projects'],['industries','Industries explored'],['products','Featured digital products']])stats.append(field(t,p[k],v=>p[k]=v,{max:12}));root.append(panel('Experience statistics',stats));
  const pictures=node('div');pictures.append(media('Profile portrait',p.portrait,v=>p.portrait=v,null,'assets/portrait.webp'),media('Animated avatar image',p.avatar,v=>p.avatar=v,null,'assets/avatar-motion/avatar-character.webp'));root.append(panel('Profile images',pictures))
}
function pricing(root){
  root.append(page('Pricing','Update the three existing packages without changing your layout or enquiry links.'));
  data.pricing.forEach((p,i)=>{
    const grid=node('div',undefined,'form-grid');
    for(const [k,t,max] of [['name','Package name',90],['rate','Price / quote',60],['description','Description',300],['timeline','Delivery timeline',120]])grid.append(field(t,p[k],v=>p[k]=v,{max,area:k==='description',full:k==='description'}));
    root.append(panel('Package '+(i+1),grid))
  })
}
function testimonials(root){
  root.append(page('Testimonials','Only publish feedback you have permission to share.',button('+ Add testimonial',()=>{data.testimonials.push({name:'',role:'',quote:''});mark();render()},'primary')));
  if(!data.testimonials.length){root.append(node('div','No testimonials yet. Add genuine client feedback when you have it.','empty'));return}
  data.testimonials.forEach((t,i)=>{
    const grid=node('div',undefined,'form-grid');grid.append(field('Client name',t.name,v=>t.name=v,{max:90}),field('Role / company (optional)',t.role,v=>t.role=v,{max:120}),field('Testimonial',t.quote,v=>t.quote=v,{area:true,max:3000,full:true}));
    const actions=node('div',undefined,'testimonial-actions');const up=button('↑ Move up',()=>{if(busy||i===0)return;[data.testimonials[i-1],data.testimonials[i]]=[data.testimonials[i],data.testimonials[i-1]];mark();render()});up.disabled=i===0;const down=button('↓ Move down',()=>{if(busy||i===data.testimonials.length-1)return;[data.testimonials[i+1],data.testimonials[i]]=[data.testimonials[i],data.testimonials[i+1]];mark();render()});down.disabled=i===data.testimonials.length-1;actions.append(up,down,button('Remove testimonial',()=>{if(busy)return;data.testimonials.splice(i,1);mark();render()},'danger'));grid.append(actions);root.append(panel(t.name||'Testimonial '+(i+1),grid))
  })
}
function render(){
  const root=$('view');root.replaceChildren();root.classList.toggle('editing-project',tab==='projects'&&!!editing);$('breadcrumb').textContent=tab==='projects'&&editing?'Projects / Editor':tab[0].toUpperCase()+tab.slice(1);document.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('selected',b.dataset.tab===tab);b.setAttribute('aria-current',b.dataset.tab===tab?'page':'false')});
  ({overview,projects,profile,pricing,testimonials})[tab](root);
}
initialize();
