'use strict';
// An original 6-panel artwork collection supplied by the designer.
// The portfolio preserves the original collection, uses a corrected apparel panel, and
// typesets contact details over the original generic CTA areas.
const BincomGallery=(()=>{
  const image='assets/bincom-brand-collection.webp';
  const panels=[
    {name:'Flyer',alt:'Front and reverse promotional flyer',x:160,y:5840,kind:'flyer'},
    {name:'Identity',alt:'Logo, monogram and color palette',x:160,y:1080,kind:'identity'},
    {name:'Campaign',alt:'Wide brand campaign banner',x:160,y:3460,kind:'campaign'},
    {name:'Apparel',alt:'Front and back branded T-shirt mockups',x:3240,y:1080,kind:'apparel',image:'assets/bincom-apparel-aligned.webp'},
    {name:'Stickers',alt:'Logo seals, stickers and brand symbols',x:3240,y:3460,kind:'stickers'},
    {name:'Roll-up',alt:'Flat artwork and in-room roll-up banner',x:3240,y:5840,kind:'rollup'}
  ];
  const overlays={
    flyer:'<span class="bc-contact"><b>BINCOM DEV CENTER · CONCEPT CONTACT</b><span>+234 701 195 4852</span><span>bincomdevcenter@bincom.net</span><span>bincomdevcenter.com</span></span>',
    campaign:'<span class="bc-print-link bc-campaign-link">bincomdevcenter.com</span>',
    rollup:'<span class="bc-print-link bc-rollup-flat">bincomdevcenter.com</span><span class="bc-print-link bc-rollup-room">bincomdevcenter.com</span>'
  };
  function panel(p){return '<span class="bc-panel bc-'+p.kind+'" style="--bc-x:'+(-p.x/3000*100)+'%;--bc-y:'+(-p.y/2300*100)+'%"><img src="/'+(p.image||image)+'" alt="'+p.alt+'" decoding="async" loading="eager">'+(overlays[p.kind]||'')+'</span>'}
  function art(){return '<span class="artboard bc-artboard" style="--art-width:73.37%;--art-ratio:3000/2300"><span class="bc-carousel" data-bc-index="0">'+panels.map((p,i)=>'<span class="bc-slide" aria-hidden="'+(i!==0)+'">'+panel(p)+'</span>').join('')+'</span></span>'}
  function nav(){return '<div class="bc-nav" role="group" aria-label="Bincom brand collection — Flyer, slide 1 of 6"><button class="bc-nav-btn" data-bc-step="-1" type="button" aria-label="Previous Bincom artwork"><span class="bc-chevron bc-left"></span></button><span class="bc-caption"><span class="bc-caption-label">01 / 06 · Flyer</span><span class="bc-dots" aria-hidden="true">'+panels.map((_,i)=>'<i'+(i===0?' class="current"':'')+'></i>').join('')+'</span></span><button class="bc-nav-btn" data-bc-step="1" type="button" aria-label="Next Bincom artwork"><span class="bc-chevron bc-right"></span></button></div>'}
  const deadlines=new WeakMap(),touches=new WeakMap(),swiped=new WeakSet();
  function set(c,index,manual=false){
    if(!c)return;
    const n=(Number(index)%panels.length+panels.length)%panels.length;c.dataset.bcIndex=String(n);
    c.style.setProperty('--bc-index',n);
    c.querySelectorAll('.bc-slide').forEach((el,i)=>el.setAttribute('aria-hidden',String(n!==i)));
    const nav=c.closest('.sheet-art,.project')?.querySelector('.bc-nav');
    if(nav){nav.setAttribute('aria-label','Bincom brand collection — '+panels[n].name+', slide '+(n+1)+' of '+panels.length);nav.querySelector('.bc-caption-label').textContent=String(n+1).padStart(2,'0')+' / 06 · '+panels[n].name;nav.querySelectorAll('.bc-dots i').forEach((el,i)=>el.classList.toggle('current',i===n))}
    deadlines.set(c,performance.now()+(manual?16000:8500));
  }
  document.addEventListener('click',e=>{
    const button=e.target.closest('.bc-nav-btn');if(!button)return;
    e.preventDefault();e.stopPropagation();const c=button.closest('.sheet-art,.project')?.querySelector('.bc-carousel');if(c)set(c,Number(c.dataset.bcIndex)+Number(button.dataset.bcStep),true)
  });
  document.addEventListener('pointerdown',e=>{const box=e.target.closest('.bc-artboard');if(box&&e.pointerType==='touch')touches.set(box,{x:e.clientX,y:e.clientY})});
  document.addEventListener('pointerup',e=>{const box=e.target.closest('.bc-artboard'),start=box&&touches.get(box);if(!start)return;touches.delete(box);const dx=e.clientX-start.x,dy=e.clientY-start.y;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.25){const c=box.querySelector('.bc-carousel');set(c,Number(c.dataset.bcIndex)+(dx<0?1:-1),true);swiped.add(box);setTimeout(()=>swiped.delete(box),450)}});
  document.addEventListener('click',e=>{const box=e.target.closest('.bc-artboard');if(box&&swiped.has(box)){swiped.delete(box);e.preventDefault();e.stopImmediatePropagation()}},true);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  setInterval(()=>{
    if(reduce.matches||document.hidden)return;
    const now=performance.now();document.querySelectorAll('.bc-carousel').forEach(c=>{
      const card=c.closest('.project'),dialog=c.closest('.project-dialog');
      const visible=card?card.classList.contains('in-view')&&!document.body.classList.contains('preview-open'):!!dialog?.open;
      if(!visible){deadlines.delete(c);return}
      if(c.closest('.project,.sheet-art')?.contains(document.activeElement)){deadlines.set(c,now+16000);return}
      const due=deadlines.get(c);
      if(due===undefined)deadlines.set(c,now+8500);else if(now>=due)set(c,Number(c.dataset.bcIndex)+1)
    })
  },250);
  return {art,nav,set,panels,renderFull:()=>panels.map(p=>'<figure class="bc-full-panel">'+panel(p)+'<figcaption>'+p.name+'</figcaption></figure>').join('')};
})();
