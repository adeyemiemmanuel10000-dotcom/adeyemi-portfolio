const projects = [
  {name:'Woojer', description:'E-commerce website redesign', type:'Web · E-commerce', link:'255052859/Woojer-Ecomerce-Website-Redesign', width:1920, height:1440, matte:'linear-gradient(to bottom,#010101 57.83%,#f5f5f5 79.2%)', image:'assets/woojer-poster.webp', parts:[], woojer:true},
  {name:'HarvestIQ', displayOrder:3, description:'AI-powered mobile app for farmers', type:'Mobile · AgriTech', link:'252132657/Harvest-IQ-Mobile-App-AI-powered-agritech-platform', width:1920, height:1440, matte:'#AEF1D0', image:'assets/harvest-poster.webp', parts:[], harvest:true},
  {name:'ALIX', displayOrder:2, website:'https://alix.com.ng/', description:'Service booking and verification platform', type:'Mobile · Marketplace', link:'251908617/Service-Booking-Platform-%28Alix%29', width:1920, height:1440, matte:'#F5F5F5', image:'assets/alix-v3-poster.webp', parts:[], alix:true},
  {name:'Microtube', description:'Watch, share and connect', type:'Mobile · Entertainment', link:'249938885/Microtube-Mobile-App', width:1920, height:1440, matte:'linear-gradient(180deg,#3e68c7,#344572)', image:'assets/micro-frame-one.webp', parts:[], micro:true},
  {name:'PurplePay', description:'Escrow and transaction dashboard', type:'Dashboard · Fintech', link:'252237395/Purplepay-Dashboard', width:2048, height:1365, matte:'linear-gradient(#fdfafe,#6c0ba9)', parts:[], purple:true},
  {name:'Paytech', description:'Trading and digital asset experience', type:'Mobile · Fintech', link:'255196725/Paytech-Fintech-and-Crypto-app-ui', width:2304, height:1707, matte:'linear-gradient(125deg,#7c1f21,#160707 75%)', image:'assets/paytech-two-poster.webp', parts:['pay-shutter','pay-title pay-title-one','pay-title pay-title-two','pay-title pay-title-three','pay-title pay-title-four','pay-card pay-white','pay-card pay-red','pay-press'], paytech:true},
  {name:'On Time Logistics', description:'Streamlined shipping experience', type:'Web · Logistics', link:'254789249/On-Time-Logistics', width:1638, height:2048, matte:'#e8e8e8', parts:['parcel-mask','parcel']},
  {name:'Timskill Agency', category:'Graphic Design', description:'Visual case study for a marketing agency', type:'Case study design', link:'255424015/Case-Study-Design-For-Timskill-Agency', width:1920, height:1873, matte:'#ffffff', image:'assets/timskill-poster.webp', parts:[], timskill:true},
  {name:'VIBE AFRICA', category:'Graphic Design', description:'Editorial magazine cover · The New Sound of Africa', type:'Graphic · Editorial', width:1448, height:2048, matte:'#11132c', parts:['magazine-clean','magazine-type magazine-masthead','magazine-type magazine-left-top','magazine-type magazine-left-bottom','magazine-type magazine-right-top','magazine-type magazine-right-bottom','magazine-type magazine-footer','magazine-type magazine-meta']},
  {name:'Unfold', category:'Graphic Design', additionalCategories:['UI/UX Design'], description:'App Store shot for social app', type:'Graphic · App Store', width:1444, height:815, matte:'#f3f3f3', image:'assets/unfold-app-store.webp', parts:[], featuredGraphic:true}
];
const $ = id => document.getElementById(id);
const categories = ['All works','UI/UX Design','Development','Graphic Design'];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let active = categories[0];

const motionObserver = new IntersectionObserver(entries => entries.forEach(e => {
  const target=e.target.closest('.project')||e.target;
  target.classList.toggle('in-view', e.isIntersecting);
}), {rootMargin:'40px 0px'});
const revealObserver = new IntersectionObserver(entries => entries.forEach(e => {
  if(e.isIntersecting){ e.target.classList.add('reveal'); revealObserver.unobserve(e.target); }
}), {threshold:.07});
const introObserver = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('intro-in-view'); introObserver.unobserve(e.target); }
}), {threshold:.15});

