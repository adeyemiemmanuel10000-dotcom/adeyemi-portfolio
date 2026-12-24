'use strict';
const $=id=>document.getElementById(id);
let data,tab='overview',editing=null,dirty=false,setup=false,tokenLogin=false,busy=false;
const categories=['UI/UX Design','Development','Graphic Design'];
function node(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function add(parent,...children){parent.append(...children);return parent}
function button(text,action,cls='secondary'){const b=node('button',text,cls);b.type='button';b.addEventListener('click',action);return b}
function mark(){dirty=true;$('save-status').textContent='Unpublished changes';$('save-status').classList.add('dirty');$('publish').disabled=false}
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
async function enter(){data=await api('content');dirty=false;tab='overview';editing=null;$('auth').hidden=true;$('dashboard').hidden=false;$('publish').disabled=true;status('All changes saved');render()}
function go(next){tab=next;editing=null;render();$('view').focus()}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>go(b.dataset.tab));
$('logout').onclick=async()=>{if(dirty&&!confirm('Discard unpublished changes and sign out?'))return;try{await api('logout','POST');dirty=false;data=null;await initialize()}catch(e){error(e)}};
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
function media(title,value,change,dimensions,original){
  const wrap=node('div',undefined,'media-area'),img=node('img');img.alt=title;img.src=value?'/'+value.replace(/^\//,''):'/favicon.svg';wrap.append(img);
  const label=node('label',title),input=node('input');input.type='file';input.accept='image/png,image/jpeg,image/webp';label.append(input,node('span','JPEG, PNG or WebP · up to 6 MB'));wrap.append(label);
  if(original&&value!==original)wrap.append(button('Restore original',()=>{change(original);mark();render()}));
  input.onchange=async()=>{
    const f=input.files[0];if(!f)return;if(f.size>6*1024*1024){error(Error('Maximum image size is 6 MB.'));return}
    const objectUrl=URL.createObjectURL(f);const probe=new Image();probe.src=objectUrl;$('publish').disabled=true;busy=true;status('Uploading image…');
    try{await probe.decode();if(probe.naturalWidth<16||probe.naturalHeight<16||probe.naturalWidth>12000||probe.naturalHeight>12000)throw Error('Choose an image between 16 and 12,000 pixels.');
      const result=await api('upload','POST',f);change(result.url);if(dimensions)dimensions(probe.naturalWidth,probe.naturalHeight);img.src=result.url;mark();render()}
    catch(e){error(e)}finally{busy=false;$('publish').disabled=!dirty;URL.revokeObjectURL(objectUrl);input.value=''}
  };
  return wrap
}
function panel(title,content){const box=node('section',undefined,'panel');return add(box,node('h2',title),content)}
function overview(root){
  root.append(page('Good to see you, Emmanuel.','Manage your live portfolio from a single workspace.'));
  const welcome=node('section',undefined,'welcome');const link=node('a','Open live portfolio ↗');link.href='/';link.target='_blank';link.rel='noopener';
  add(welcome,node('p','YOUR CREATIVE SPACE','eyebrow'),node('h2','Your work. Your control.'),node('p','Edit projects, keep your story up to date and publish changes whenever you’re ready.'),link);root.append(welcome);
  const cards=node('div',undefined,'metrics');
  const metrics=[['Live projects',data.projects.filter(p=>!p.hidden).length,'Visible work'],['Hidden projects',data.projects.filter(p=>p.hidden).length,'Unpublished work'],['Testimonials',data.testimonials.length,'Client feedback']];
  for(const [label,count,copy] of metrics)add(cards,add(node('div',undefined,'metric'),node('small',label),node('strong',String(count).padStart(2,'0')),node('p',copy)));root.append(cards);
  const quick=node('div',undefined,'quick');
  for(const [id,title,copy] of [['projects','Manage projects ↗','Add covers, links and reorder your work.'],['profile','Edit profile ↗','Update your bio, avatar and experience.'],['pricing','Edit pricing ↗','Change package details and quotes.'],['testimonials','Client feedback ↗','Publish genuine client testimonials.']]){
    const b=button(title,()=>go(id));b.append(node('small',copy));quick.append(b)
  }root.append(quick);
  root.append(node('p','Changes stay in this editor until you press Publish changes. GitHub saves your updates and Railway refreshes your live website. Only upload images and content you intend to make public.','notice'));
}
function newProject(){
  const id='new-'+Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>n.toString(16).padStart(2,'0')).join('');
  data.projects.push({id,name:'',description:'',type:'',category:'UI/UX Design',link:'',website:'',image:'',width:1920,height:1440,hidden:false,order:data.projects.length+1});editing=id;mark();render()
}
function projectEditor(p){
  const box=node('section',undefined,'editor');box.append(node('h2',p.name||'New project'));
  box.append(media('Project cover',p.image,v=>{p.image=v;if(v===p.originalImage){p.width=p.originalWidth;p.height=p.originalHeight}},(w,h)=>{p.width=w;p.height=h},p.originalImage));
  if(p.id.startsWith('p'))box.append(node('p','The original cover keeps its custom animations. Uploading a replacement uses a clean, still cover.','notice'));
  const grid=node('div',undefined,'form-grid');
  for(const [key,title,max,type,placeholder] of [['name','Project title',90,'text','ALIX'],['type','Project type',90,'text','Mobile · Marketplace'],['description','Short description',250,'text','What the project does'],['link','Case study / Behance link',1200,'url','https://www.behance.net/gallery/...'],['website','Live website link (optional)',1200,'url','https://...']]){
    grid.append(field(title,p[key],v=>p[key]=v,{max,type,placeholder,full:key==='description'}))
  }grid.append(select('Category',p.category,categories,v=>p.category=v));box.append(grid,checkbox('Hide from public portfolio',p.hidden,v=>p.hidden=v));
  const controls=node('div',undefined,'editor-actions');
  controls.append(button('Done editing',()=>{editing=null;render()},'primary'));
  if(p.id.startsWith('new-'))controls.append(button('Remove project',()=>{if(confirm('Remove this project from your draft?')){data.projects=data.projects.filter(x=>x.id!==p.id);editing=null;mark();render()}},'danger'));
  box.append(controls);return box
}
function projects(root){
  root.append(page('Projects','Add projects, edit descriptions, reorder and manage visibility.',button('+ Add project',newProject,'primary')));
  const current=data.projects.find(p=>p.id===editing);if(current)root.append(projectEditor(current));
  const list=node('div',undefined,'project-list');
  data.projects.forEach((p,i)=>{
    const row=node('article',undefined,'project-row'),img=node('img');img.src=p.image?'/'+p.image.replace(/^\//,''):'/favicon.svg';img.alt=p.name||'Project cover';row.append(img);
    const copy=node('div');add(copy,node('h3',p.name||'Untitled project'),node('p',p.category+' · '+(p.type||'New project')),node('span',p.hidden?'Hidden':'Visible',p.hidden?'tag off':'tag'));row.append(copy);
    const tools=node('div',undefined,'tools');
    const up=button('↑',()=>move(i,-1),'icon-btn');up.disabled=i===0;up.setAttribute('aria-label','Move '+(p.name||'project')+' up');
    const down=button('↓',()=>move(i,1),'icon-btn');down.disabled=i===data.projects.length-1;down.setAttribute('aria-label','Move '+(p.name||'project')+' down');
    add(tools,up,down,button(p.hidden?'Show':'Hide',()=>{p.hidden=!p.hidden;mark();render()}),button('Edit',()=>{editing=p.id;render();document.querySelector('.editor').scrollIntoView({block:'start'})}));
    add(row,tools);list.append(row)
  });root.append(list)
}
function move(i,dir){const j=i+dir;if(j<0||j>=data.projects.length)return;[data.projects[i],data.projects[j]]=[data.projects[j],data.projects[i]];mark();render()}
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
    grid.append(button('Remove testimonial',()=>{data.testimonials.splice(i,1);mark();render()},'danger'));root.append(panel('Testimonial '+(i+1),grid))
  })
}
function render(){
  const root=$('view');root.replaceChildren();$('breadcrumb').textContent=tab[0].toUpperCase()+tab.slice(1);document.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('selected',b.dataset.tab===tab);b.setAttribute('aria-current',b.dataset.tab===tab?'page':'false')});
  ({overview,projects,profile,pricing,testimonials})[tab](root);
}
initialize();
