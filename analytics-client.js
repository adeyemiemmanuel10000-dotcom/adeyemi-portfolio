'use strict';
(()=>{
  if(navigator.globalPrivacyControl||navigator.doNotTrack==='1'||window.doNotTrack==='1'||navigator.webdriver)return;
  const page=location.pathname==='/about.html'?'About me':location.pathname==='/bincom-brand.html'?'Brand collection':'Work';
  function source(){
    const campaign=new URLSearchParams(location.search).get('utm_medium')?.toLowerCase();
    if(campaign&&['email','newsletter','outreach'].includes(campaign))return 'Email / campaign';
    if(!document.referrer)return 'Direct / unknown';
    try{
      const r=new URL(document.referrer),host=r.hostname.toLowerCase();
      if(r.origin===location.origin)return 'Internal';
      if(/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|search\.yahoo\.com|brave\.com|ecosia\.org)$/.test(host))return 'Search';
      if(/(^|\.)(linkedin\.com|facebook\.com|instagram\.com|x\.com|twitter\.com|tiktok\.com|reddit\.com|t\.co|whatsapp\.com)$/.test(host))return 'Social';
      if(/(^|\.)(behance\.net|dribbble\.com|contra\.com)$/.test(host))return 'Portfolio platform';
      if(/(^|\.)(mail\.google\.com|outlook\.live\.com|mail\.yahoo\.com)$/.test(host))return 'Email / campaign';
      return 'Other referral';
    }catch{return 'Direct / unknown'}
  }
  function device(){return matchMedia('(pointer:coarse)').matches?(Math.min(screen.width,screen.height)<600?'Mobile':'Tablet'):'Desktop'}
  function send(event){void fetch('/api/visitor-event',{method:'POST',headers:{'Content-Type':'application/json','X-Portfolio-Analytics':'1'},body:JSON.stringify({page,...event}),credentials:'same-origin',keepalive:true,referrerPolicy:'no-referrer'}).catch(()=>{})}
  let viewed=false;
  function view(){if(viewed||document.visibilityState==='hidden')return;viewed=true;send({type:'view',source:source(),device:device()})}
  view();document.addEventListener('visibilitychange',view);
  document.addEventListener('click',e=>{
    if(!e.isTrusted)return;
    const link=e.target.closest('a,button');if(!link)return;
    let action='';
    if(link.matches('.sheet-website'))action='Live website';
    else if(link.matches('.sheet-link'))action='Full work';
    else if(link.closest('[data-project]')&&link.matches('a'))action='Project preview';
    else if(link.matches('[data-enquiry]'))action='Project enquiry';
    else if(link.matches('#book-call')||link.getAttribute('href')?.startsWith('https://calendar.app.google/'))action='Strategy call';
    else if(link.getAttribute('href')?.startsWith('https://wa.me/'))action='WhatsApp';
    else if(link.getAttribute('href')?.startsWith('mailto:')&&/cv(?:%20|\s|$)/i.test(link.getAttribute('href')))action='Request CV';
    if(action)send({type:'action',action});
  },true);
})();