function projectImage(p,i){return p.image||'assets/project-'+(i+1)+'.webp'}
function projectHref(p,i){return p.link?'https://www.behance.net/gallery/'+p.link:projectImage(p,i)}
// The exact Woojer Figma art is composed from its exported screen, bezel and vector assets.
const woojerAssets=['woojer-mark.svg','woojer-header.png','woojer-bezel.webp','woojer-screen-left.webp','woojer-screen-center.webp','woojer-screen-right.webp','woojer-screen-bottom.webp','woojer-man-source.png'];
let woojerLoading=false;
function loadWoojerAssets(){
  if(woojerLoading||reducedMotion.matches)return;
  woojerLoading=true;
  Promise.all(woojerAssets.map(name=>new Promise((resolve,reject)=>{
    const img=new Image();img.onload=resolve;img.onerror=reject;img.src='assets/'+name;
  }))).then(()=>document.body.classList.add('woojer-assets-ready')).catch(()=>{woojerLoading=false});
}
loadWoojerAssets();
reducedMotion.addEventListener?.('change',loadWoojerAssets);
function woojerScene(){
  return '<span class="woo-scene"><span class="woo-mark"></span>'+['left','center','bottom','right'].map(name=>
    '<span class="woo-mock woo-'+name+'">'+(name==='left'?'<span class="woo-tail"></span>':'')+
    '<span class="woo-screen"><span class="woo-track">'+(name==='left'?'<span class="woo-review-label">Verified customer reviews</span>':'')+
    '</span><span class="woo-fixed-header"></span><span class="woo-home-zone"><span></span></span></span><span class="woo-bezel"></span></span>'
  ).join('')+'</span>';
}
// HarvestIQ: the Figma-exported artwork and the four original application screens.
const harvestAssets=['harvest-stage','harvest-bezel','harvest-app-icon','harvest-crop-chip','harvest-learn-chip','harvest-loan','harvest-screen-scanner','harvest-screen-market','harvest-screen-learn','harvest-screen-wallet'];
let harvestLoading=false;
function loadHarvestAssets(){
  if(harvestLoading||reducedMotion.matches)return;
  harvestLoading=true;
  Promise.all(harvestAssets.map(name=>new Promise((resolve,reject)=>{
    const img=new Image();img.onload=resolve;img.onerror=reject;img.src='assets/'+name+'.webp';
  }))).then(()=>document.body.classList.add('harvest-assets-ready')).catch(()=>{harvestLoading=false});
}
loadHarvestAssets();
reducedMotion.addEventListener?.('change',loadHarvestAssets);
function harvestScene(){
  const pages=[['market',1263],['learn',1630],['wallet',1037]];
  const panelMarkup=pages.map(([name,sourceHeight])=>{
    const viewport=874,head=110,foot=90,body=viewport-head-foot;
    const source='url(assets/harvest-screen-'+name+'.webp)';
    const styles='--page:'+source+';--track-height:'+(100*sourceHeight/body)+'%;--track-top:'+(-100*head/body)+'%;--scroll-end:'+(-100*(sourceHeight-viewport)/sourceHeight)+'%';
    return '<span class="har-panel har-'+name+'" style="'+styles+'"><span class="har-body"><span class="har-track"></span></span><span class="har-header"></span><span class="har-nav"></span></span>';
  }).join('');
  const taps=[['scanner',29.25,92],['back',7,9.9],['market',50,92],['learn',71.8,92],['wallet',89.6,92],['home',8.4,92]].map(([name,x,y])=>'<span class="har-tap har-tap-'+name+'" style="--tap-x:'+x+'%;--tap-y:'+y+'%"></span>').join('');
  return '<span class="harvest-scene"><span class="har-stage"></span><span class="har-display"><span class="har-panel har-scanner"><span class="har-scan-window"><span class="har-scan-beam"></span></span></span>'+panelMarkup+taps+'</span><span class="har-bezel"></span><span class="har-accessory har-app-icon"></span><span class="har-accessory har-crop-chip"></span><span class="har-accessory har-learn-chip"></span><span class="har-accessory har-loan"></span></span>';
}
// ALIX: sourced from the designer's original three-phone Figma export.
const alixMotionAssets=['poster','bezels','left-body','left-stats','right-body','right-stats','center-body','center-badge','center-headline','center-copy','center-cta','center-rail'];
let alixMotionLoading=false;
function loadAlixMotionAssets(){
  if(alixMotionLoading||reducedMotion.matches)return;
  alixMotionLoading=true;
  Promise.all(alixMotionAssets.map(name=>new Promise((resolve,reject)=>{
    const image=new Image();image.onload=resolve;image.onerror=reject;image.src='assets/alix-v'+(['poster','right-body','center-body','center-cta'].includes(name)?'3':'2')+'-'+name+'.webp';
  }))).then(()=>document.body.classList.add('alix-v2-ready')).catch(()=>{alixMotionLoading=false});
}
loadAlixMotionAssets();
reducedMotion.addEventListener?.('change',loadAlixMotionAssets);
function alixScene(){
  const progress='<span class="alix-booking-progress" aria-hidden="true"><span class="alix-booking-cycle"><span class="alix-booking-line"><span class="alix-booking-fill"></span><span class="alix-booking-node alix-booking-requested"></span><span class="alix-booking-node alix-booking-accepted"></span><span class="alix-booking-node alix-booking-in-progress"></span><span class="alix-booking-node alix-booking-completed"></span><span class="alix-booking-marker"></span></span></span></span>';
  const dashboard=name=>'<span class="alix-v2-body alix-v2-'+name+'"><span class="alix-v2-track"><span class="alix-v2-stat-window"><span class="alix-v2-stat-track"></span></span>'+(name==='left'?progress:'')+'</span></span>';
  return '<span class="alix-v2-scene"><span class="alix-v2-stage"></span>'+dashboard('left')+
    '<span class="alix-v2-body alix-v2-center"><span class="alix-v2-track"><span class="alix-v2-hero alix-v2-badge"></span><span class="alix-v2-hero alix-v2-headline"></span><span class="alix-v2-hero alix-v2-copy"></span><span class="alix-v2-hero alix-v2-cta"></span><span class="alix-v2-rail-window"><span class="alix-v2-rail"></span></span></span><span class="alix-v2-home-indicator"></span></span>'+
    dashboard('right')+'<span class="alix-v2-bezels"></span></span>';
}
// Microtube: two original 1920 × 1440 Figma exports, with independent
// content-only masks. Keep the phones and their navigation chrome fixed.
const microReelIcons=[
  ['rewind',860,627,52,45],['pause',925,609,84,78],['forward',1018,627,52,45],
  ['like',1137,672,62,90],['comment',1137,767,62,88],['share',1137,862,62,88],
  ['remix',1135,957,65,88],['music',1135,1052,65,88],
  ['subscribe',975,1010,133,48],['caption',725,1049,310,68]
];
const microtubeAssets=['frame-one','frame-two','home-feed','sub-feed','reel-photo','movie-cards','suggestions','poster-deck','poster-bone','poster-primate','poster-overlay','player-photo','player-controls','player-play','player-pause',...microReelIcons.map(([name])=>'reel-'+name)];
let microtubeLoading=false;
function loadMicrotubeAssets(){
  if(microtubeLoading)return;
  microtubeLoading=true;
  Promise.all(microtubeAssets.map(name=>new Promise((resolve,reject)=>{
    const img=new Image();img.onload=resolve;img.onerror=reject;img.src='assets/micro-'+name+'.webp';
  }))).then(()=>document.body.classList.add('microtube-ready')).catch(()=>{microtubeLoading=false});
}
loadMicrotubeAssets();
reducedMotion.addEventListener?.('change',loadMicrotubeAssets);
function microtubeScene(){
  const pos=(x,y,w,h)=>'left:'+x/19.2+'%;top:'+y/14.4+'%;width:'+w/19.2+'%;height:'+h/14.4+'%';
  const layer=(name,extra='')=>'<span class="mt-layer '+extra+'" style="--mt-image:url(assets/micro-'+name+'.webp)"></span>';
  const window=(cls,x,y,w,h,contents)=>'<span class="mt-window '+cls+'" style="'+pos(x,y,w,h)+'">'+contents+'</span>';
  const icons=microReelIcons.map(([name,x,y,w,h],i)=>
    '<span class="mt-reel-icon mt-reel-'+name+'" style="left:'+((x-709)/501*100)+'%;top:'+((y-312)/836*100)+'%;width:'+(w/501*100)+'%;height:'+(h/836*100)+'%;--mt-delay:'+((i*.12).toFixed(2))+'s;--mt-image:url(assets/micro-reel-'+name+'.webp)"></span>'
  ).join('');
  const typing='<span class="mt-typing"><span></span><span></span><span></span></span>';
  const one='<span class="mt-frame mt-one">'+
    window('mt-home',126,374,502,780,layer('home-feed','mt-feed'))+
    window('mt-reels',709,312,501,836,layer('reel-photo','mt-reel-pan')+icons)+
    window('mt-subs',1291,438,502,716,layer('sub-feed','mt-feed')+typing)+
    '</span>';
  const two='<span class="mt-frame mt-two">'+
    window('mt-poster',417,251,502,452,layer('poster-deck','mt-deck')+layer('poster-bone','mt-deck-alt mt-deck-bone')+layer('poster-primate','mt-deck-alt mt-deck-primate')+layer('poster-overlay'))+
    window('mt-movies',437,858,482,298,layer('movie-cards','mt-horizontal'))+
    window('mt-player',1000,252,502,281,layer('player-photo','mt-player-pan')+layer('player-controls')+layer('player-play','mt-play-icon')+layer('player-pause','mt-pause-icon')+
      '<span class="mt-seek"><span class="mt-seek-progress"><span class="mt-seek-dot"></span></span></span>')+
    window('mt-suggestions',1019,1018,483,232,layer('suggestions','mt-horizontal'))+
    '</span>';
  return '<span class="mt-scene"><span class="mt-carousel" data-mt-index="0">'+one+two+'</span></span>';
}
// Real, keyboard-accessible controls, outside the project preview link.
function microtubeNav(){
  return '<div class="mt-nav" data-mt-index="0" role="group" aria-label="Microtube screens"><button type="button" class="mt-nav-btn" data-mt-step="-1" aria-label="Previous Microtube view" title="Previous view"><span class="mt-chevron mt-left"></span></button><span class="mt-nav-dots" aria-hidden="true"><i></i><i></i></span><button type="button" class="mt-nav-btn" data-mt-step="1" aria-label="Next Microtube view" title="Next view"><span class="mt-chevron mt-right"></span></button></div>';
}
const microtubeDeadlines=new WeakMap();
function setMicrotubeIndex(carousel,index,manual=false){
  if(!carousel)return;
  const next=(Number(index)+2)%2;
  carousel.dataset.mtIndex=String(next);
  const nav=carousel.closest('.sheet-art,.project')?.querySelector('.mt-nav');
  if(nav){nav.dataset.mtIndex=String(next);nav.setAttribute('aria-label',next===0?'Microtube screens — browsing and Reels, view 1 of 2':'Microtube screens — movies and playback, view 2 of 2')}
  microtubeDeadlines.set(carousel,performance.now()+(manual?16000:11500));
}
document.addEventListener('click',e=>{
  const button=e.target.closest('.mt-nav-btn');
  if(!button)return;
  e.preventDefault();e.stopPropagation();
  const carousel=button.closest('.sheet-art,.project')?.querySelector('.mt-carousel');
  if(carousel)setMicrotubeIndex(carousel,Number(carousel.dataset.mtIndex)+Number(button.dataset.mtStep),true);
});
setInterval(()=>{
  if(reducedMotion.matches||document.hidden||!document.body.classList.contains('microtube-ready'))return;
  const now=performance.now();
  document.querySelectorAll('.mt-carousel').forEach(carousel=>{
    const card=carousel.closest('.project');
    const dialog=carousel.closest('.project-dialog');
    const visible=card?card.classList.contains('in-view')&&!document.body.classList.contains('preview-open'):!!dialog?.open;
    if(!visible){microtubeDeadlines.delete(carousel);return}
    const deadline=microtubeDeadlines.get(carousel);
    if(deadline===undefined)microtubeDeadlines.set(carousel,now+11500);
    else if(now>=deadline)setMicrotubeIndex(carousel,1-Number(carousel.dataset.mtIndex));
  });
},250);
/* PurplePay: keep the original art, isolate the popup and animate the four milestones. */
let purpleSceneId=0;
function purpleTrackingScene(){
  const id='pp-purple-'+(++purpleSceneId);
  const W=2048,H=1365;
  const box=(x,y,w,h)=>'left:'+(100*x/W)+'%;top:'+(100*y/H)+'%;width:'+(100*w/W)+'%;height:'+(100*h/H)+'%';
  const crop=(x,y,w,h,dx=x,dy=y)=>box(dx,dy,w,h)+';background-size:'+(100*W/w)+'% '+(100*H/h)+'%;background-position:'+(100*x/(W-w))+'% '+(100*y/(H-h))+'%';
  const lines=[[775,193],[1021,193],[1268,193]].map(([x,w],i)=>'<span class="pp-track pp-track-'+(i+1)+'" style="'+box(x,392,w,5)+'"><i></i></span>').join('');
  const icons='<span class="pp-slice pp-escrow-wait" style="'+crop(975,376,38,43)+'"></span>'+
    [[1222,375,39,43],[1470,375,38,43]].map((r,i)=>'<span class="pp-slice pp-stage pp-stage-'+(i+3)+'" style="'+crop(...r)+';filter:url(#'+id+')"></span>').join('');
  return '<span class="purple-scene"><svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs><filter id="'+id+'" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="1.68 0 0 0 -.68 0 2.8 0 0 -1.8 0 0 .98 0 .02 0 0 0 1 0"/></filter></defs></svg><span class="purple-modal">'+lines+icons+'</span></span>';
}
/* PurplePay: cycle original Figma dashboard exports in-place, no screen scrolling. */
const purpleAssets=['overview','users','products','details','escrow','escrow-popup'];
let purpleLoading=false;
function loadPurpleAssets(){
  if(purpleLoading||reducedMotion.matches)return;
  purpleLoading=true;
  Promise.all(purpleAssets.map(n=>new Promise((resolve,reject)=>{
    const img=new Image();img.onload=resolve;img.onerror=reject;img.src='assets/pp-'+n+'.webp';
  }))).then(()=>document.body.classList.add('purple-ready')).catch(()=>{purpleLoading=false});
}
loadPurpleAssets();
reducedMotion.addEventListener?.('change',loadPurpleAssets);
const purpleDurations=[5700,4800,4800,4700,7400,11000];
const purpleState=new WeakMap();
function purpleScene(){
  const box=(x,y,w,h,H=1024)=>'left:'+(x/1440*100)+'%;top:'+(y/H*100)+'%;width:'+(w/1440*100)+'%;height:'+(h/H*100)+'%';
  const crop=(x,y,w,h,delay=0,H=1024)=>'<span class="pp-lift" style="'+box(x,y,w,h,H)+';background-size:'+(1440/w*100)+'% '+(H/h*100)+'%;background-position:'+(x/(1440-w)*100)+'% '+(y/(H-h)*100)+'%;--pp-delay:'+delay+'s"></span>';
  const tap=(x,y,H=1024,delay=0)=>'<span class="pp-tap" style="left:'+(100*x/1440)+'%;top:'+(100*y/H)+'%;--pp-delay:'+delay+'s"><i></i></span>';
  const front=(name,content='')=>'<span class="pp-front" style="--pp-screen:url(assets/pp-'+name+'.webp)">'+content+'</span>';
  const slide=(name,content,active=false)=>'<span class="pp-slide'+(active?' pp-active':'')+'" data-pp-screen="'+name+'">'+content+'</span>';
  return '<span class="pp-sequence" data-pp-index="0">'+
    slide('overview',front('overview',crop(307,278,342.667,161,.05)+crop(685.667,278,342.667,161,.65)+crop(1064.33,278,342.667,161,1.25)+tap(1342,246,1024,3.7)),true)+
    slide('users',front('users',crop(1073,277.5,87,38,.25)+crop(1073,521,114,38,.85)+tap(142,383,1024,3.2)))+
    slide('products',front('products',crop(1059,344,104,38,.2,1029)+crop(1059,584,100,38,.9,1029)+tap(1374,363,1029,2.65)))+
    slide('details',front('details',tap(493,300,1024,.6)+tap(144,353,1024,3.0)))+
    slide('escrow',front('escrow','<span class="pp-escrow-shade"></span><span class="pp-escrow-popup"></span>'+tap(1383,298,1024,.1)+tap(1070,128,1024,5.4)))+
    slide('tracking',front('escrow','<span class="pp-tracking-shade"></span>')+purpleTrackingScene())+
    '</span>';
}
function setPurpleIndex(seq,index){
  index=(index+purpleDurations.length)%purpleDurations.length;
  const old=seq.querySelector('.pp-active'),next=seq.children[index];
  if(!old||!next||old===next)return;
  seq.querySelectorAll('.pp-leaving').forEach(el=>el.classList.remove('pp-leaving'));
  old.classList.add('pp-leaving');old.classList.remove('pp-active');
  next.classList.add('pp-active');seq.dataset.ppIndex=String(index);
  setTimeout(()=>old.classList.remove('pp-leaving'),700);
}
function updatePurpleMotion(){
  if(reducedMotion.matches||!document.body.classList.contains('purple-ready'))return;
  const now=performance.now();
  document.querySelectorAll('.pp-sequence').forEach(seq=>{
    const card=seq.closest('.project'),dialog=seq.closest('.project-dialog');
    const visible=!document.hidden&&(card?card.classList.contains('in-view')&&!document.body.classList.contains('preview-open'):!!dialog?.open);
    let state=purpleState.get(seq);
    if(!state){state={remaining:purpleDurations[Number(seq.dataset.ppIndex)],deadline:0};purpleState.set(seq,state)}
    if(!visible){
      if(state.deadline){state.remaining=Math.max(0,state.deadline-now);state.deadline=0}
      seq.classList.remove('pp-live');return;
    }
    seq.classList.add('pp-live');
    if(!state.deadline)state.deadline=now+state.remaining;
    if(now>=state.deadline){
      setPurpleIndex(seq,Number(seq.dataset.ppIndex)+1);
      state.remaining=purpleDurations[Number(seq.dataset.ppIndex)];state.deadline=now+state.remaining;
    }
  });
}
setInterval(updatePurpleMotion,150);
document.addEventListener('visibilitychange',updatePurpleMotion);
/* Timskill — exact Figma artwork separated into real independently moving layers. */
const timskillLayers=[{"name":"portrait","box":[221,849,1502,1024],"sprite":null},{"name":"logo","box":[773,59,375,375],"sprite":[4,4]},{"name":"eyebrow","box":[589,449,742,19],"sprite":[4,774]},{"name":"headline-one","box":[463,533,989,91],"sprite":[4,536]},{"name":"headline-two","box":[332,629,1255,87],"sprite":[4,631]},{"name":"description","box":[540,758,824,48],"sprite":[4,722]},{"name":"analytics","box":[421,863,194,194],"sprite":[685,4]},{"name":"klaviyo","box":[42,964,298,298],"sprite":[383,4]},{"name":"upwork-sticker","box":[358,1118,256,189],"sprite":[1057,4]},{"name":"canva","box":[89,1253,149,149],"sprite":[1317,4]},{"name":"x","box":[278,1401,149,149],"sprite":[4,383]},{"name":"instagram","box":[117,1596,149,149],"sprite":[157,383]},{"name":"meta","box":[1316,1098,149,149],"sprite":[310,383]},{"name":"shopify","box":[1596,1082,170,192],"sprite":[883,4]},{"name":"googleads","box":[1425,1353,94,109],"sprite":[767,383]},{"name":"fiverr","box":[1650,1381,147,147],"sprite":[616,383]},{"name":"upwork","box":[1511,1617,149,149],"sprite":[463,383]}];
let timskillLoading=false;
function loadTimskillAssets(){
  if(timskillLoading||reducedMotion.matches)return;
  timskillLoading=true;
  Promise.all(['timskill-portrait.webp','timskill-elements.webp'].map(asset=>new Promise((resolve,reject)=>{
    const im=new Image();im.onload=()=>im.decode?im.decode().catch(()=>{}).then(resolve):resolve();im.onerror=reject;im.src='assets/'+asset;
  }))).then(()=>document.body.classList.add('timskill-ready')).catch(()=>{timskillLoading=false});
}
loadTimskillAssets();
reducedMotion.addEventListener?.('change',loadTimskillAssets);
function timskillScene(){
  const pct=(x,y)=>(x/y*100).toFixed(5)+'%';
  const delays=[.2,0,.2,.45,.6,.8,.8,.95,1.1,1.25,1.4,1.55,1,1.2,1.35,1.5,1.65];
  return '<span class="timskill-scene">'+timskillLayers.map((l,i)=>{
    const [x,y,w,h]=l.box;
    const icon=i>=6;
    const pos='left:'+pct(x,1920)+';top:'+pct(y,1873)+';width:'+pct(w,1920)+';height:'+pct(h,1873)+';--ts-delay:'+delays[i]+'s;--ts-float-delay:'+(-i*.54)+'s;--ts-float-period:'+(4.0+(i%4)*.62)+'s;--ts-float-x:'+((i%2?1:-1)*(3+i%3*2))+'%;--ts-tilt:'+((i%2?1:-1)*(3+i%3))+'deg';
    const tex=l.sprite?'background-size:'+pct(1536,w)+' '+pct(797,h)+';background-position:'+pct(l.sprite[0],1536-w)+' '+pct(l.sprite[1],797-h):'';
    return '<span class="ts-layer ts-'+l.name+(icon?' ts-icon':'')+'" style="'+pos+'"><span class="ts-texture" style="'+tex+'"></span></span>';
  }).join('')+'</span>';
}
/* Paytech: two horizontal artwork slides; the tall first design pans as a single
   composition. Only exact artwork crops animate inside the individual phones. */
const paytechLayers={"atlas":[1024,632],"phones":{"history":[140,519,299,642],"deposit":[541,380,306,642],"swap":[943,165,303,642],"send":[140,1260,299,648],"risk":[541,1122,306,648],"wallet":[943,908,303,649],"title":[0,0,1400,2062]},"layers":[{"screen":"title","name":"headline","box":[69,163,545,134],"phase":0,"motion":"headline","sprite":[3,204]},{"screen":"history","name":"btc-receive","box":[20,165,128,117],"phase":0,"motion":"card","sprite":[551,204]},{"screen":"history","name":"sol-send","box":[150,165,128,173],"phase":0.13,"motion":"card","sprite":[427,3]},{"screen":"history","name":"eth-reward","box":[20,282,128,174],"phase":0.26,"motion":"card","sprite":[296,3]},{"screen":"history","name":"usdt-send","box":[150,339,128,117],"phase":0.39,"motion":"card","sprite":[682,204]},{"screen":"history","name":"matic-receive","box":[20,457,128,117],"phase":0.52,"motion":"card","sprite":[813,204]},{"screen":"history","name":"btc-receive-bottom","box":[150,457,128,117],"phase":0.65,"motion":"card","sprite":[3,341]},{"screen":"history","name":"history-nav","box":[69,576,162,47],"phase":0.8,"motion":"button","sprite":[579,461]},{"screen":"deposit","name":"qr","box":[70,176,164,164],"phase":0.1,"motion":"qr","sprite":[558,3]},{"screen":"deposit","name":"deposit-caption","box":[70,346,165,37],"phase":0.2,"motion":"card","sprite":[578,562]},{"screen":"deposit","name":"copy-invoice","box":[20,582,220,44],"phase":0.65,"motion":"button","sprite":[662,512]},{"screen":"swap","name":"swap-pay","box":[19,234,126,45],"phase":0,"motion":"number","sprite":[533,512]},{"screen":"swap","name":"swap-receive","box":[20,367,135,48],"phase":0.25,"motion":"number","sprite":[3,461]},{"screen":"swap","name":"swap-control","box":[133,283,40,40],"phase":0.5,"motion":"button","sprite":[535,562]},{"screen":"swap","name":"buy-btc","box":[21,439,263,44],"phase":0.8,"motion":"button","sprite":[3,562]},{"screen":"send","name":"send-amount","box":[18,188,199,52],"phase":0,"motion":"number","sprite":[706,341]},{"screen":"send","name":"send-eth","box":[19,245,128,34],"phase":0.2,"motion":"number","sprite":[746,562]},{"screen":"send","name":"key-1","box":[19,372,86,46],"phase":0.13,"motion":"key","sprite":[444,512]},{"screen":"send","name":"key-5","box":[107,422,85,47],"phase":0.32,"motion":"key","sprite":[744,461]},{"screen":"send","name":"key-8","box":[107,473,85,47],"phase":0.51,"motion":"key","sprite":[832,461]},{"screen":"send","name":"send-button","box":[18,581,263,44],"phase":0.75,"motion":"button","sprite":[269,562]},{"screen":"risk","name":"risk-bar","box":[22,161,148,20],"phase":0,"motion":"bar","sprite":[3,609]},{"screen":"risk","name":"high-number","box":[18,278,110,48],"phase":0.05,"motion":"number","sprite":[141,461]},{"screen":"risk","name":"high-gauge","box":[183,276,101,55],"phase":0.1,"motion":"gauge","sprite":[498,341]},{"screen":"risk","name":"low-number","box":[18,408,110,48],"phase":0.28,"motion":"number","sprite":[254,461]},{"screen":"risk","name":"low-gauge","box":[183,405,101,57],"phase":0.33,"motion":"gauge","sprite":[394,341]},{"screen":"risk","name":"medium-number","box":[18,536,109,47],"phase":0.51,"motion":"number","sprite":[3,512]},{"screen":"risk","name":"medium-gauge","box":[183,535,101,54],"phase":0.56,"motion":"gauge","sprite":[602,341]},{"screen":"risk","name":"risk-nav","box":[70,581,163,47],"phase":0.8,"motion":"button","sprite":[115,512]},{"screen":"wallet","name":"wallet-value","box":[21,109,209,48],"phase":0,"motion":"number","sprite":[367,461]},{"screen":"wallet","name":"wallet-chart","box":[8,197,290,198],"phase":0.1,"motion":"chart","sprite":[3,3]},{"screen":"wallet","name":"realized-pl","box":[22,406,122,72],"phase":0.53,"motion":"card","sprite":[134,341]},{"screen":"wallet","name":"unrealized-pl","box":[151,406,132,72],"phase":0.67,"motion":"card","sprite":[259,341]},{"screen":"wallet","name":"wallet-nav","box":[72,580,160,47],"phase":0.83,"motion":"button","sprite":[281,512]}]};
let paytechLoading=false;
function loadPaytechAssets(){
  if(paytechLoading)return;
  paytechLoading=true;
  Promise.all(['paytech-two-base.webp','paytech-two-elements.webp','paytech-two-poster.webp'].map(name=>new Promise((resolve,reject)=>{
    const im=new Image();im.onload=()=>im.decode?im.decode().catch(()=>{}).then(resolve):resolve();im.onerror=reject;im.src='assets/'+name;
  }))).then(()=>document.body.classList.add('paytech-ready')).catch(()=>{paytechLoading=false});
}
loadPaytechAssets();
const paytechDeadlines=new WeakMap();
function paytechScene(legacyLayers){
  const data=paytechLayers,[aw,ah]=data.atlas;
  const pct=(v,n)=>(v/n*100).toFixed(5)+'%';
  const box=(x,y,w,h,W,H)=>'left:'+pct(x,W)+';top:'+pct(y,H)+';width:'+pct(w,W)+';height:'+pct(h,H);
  function piece(l,W,H){
    const [x,y,w,h]=l.box,[sx,sy]=l.sprite;
    const phase=l.phase,style=box(x,y,w,h,W,H)+';background-size:'+pct(aw,w)+' '+pct(ah,h)+';background-position:'+pct(sx,aw-w)+' '+pct(sy,ah-h)+';--pt-delay:'+(phase*3.5).toFixed(2)+'s;--pt-active-delay:'+(phase*5.5).toFixed(2)+'s';
    return '<span class="pt-piece pt-'+l.motion+' pt-'+l.name+'" style="'+style+'">'+(l.motion==='qr'?'<span class="pt-scan"></span>':'')+'</span>';
  }
  let content='';
  for(const [name,screen] of Object.entries(data.phones)){
    const [x,y,w,h]=screen;
    const children=data.layers.filter(l=>l.screen===name).map(l=>piece(l,w,h)).join('');
    content+='<span class="pt-window pt-'+name+'" style="'+box(x,y,w,h,1400,2062)+'">'+children+'</span>';
  }
  return '<span class="pt-scene"><span class="pt-carousel" data-pt-index="0"><span class="pt-slide pt-first"><span class="pt-panner">'+content+'</span></span><span class="pt-slide pt-second"><span class="pt-legacy-art">'+legacyLayers+'</span></span></span></span>';
}
function paytechNav(){
  return '<div class="pt-nav" data-pt-index="0" role="group" aria-label="Paytech artwork slides"><button type="button" class="pt-nav-btn" data-pt-step="-1" aria-label="Previous Paytech view" title="Previous view"><span class="mt-chevron mt-left"></span></button><span class="pt-nav-dots" aria-hidden="true"><i></i><i></i></span><button type="button" class="pt-nav-btn" data-pt-step="1" aria-label="Next Paytech view" title="Next view"><span class="mt-chevron mt-right"></span></button></div>';
}
function setPaytechIndex(carousel,index){
  if(!carousel)return;
  const n=(Number(index)+2)%2;carousel.dataset.ptIndex=String(n);
  const nav=carousel.closest('.sheet-art,.project')?.querySelector('.pt-nav');
  if(nav){nav.dataset.ptIndex=String(n);nav.setAttribute('aria-label',n===0?'Paytech artwork — six-screen design, view 1 of 2':'Paytech artwork — original artwork, view 2 of 2')}
  paytechDeadlines.set(carousel,performance.now()+(n===0?30000:11500));
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('.pt-nav-btn');
  if(!btn)return;
  e.preventDefault();e.stopPropagation();
  const c=btn.closest('.sheet-art,.project')?.querySelector('.pt-carousel');
  if(c)setPaytechIndex(c,Number(c.dataset.ptIndex)+Number(btn.dataset.ptStep));
});
setInterval(()=>{
  if(reducedMotion.matches||document.hidden||!document.body.classList.contains('paytech-ready'))return;
  const now=performance.now();
  document.querySelectorAll('.pt-carousel').forEach(c=>{
    const card=c.closest('.project'),dlg=c.closest('.project-dialog');
    const visible=card?card.classList.contains('in-view')&&!document.body.classList.contains('preview-open'):!!dlg?.open;
    if(!visible){paytechDeadlines.delete(c);return}
    const deadline=paytechDeadlines.get(c);
    if(deadline===undefined)paytechDeadlines.set(c,now+(c.dataset.ptIndex==='0'?30000:11500));
    else if(now>=deadline)setPaytechIndex(c,1-Number(c.dataset.ptIndex));
  });
},250);
function projectArt(p,i,modal=false) {
  const src = projectImage(p,i);
  const artSource = p.paytech ? 'assets/project-6.webp' : src;
  const width = Math.min(100, p.width/p.height*56.25);
  const layerMarkup = p.parts.map(c=>'<span class="art-piece '+c+'"></span>').join('');
  const alix = p.alix ? alixScene() : '';
  const micro = p.micro ? microtubeScene() : '';
  return '<span class="artboard" style="--art-width:'+width+'%;--art-ratio:'+p.width+'/'+p.height+';--art-source:url('+artSource+')"><img '+(modal?'class="sheet-image" ':'')+'src="'+src+'" alt="'+p.name+' project preview" loading="'+(modal||i===0?'eager':'lazy')+'"><span class="motion-layers" aria-hidden="true">'+(p.paytech?paytechScene(layerMarkup):layerMarkup)+micro+alix+(p.woojer?woojerScene():'')+(p.harvest?harvestScene():'')+(p.purple?purpleScene():'')+(p.timskill?timskillScene():'')+'</span></span>';
}
function scene(p,i){return '<a class="preview project-motion-'+(i+1)+'" href="'+projectHref(p,i)+'" target="_blank" rel="noopener" aria-label="View '+p.name+' '+(p.link?'on Behance':'artwork')+'" style="--matte:'+p.matte+'">'+projectArt(p,i)+'</a>'}
function progressCard(number){
 return '<article class="wip-card" aria-label="Work in progress"><div class="projecthead wip-head"><span>'+String(number).padStart(2,'0')+'</span><div><b>Work in progress</b><p>More case studies coming soon</p></div><span aria-hidden="true">•••</span></div><div class="wip-preview"><div class="wip-art"><h3>More projects coming soon</h3><p>New work is in the making.</p><div class="wip-tape" aria-hidden="true"><div class="wip-track">'+Array.from({length:8},()=>'<span>WORK IN PROGRESS</span>').join('')+'</div></div></div><div class="wip-footer"><span aria-hidden="true">+</span> MORE WORK COMING SOON</div></div></article>';
}
// Keep original indices for project artwork, motion classes and preview links.
const orderedProjects=projects.map((p,i)=>({p,i,order:p.displayOrder??(i+1)}))
  .sort((a,b)=>a.order-b.order);
function visibleProjects(category){
  const selected=orderedProjects.filter(({p})=>category===categories[0]||category===(p.category||'UI/UX Design')||p.additionalCategories?.includes(category));
  if(category===categories[3])selected.sort((a,b)=>Number(!!b.p.featuredGraphic)-Number(!!a.p.featuredGraphic));
  return selected;
}
function render() {
  document.querySelectorAll('.project').forEach(e=>{const preview=e.querySelector('.preview');if(preview)motionObserver.unobserve(preview);revealObserver.unobserve(e)});
  const selected=visibleProjects(active);
  $('count').textContent=String(selected.length).padStart(2,'0');
  $('projects').innerHTML=selected.map(({p,i},position)=>
    '<article class="project" data-project="'+i+'" data-display-number="'+(position+1)+'"><a class="projecthead" href="'+projectHref(p,i)+'" target="_blank" rel="noopener"><span>'+String(position+1).padStart(2,'0')+'</span><div><b>'+p.name+'</b><p>'+p.description+'</p></div><span>'+p.type+'</span><span>↗</span></a>'+scene(p,i)+(p.micro?microtubeNav():'')+(p.paytech?paytechNav():'')+'</article>'
  ).join('')+((active===categories[0]||active===categories[2]||active===categories[3])?progressCard(selected.length+1):'');
  document.querySelectorAll('#filters button').forEach(b=>{b.classList.toggle('active', b.dataset.filter===active); b.setAttribute('aria-pressed',String(b.dataset.filter===active))});
  document.querySelectorAll('.project .preview').forEach(e=>{motionObserver.observe(e)});
}
categories.forEach(c=>{
  const button=document.createElement('button');
  button.type='button';button.textContent=c;button.dataset.filter=c;
  button.onclick=()=>{active=c;render()};
  $('filters').append(button);
});
const themeButtons = ['Dark','Light'].map((name,i)=>{
  const b=document.createElement('button');b.type='button';b.textContent=(i===0?'☾ ':'☀ ')+name;
  b.setAttribute('aria-label',name+' theme');
  b.onclick=()=>{syncTheme(i===1);try{localStorage.setItem('portfolio-theme',i===1?'light':'dark')}catch{}};
  $('theme-switch').append(b);return b;
});
function syncTheme(light){
  document.body.classList.toggle('light',light);
  themeButtons.forEach((b,i)=>{const selected=(i===1)===light;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected))});
}
let savedTheme=false;try{savedTheme=localStorage.getItem('portfolio-theme')==='light'}catch{}
syncTheme(savedTheme);
render();

const steps=[
 ['Discover','Listen, research and understand what people need.','discover'],
 ['Explore','Map ideas and compare possible ways to solve the problem.','explore'],
 ['Define','Turn the best direction into a clear plan and user journey.','define'],
 ['Design','Bring the idea to life with thoughtful interfaces and prototypes.','design'],
 ['Refine','Test the experience, iterate and polish the finishing details.','refine']
];
$('steps').innerHTML=steps.map((s,i)=>'<article class="step" style="--delay:'+i*85+'ms;--step-index:'+i+'"><img class="step-art" src="assets/process-'+s[2]+'.webp" alt="" loading="lazy"><small>0'+(i+1)+'</small><h3>'+s[0]+'</h3><p>'+s[1]+'</p></article>').join('');
motionObserver.observe(document.querySelector('.process-art'));
document.querySelectorAll('.step').forEach(e=>motionObserver.observe(e));
const tools=[
 ['Figma','Interface design, design systems and interactive prototypes.'],
 ['Framer','Responsive websites and interactive experiences.'],
 ['WordPress','Content-driven websites and site management.'],
 ['FigJam','Brainstorming, user journeys and collaborative planning.'],
 ['Photoshop','Image editing, creative composition and visual assets.'],
 ['Canva','Graphic layouts and social content.'],
 ['Claude Code','Code assistance, implementation and debugging.'],
 ['Notion','Project organization, documentation and notes.']
];
const toolArtwork={
 'Figma':'figma','Framer':'framer','WordPress':'wordpress','FigJam':'figjam',
 'Photoshop':'photoshop','Canva':'canva','Claude Code':'claude','Notion':'notion'
};
function toolImage(name){
 const img=document.createElement('img');img.src='assets/tool-'+toolArtwork[name]+'.webp';
 img.alt='';img.width=58;img.height=58;img.loading='lazy';img.className='tool-logo';return img;
}
let selectedTool='Figma';
let toolCategory='All';
const toolGroups={Figma:'Design',Framer:'Development',WordPress:'Development',FigJam:'Design',Photoshop:'Graphics',Canva:'Graphics','Claude Code':'Development',Notion:'Productivity'};
const groupBar=document.createElement('div');groupBar.className='tool-filters';groupBar.setAttribute('role','group');groupBar.setAttribute('aria-label','Tool categories');
['All','Design','Development','Graphics','Productivity'].forEach(group=>{const b=document.createElement('button');b.type='button';b.textContent=group;b.setAttribute('aria-pressed',String(group===toolCategory));b.onclick=()=>{toolCategory=group;groupBar.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));showTools()};groupBar.append(b)});$('search').after(groupBar);
function showTools(){
 const list=tools.filter(([name])=>toolCategory==='All'||toolGroups[name]===toolCategory);
 if(!list.some(([name])=>name===selectedTool)) selectedTool=list[0]?.[0]||'';
 $('tools').replaceChildren(...list.map(([name])=>{
   const b=document.createElement('button');b.type='button';b.dataset.tool=name;const label=document.createElement('span');label.textContent=name;b.append(label,toolImage(name));b.setAttribute('aria-pressed',String(name===selectedTool));
   b.onclick=()=>{selectedTool=name;updateToolDetail()};return b;
 }));
 updateToolDetail();
}
function updateToolDetail(){
 $('tools').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===selectedTool)));
 const selected=tools.find(([name])=>name===selectedTool);const d=$('tool-detail');
 d.replaceChildren();
 if(!selected){d.textContent='No matching tools.';return}
 const title=document.createElement('b');title.textContent=selected[0];
 const desc=document.createElement('p');desc.textContent=selected[1];
 const info=document.createElement('div');info.append(title,desc);d.append(toolImage(selectedTool),info);
 d.classList.remove('tool-reveal');void d.offsetWidth;d.classList.add('tool-reveal');
}
const search=$('search');
const visual=document.createElement('div');visual.id='search';visual.className='tool-typewriter';visual.setAttribute('aria-label','Tools I work with');
visual.innerHTML='<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><span aria-hidden="true"></span><i aria-hidden="true"></i>';
search.replaceWith(visual);
const phrase='Tools I work with', typed=visual.querySelector('span');
let timer;
function typeTools(){clearTimeout(timer);typed.textContent='';let n=0;function step(){typed.textContent=phrase.slice(0,++n);if(n<phrase.length)timer=setTimeout(step,85)}step()}
if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window)){typed.textContent=phrase}else{new IntersectionObserver((entries)=>{for(const e of entries){if(e.isIntersecting)typeTools();else{clearTimeout(timer);typed.textContent=''}}},{threshold:.5}).observe(visual)}
showTools();

document.querySelectorAll('.wide,.step,.pricing-card,.service,.workintro,#about-details').forEach(e=>{e.classList.add('section-motion');revealObserver.observe(e)});
document.querySelectorAll('.pricing-card').forEach((card,i)=>{card.style.setProperty('--delay',i*90+'ms');const n=document.createElement('small');n.className='pricing-number';n.textContent='0'+(i+1)+' / SERVICE';card.querySelector('.pricing-heading').prepend(n)});
const hero=document.querySelector('.hero');
introObserver.observe(hero);
const heroAvatar=document.querySelector('.avatar');
if(heroAvatar){
 if('IntersectionObserver' in window){new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('is-avatar-visible',e.isIntersecting)),{rootMargin:'40px'}).observe(heroAvatar)}else{heroAvatar.classList.add('is-avatar-visible')}
}
if(heroAvatar&&matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches){
 heroAvatar.addEventListener('pointermove',e=>{const b=heroAvatar.getBoundingClientRect();heroAvatar.style.setProperty('--ry',((e.clientX-b.left)/b.width-.5)*12+'deg');heroAvatar.style.setProperty('--rx',(-((e.clientY-b.top)/b.height-.5)*12)+'deg')});
 heroAvatar.addEventListener('pointerleave',()=>{heroAvatar.style.setProperty('--rx','0deg');heroAvatar.style.setProperty('--ry','0deg')});
}
const header=document.querySelector('header'),strip=document.querySelector('.strip');
function measurePanels(){document.documentElement.style.setProperty('--nav-height',header.getBoundingClientRect().height+'px');document.documentElement.style.setProperty('--strip-height',strip.getBoundingClientRect().height+'px')}
measurePanels();if('ResizeObserver' in window){const sizeObserver=new ResizeObserver(measurePanels);sizeObserver.observe(header);sizeObserver.observe(strip)}
function setCurrentNav(){const hash=location.hash||'#works';document.querySelectorAll('nav a').forEach(a=>{if(a.getAttribute('href')===hash||hash==='#about-details'&&a.getAttribute('href')==='#about')a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
window.addEventListener('hashchange',setCurrentNav);setCurrentNav();
const desktop=matchMedia('(min-width: 901px)');
document.querySelector('nav a[href="#works"]').addEventListener('click',()=>{if(desktop.matches)$('works').scrollTo({top:0,behavior:reducedMotion.matches?'instant':'smooth'})});


/* Following label, only when a real mouse/trackpad and motion preference allow.
   Preserve native pointer behavior on form fields, focus and touch surfaces. */
(() => {
  const media = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  const root = document.documentElement;
  const cursor = document.createElement('div');
  cursor.className = 'portfolio-pointer';
  cursor.setAttribute('aria-hidden','true');
  cursor.innerHTML = '<span class="pointer-arrow"></span><span class="pointer-label">You</span>';
  document.body.append(cursor);
  const label = cursor.querySelector('.pointer-label');
  let active = false, lastX = 0, lastY = 0, frame = 0, labelText = 'You';
  function hide(){
    active=false;root.classList.remove('pointer-active');
    cursor.classList.remove('is-visible','is-pressed','is-project');
    if(frame){cancelAnimationFrame(frame);frame=0}
  }
  function hit(x,y){
    const target=document.elementFromPoint(x,y);
    if(!target || target.closest('input,textarea,select,[contenteditable="true"],iframe,.portfolio-splash,.mt-nav,.pt-nav'))return null;
    return target;
  }
  function draw(){
    frame=0;
    if(!active || !media.matches)return;
    const target=hit(lastX,lastY);
    if(!target || lastX<0 || lastY<0 || lastX>=document.documentElement.clientWidth || lastY>=innerHeight){hide();return}
    const modal=document.querySelector('.project-dialog[open]');
    if(modal && cursor.parentNode!==modal)modal.append(cursor);else if(!modal && cursor.parentNode!==document.body)document.body.append(cursor);
    const project=target.closest('.project,.sheet-image');
    cursor.classList.toggle('is-preview',!!modal);
    const nextText=project?'See work':'You';
    if(nextText!==labelText){label.textContent=nextText;labelText=nextText}
    cursor.classList.toggle('is-project',!!project);
    cursor.classList.toggle('flip-x',lastX>document.documentElement.clientWidth-115);
    cursor.classList.toggle('flip-y',lastY>innerHeight-45);
    cursor.style.transform='translate3d('+lastX+'px,'+lastY+'px,0)';
    root.classList.add('pointer-active');cursor.classList.add('is-visible');
  }
  function queue(){if(!frame)frame=requestAnimationFrame(draw)}
  window.addEventListener('pointermove',e=>{
    if(!media.matches || e.pointerType!=='mouse'){hide();return}
    lastX=e.clientX;lastY=e.clientY;active=true;queue();
  },{passive:true});
  window.addEventListener('pointerdown',e=>{if(active&&e.pointerType==='mouse')cursor.classList.add('is-pressed')},{passive:true});
  window.addEventListener('pointerup',()=>cursor.classList.remove('is-pressed'),{passive:true});
  window.addEventListener('pointercancel',hide,{passive:true});
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget)hide()},{passive:true});
  window.addEventListener('scroll',()=>{if(active)queue()},{capture:true,passive:true});
  window.addEventListener('resize',()=>{if(active)queue()},{passive:true});
  window.addEventListener('blur',hide);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hide()});
  document.addEventListener('keydown',e=>{if(e.key==='Tab'||e.key==='Escape')hide()});
  media.addEventListener('change',hide);
})();


/* Project preview: native modal with a bottom-up entrance. */
const projectDialog=document.createElement('dialog');
projectDialog.className='project-dialog';
projectDialog.setAttribute('aria-labelledby','project-dialog-title');
projectDialog.innerHTML='<div class="project-sheet"><div class="sheet-bar"><span>PROJECT PREVIEW</span><button type="button" class="sheet-close" aria-label="Close preview">✕</button></div><div class="sheet-content"></div></div>';
document.body.append(projectDialog);
let previousProjectFocus;
function closeProject(){
 if(!projectDialog.open||projectDialog.classList.contains('closing'))return;
 projectDialog.classList.add('closing');
 setTimeout(()=>{projectDialog.close();const pointer=document.querySelector('.portfolio-pointer');if(pointer){document.body.append(pointer);pointer.classList.remove('is-preview')}projectDialog.classList.remove('closing');document.body.classList.remove('preview-open');projectDialog.querySelector('.sheet-content').replaceChildren();previousProjectFocus?.focus({preventScroll:true})},reducedMotion.matches?0:280);
}
$('projects').addEventListener('click',e=>{
 const link=e.target.closest('a'),card=link?.closest('[data-project]');
 if(!card||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 const i=Number(card.dataset.project),p=projects[i];
 previousProjectFocus=link;
  projectDialog.querySelector('.sheet-content').innerHTML='<div class="sheet-heading"><div><small>'+p.type+'</small><h2 id="project-dialog-title">'+p.name+'</h2><p>'+p.description+'</p></div><a class="sheet-link" href="'+projectHref(p,i)+'" target="_blank" rel="noopener">'+(p.link?'See the full work':'View full artwork')+' ↗</a></div><div class="sheet-art project-motion-'+(i+1)+'" style="--sheet-ratio:'+p.width+'/'+p.height+';--matte:'+p.matte+'">'+projectArt(p,i,true)+(p.micro?microtubeNav():'')+(p.paytech?paytechNav():'')+'<span class="sheet-corners" aria-hidden="true"></span></div>';
 if(p.website){
   const workLink=projectDialog.querySelector('.sheet-link');
   const websiteLink=workLink.cloneNode(false);
   websiteLink.href=p.website;
   websiteLink.classList.add('sheet-website');
   websiteLink.textContent='View website ↗';
   const actions=document.createElement('div');
   actions.className='sheet-actions';
   workLink.replaceWith(actions);
   actions.append(workLink,websiteLink);
 }
 if(p.micro)setMicrotubeIndex(projectDialog.querySelector('.mt-carousel'),Number(card.querySelector('.mt-carousel')?.dataset.mtIndex||0));
 if(p.paytech)setPaytechIndex(projectDialog.querySelector('.pt-carousel'),0);
 projectDialog.querySelector('.sheet-bar>span').textContent=String(card.dataset.displayNumber||i+1).padStart(2,'0');
 projectDialog.querySelector('.sheet-bar').dataset.title=p.name;
 projectDialog.showModal();document.querySelector('.portfolio-pointer')?.classList.add('is-preview');projectDialog.scrollTop=0;document.body.classList.add('preview-open');projectDialog.querySelector('.sheet-close').focus();
});
projectDialog.querySelector('.sheet-close').addEventListener('click',closeProject);
projectDialog.addEventListener('cancel',e=>{e.preventDefault();closeProject()});
projectDialog.addEventListener('click',e=>{if(e.target===projectDialog)closeProject()});

/* One-time, full-card curtain reveal, reset only on page reload. */
(() => {
 const list=$('projects'), revealed=new Set();
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   const preview=entry.target, id=preview.closest('[data-project]').dataset.project;
   revealed.add(id); observer.unobserve(preview);
   const curtain=preview.querySelector('.work-curtain');
   if(curtain){curtain.classList.add('is-revealed');setTimeout(()=>curtain.remove(),1900);}
  }
 },{threshold:0,rootMargin:'0px 0px -12% 0px'});
 function prepare(){
  list.querySelectorAll('.preview').forEach(preview=>{
   const id=preview.closest('[data-project]').dataset.project;
   if(revealed.has(id)||reducedMotion.matches||preview.querySelector('.work-curtain'))return;
   const curtain=document.createElement('span');curtain.className='work-curtain';curtain.setAttribute('aria-hidden','true');preview.append(curtain);observer.observe(preview);
  });
 }
 new MutationObserver(records=>{for(const record of records)for(const node of record.removedNodes)if(node.nodeType===1)node.querySelectorAll('.preview').forEach(p=>observer.unobserve(p));prepare();}).observe(list,{childList:true});
 prepare();
})();


/* Reveal project text independently of artwork as each heading enters view. */
(() => {
 const list=$('projects');
 const style=document.createElement('style');
 style.textContent=`@media(prefers-reduced-motion:no-preference){
 .projecthead.text-reveal-ready b,.projecthead.text-reveal-ready p,.projecthead.text-reveal-ready>span{opacity:0;translate:0 12px;transition:opacity 1.05s ease,translate 1.05s cubic-bezier(.2,.75,.25,1)}
 .projecthead.text-reveal-ready b{display:inline-block;transition-delay:120ms}
 .projecthead.text-reveal-ready p{transition-delay:240ms}
 .projecthead.text-reveal-ready>span:nth-child(3){transition-delay:300ms}
 .projecthead.text-reveal-ready>span:last-child{transition-delay:360ms}
 .projecthead.text-reveal-ready.text-visible b,.projecthead.text-reveal-ready.text-visible p,.projecthead.text-reveal-ready.text-visible>span,.projecthead.text-reveal-ready:focus-visible b,.projecthead.text-reveal-ready:focus-visible p,.projecthead.text-reveal-ready:focus-visible>span{opacity:1;translate:0 0}
 }`;
 document.head.append(style);
 const observer=new IntersectionObserver(entries=>{
  entries.forEach(({target,isIntersecting})=>{
   if(isIntersecting){target.classList.add('text-visible');observer.unobserve(target)}
  });
 },{threshold:.35,rootMargin:'0px 0px -5% 0px'});
 function prepare(){list.querySelectorAll('.projecthead:not(.text-reveal-ready)').forEach(head=>{head.classList.add('text-reveal-ready');observer.observe(head)})}
 new MutationObserver(records=>{for(const record of records)for(const node of record.removedNodes)if(node.nodeType===1)node.querySelectorAll('.projecthead').forEach(head=>observer.unobserve(head));prepare()}).observe(list,{childList:true});
 prepare();
})();

;(()=>{const work=document.getElementById('works'),list=document.getElementById('projects');let frame=0;function fit(){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const first=list.querySelector('.project .preview, .wip-preview');if(!first||!matchMedia('(min-width:901px)').matches)return;const available=work.clientHeight-(first.getBoundingClientRect().top-work.getBoundingClientRect().top+work.scrollTop)-2;work.style.setProperty('--work-preview-height',Math.max(60,Math.floor(available))+'px')})}const ro=new ResizeObserver(fit);ro.observe(work);for(const el of work.querySelectorAll('.workintro,.work-controls,.tablehead'))ro.observe(el);new MutationObserver(fit).observe(list,{childList:true});window.addEventListener('resize',fit);document.fonts?.ready.then(fit);fit()})();







